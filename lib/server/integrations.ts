// Оркестрация внешних интеграций (Google Sheets и Slack).
// Отправка выполняется только на сервере, ошибки интеграций не прерывают
// сохранение заявки. Повторная обработка одной заявки не создаёт дубликатов:
// факт успешной отправки фиксируется в самой заявке.

import {
  appendRow,
  ensureHeaderRow,
  isGoogleSheetsConfigured,
  updateRow,
} from "./google-sheets";
import { isSlackConfigured, sendMessage } from "./slack";
import type { Lead, LeadAiAnalysis, LeadIntegrations } from "@/lib/models";
import { priorityLabels } from "@/lib/models";

export const SHEET_HEADER = [
  "Дата и время",
  "Имя клиента",
  "Контакт",
  "Текст обращения",
  "Краткая суть обращения",
  "Потребность клиента",
  "Приоритет",
  "Следующий шаг менеджера",
  "Черновик ответа",
];

function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString("ru-RU", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function truncate(text: string, max: number): string {
  const clean = text.trim();
  return clean.length > max ? `${clean.slice(0, max - 1)}…` : clean;
}

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(
      () => reject(new Error("Превышено время ожидания интеграции")),
      ms
    );
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error) => {
        clearTimeout(timer);
        reject(error);
      }
    );
  });
}

const INTEGRATION_TIMEOUT_MS = 10_000;

export function getManagerPanelUrl(): string {
  const base = (process.env.APP_BASE_URL ?? "").replace(/\/$/, "");
  return base ? `${base}/manager` : "/manager";
}

function buildSheetRow(lead: Lead, analysis?: LeadAiAnalysis): string[] {
  return [
    formatDateTime(lead.createdAt),
    lead.clientName,
    lead.contact,
    lead.message,
    analysis?.summary ?? "",
    analysis?.need ?? "",
    priorityLabels[analysis?.priority ?? lead.priority],
    analysis?.nextStep ?? "",
    analysis?.draftReply ?? "",
  ];
}

function buildSlackBlocks(lead: Lead, managerUrl: string): unknown[] {
  const summary = truncate(lead.message, 280);
  return [
    {
      type: "header",
      text: { type: "plain_text", text: "Новая заявка", emoji: false },
    },
    {
      type: "section",
      fields: [
        { type: "mrkdwn", text: `*Клиент:*\n${lead.clientName}` },
        {
          type: "mrkdwn",
          text: `*Приоритет:*\n${priorityLabels[lead.priority]}`,
        },
      ],
    },
    {
      type: "section",
      text: { type: "mrkdwn", text: `*Кратко:*\n${summary}` },
    },
    {
      type: "actions",
      elements: [
        {
          type: "button",
          text: { type: "plain_text", text: "Открыть панель менеджера" },
          url: managerUrl.startsWith("http")
            ? managerUrl
            : `https://${managerUrl.replace(/^\//, "")}`,
          style: "primary",
        },
      ],
    },
  ];
}

async function syncSheetsOnCreate(
  lead: Lead
): Promise<LeadIntegrations["sheets"]> {
  try {
    await withTimeout(ensureHeaderRow(SHEET_HEADER), INTEGRATION_TIMEOUT_MS);
    const result = await withTimeout(
      appendRow(buildSheetRow(lead)),
      INTEGRATION_TIMEOUT_MS
    );
    return {
      status: "sent",
      rowNumber: result.rowNumber,
      syncedAt: new Date().toISOString(),
    };
  } catch (error) {
    console.error("Не удалось добавить заявку в Google Sheets:", error);
    return {
      status: "failed",
      syncedAt: new Date().toISOString(),
      error: error instanceof Error ? error.message : String(error),
    };
  }
}

async function syncSlackOnCreate(
  lead: Lead,
  managerUrl: string
): Promise<LeadIntegrations["slack"]> {
  try {
    const result = await withTimeout(
      sendMessage({
        text: `Новая заявка: ${lead.clientName} — ${truncate(lead.message, 120)}`,
        blocks: buildSlackBlocks(lead, managerUrl),
      }),
      INTEGRATION_TIMEOUT_MS
    );
    return {
      status: "sent",
      messageTs: result.ts,
      syncedAt: new Date().toISOString(),
    };
  } catch (error) {
    console.error("Не удалось отправить уведомление в Slack:", error);
    return {
      status: "failed",
      syncedAt: new Date().toISOString(),
      error: error instanceof Error ? error.message : String(error),
    };
  }
}

// Синхронизация новой заявки. Возвращает обновлённый блок integrations
// либо null, если менять нечего (интеграции не настроены / уже отправлены).
export async function syncLeadOnCreate(
  lead: Lead,
  managerUrl: string
): Promise<LeadIntegrations | null> {
  const integrations: LeadIntegrations = { ...(lead.integrations ?? {}) };
  let changed = false;

  if (isGoogleSheetsConfigured() && integrations.sheets?.status !== "sent") {
    integrations.sheets = await syncSheetsOnCreate(lead);
    changed = true;
  }

  if (isSlackConfigured() && integrations.slack?.status !== "sent") {
    integrations.slack = await syncSlackOnCreate(lead, managerUrl);
    changed = true;
  }

  return changed ? integrations : null;
}

// Обновляет строку в Google Sheets данными AI-анализа. Не создаёт дубликатов.
export async function syncLeadAnalysis(
  lead: Lead
): Promise<LeadIntegrations | null> {
  if (!isGoogleSheetsConfigured()) return null;

  const integrations: LeadIntegrations = { ...(lead.integrations ?? {}) };
  const analysis = lead.aiAnalysis;

  if (!analysis) return null;

  if (integrations.sheets?.analysisSyncedAt === analysis.analyzedAt) {
    return null;
  }

  try {
    const row = buildSheetRow(lead, analysis);

    if (integrations.sheets?.rowNumber) {
      await withTimeout(
        updateRow(integrations.sheets.rowNumber, row),
        INTEGRATION_TIMEOUT_MS
      );
    } else {
      await withTimeout(ensureHeaderRow(SHEET_HEADER), INTEGRATION_TIMEOUT_MS);
      const result = await withTimeout(appendRow(row), INTEGRATION_TIMEOUT_MS);
      integrations.sheets = {
        status: "sent",
        rowNumber: result.rowNumber,
        syncedAt: integrations.sheets?.syncedAt ?? new Date().toISOString(),
      };
    }

    integrations.sheets = {
      ...integrations.sheets,
      status: "sent",
      analysisSyncedAt: analysis.analyzedAt,
      syncedAt: integrations.sheets?.syncedAt ?? new Date().toISOString(),
    };
    return integrations;
  } catch (error) {
    console.error("Не удалось обновить строку Google Sheets:", error);
    return null;
  }
}
