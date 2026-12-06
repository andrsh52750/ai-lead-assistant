import { NextRequest, NextResponse } from "next/server";
import {
  LlmNotConfiguredError,
  createCompletion,
  isLlmConfigured,
} from "@/lib/server/llm";
import { isDatabaseAvailable } from "@/lib/db";
import {
  getLeadById,
  saveLeadAnalysis,
  saveLeadIntegrations,
  type LeadAiAnalysis,
} from "@/lib/models";
import {
  aiAnalysisSchema,
  analyzeLeadSchema,
  type AiAnalysisOutput,
} from "@/lib/validation";
import { syncLeadAnalysis } from "@/lib/server/integrations";

export async function GET() {
  return NextResponse.json({
    configured: isLlmConfigured(),
    implemented: true,
  });
}

const SYSTEM_PROMPT = [
  "Ты — ассистент менеджера по обработке клиентских заявок.",
  "Проанализируй обращение клиента и верни строго JSON без пояснений и markdown.",
  "Структура ответа:",
  '{"summary": "краткая суть обращения", "need": "потребность клиента",',
  '"priority": "high | medium | low", "priorityReason": "почему такой приоритет",',
  '"nextStep": "следующий шаг менеджера", "draftReply": "готовый черновик ответа клиенту"}',
  "Не придумывай цены, сроки выполнения, гарантии и условия, которых нет в обращении.",
  "Если данных для ответа недостаточно, честно укажи это и задай уточняющий вопрос.",
  "Пиши на русском языке.",
].join("\n");

function extractJson(content: string): unknown {
  const trimmed = content.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1].trim() : trimmed;
  const start = candidate.indexOf("{");
  const end = candidate.lastIndexOf("}");
  const json =
    start !== -1 && end !== -1 ? candidate.slice(start, end + 1) : candidate;
  return JSON.parse(json);
}

export async function POST(request: NextRequest) {
  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ error: "Некорректные данные" }, { status: 400 });
  }

  const parsed = analyzeLeadSchema.safeParse(json);

  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Проверьте заполнение полей",
        details: parsed.error.flatten(),
      },
      { status: 400 }
    );
  }

  const { leadId, clientName, contact, service, deadline, message, force } =
    parsed.data;

  if (!isLlmConfigured()) {
    return NextResponse.json(
      {
        error: "LLM не настроен",
        reason: "missing_credentials",
      },
      { status: 503 }
    );
  }

  const dbAvailable = await isDatabaseAvailable();

  if (!dbAvailable) {
    return NextResponse.json(
      { error: "База данных недоступна, результат нельзя сохранить" },
      { status: 503 }
    );
  }

  try {
    const lead = await getLeadById(leadId);

    if (!lead) {
      return NextResponse.json({ error: "Заявка не найдена" }, { status: 404 });
    }

    if (lead.aiAnalysis && !force) {
      return NextResponse.json({ analysis: lead.aiAnalysis, lead });
    }

    const userPrompt = [
      `Имя клиента: ${clientName}`,
      `Контакт: ${contact}`,
      service ? `Интересующая услуга: ${service}` : null,
      deadline ? `Желаемые сроки: ${deadline}` : null,
      `Обращение: ${message}`,
    ]
      .filter(Boolean)
      .join("\n");

    const completion = await createCompletion({
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: userPrompt },
      ],
      temperature: 0.2,
      maxTokens: 1500,
    });

    let raw: unknown;
    try {
      raw = extractJson(completion.content);
    } catch {
      throw new Error("Не удалось разобрать ответ YandexGPT как JSON");
    }

    const analysisParsed = aiAnalysisSchema.safeParse(raw);

    if (!analysisParsed.success) {
      throw new Error("YandexGPT вернул ответ неожиданной структуры");
    }

    const output: AiAnalysisOutput = analysisParsed.data;
    const analysis: LeadAiAnalysis = {
      summary: output.summary,
      need: output.need,
      priority: output.priority,
      priorityReason: output.priorityReason,
      nextStep: output.nextStep,
      draftReply: output.draftReply,
      analyzedAt: new Date().toISOString(),
    };

    const updatedLead = await saveLeadAnalysis(leadId, analysis);

    // Обновляем строку в Google Sheets данными анализа (без дублей).
    try {
      const integrations = await syncLeadAnalysis(updatedLead);
      if (integrations) {
        const leadWithIntegrations = await saveLeadIntegrations(
          leadId,
          integrations
        );
        return NextResponse.json({
          analysis,
          lead: leadWithIntegrations,
        });
      }
    } catch (integrationError) {
      console.error(
        "Ошибка синхронизации анализа с интеграциями:",
        integrationError
      );
    }

    return NextResponse.json({ analysis, lead: updatedLead });
  } catch (error) {
    if (error instanceof LlmNotConfiguredError) {
      return NextResponse.json(
        {
          error: "LLM не настроен",
          reason: "missing_credentials",
        },
        { status: 503 }
      );
    }

    console.error("Ошибка AI-анализа заявки:", error);
    return NextResponse.json(
      { error: "Не удалось выполнить AI-анализ заявки" },
      { status: 500 }
    );
  }
}
