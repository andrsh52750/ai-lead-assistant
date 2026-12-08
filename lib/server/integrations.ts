// Оркестрация внешней интеграции Google Sheets.
// Отправка выполняется только на сервере, ошибки интеграций не прерывают
// сохранение заявки. Повторная обработка одной заявки не создаёт дубликатов:
// факт успешной отправки фиксируется в самой заявке.

import {
  appendRow,
  ensureHeaderRow,
  findRowNumber,
  isGoogleSheetsConfigured,
  updateRow,
} from "./google-sheets";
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
  "ID заявки",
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
    lead.id,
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

// Синхронизация новой заявки. Возвращает обновлённый блок integrations
// либо null, если менять нечего (интеграция не настроена / уже отправлена).
export async function syncLeadOnCreate(
  lead: Lead
): Promise<LeadIntegrations | null> {
  const integrations: LeadIntegrations = { ...(lead.integrations ?? {}) };

  if (isGoogleSheetsConfigured() && integrations.sheets?.status !== "sent") {
    integrations.sheets = await syncSheetsOnCreate(lead);
    return integrations;
  }

  return null;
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

    // Гарантируем актуальный заголовок (в т.ч. колонку с ID заявки).
    await withTimeout(ensureHeaderRow(SHEET_HEADER), INTEGRATION_TIMEOUT_MS);

    // Находим строку по надёжному идентификатору заявки (ID хранится в
    // таблице). Сохранённый rowNumber может быть потерян или устареть —
    // опираться только на него нельзя: это приводило к появлению дубликата
    // или обновлению не той строки, оставляя поля AI-анализа пустыми.
    let rowNumber = await withTimeout(
      findRowNumber(lead.id, {
        clientName: lead.clientName,
        contact: lead.contact,
      }),
      INTEGRATION_TIMEOUT_MS
    );

    if (rowNumber <= 0) {
      rowNumber = integrations.sheets?.rowNumber ?? 0;
    }

    if (rowNumber > 0) {
      await withTimeout(updateRow(rowNumber, row), INTEGRATION_TIMEOUT_MS);
    } else {
      const result = await withTimeout(appendRow(row), INTEGRATION_TIMEOUT_MS);
      rowNumber = result.rowNumber;
    }

    integrations.sheets = {
      ...integrations.sheets,
      status: "sent",
      rowNumber,
      analysisSyncedAt: analysis.analyzedAt,
      syncedAt: integrations.sheets?.syncedAt ?? new Date().toISOString(),
    };
    return integrations;
  } catch (error) {
    console.error("Не удалось обновить строку Google Sheets:", error);
    return null;
  }
}
