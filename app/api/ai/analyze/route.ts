import { NextRequest, NextResponse } from "next/server";
import {
  LlmNotConfiguredError,
  LlmNotImplementedError,
  createCompletion,
  isLlmConfigured,
} from "@/lib/server/llm";
import { analyzeLeadSchema } from "@/lib/validation";

export async function GET() {
  return NextResponse.json({
    configured: isLlmConfigured(),
    implemented: false,
  });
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

  const { clientName, contact, message } = parsed.data;

  try {
    const result = await createCompletion({
      messages: [
        {
          role: "system",
          content:
            "Ты помощник менеджера по обработке клиентских заявок. Проанализируй обращение и подготовь ответ.",
        },
        {
          role: "user",
          content: `Клиент: ${clientName}\nКонтакт: ${contact}\nОбращение: ${message}`,
        },
      ],
    });

    return NextResponse.json(result);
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

    if (error instanceof LlmNotImplementedError) {
      return NextResponse.json(
        {
          error: "AI-анализ ещё не реализован",
          reason: "not_implemented",
        },
        { status: 501 }
      );
    }

    console.error("Ошибка обращения к LLM:", error);
    return NextResponse.json(
      { error: "Ошибка обращения к LLM" },
      { status: 500 }
    );
  }
}
