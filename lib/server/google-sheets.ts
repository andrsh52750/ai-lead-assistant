// Серверный модуль для работы с Google Sheets.
// Реализовано реальное подключение через сервисный аккаунт Google
// (JWT RS256 -> OAuth2 access token -> Google Sheets API v4).
// Секретные значения читаются только на сервере из переменных окружения
// и не попадают в клиентский код.

import crypto from "node:crypto";

export interface GoogleSheetsConfig {
  spreadsheetId?: string;
  clientEmail?: string;
  privateKey?: string;
  sheetName: string;
}

export interface SheetRow {
  [column: string]: string | number | boolean | null;
}

export interface SheetAppendResult {
  updatedRows: number;
  rowNumber: number;
}

export interface GoogleSheetsAccessToken {
  token: string;
  expiresAt: number;
}

// Секретные значения читаются только на сервере из переменных окружения.
export function getGoogleSheetsConfig(): GoogleSheetsConfig {
  return {
    spreadsheetId: process.env.GOOGLE_SHEETS_SPREADSHEET_ID,
    clientEmail: process.env.GOOGLE_SHEETS_CLIENT_EMAIL,
    privateKey: process.env.GOOGLE_SHEETS_PRIVATE_KEY,
    sheetName: process.env.GOOGLE_SHEETS_SHEET_NAME ?? "Leads",
  };
}

export function isGoogleSheetsConfigured(): boolean {
  return Boolean(
    process.env.GOOGLE_SHEETS_SPREADSHEET_ID &&
    process.env.GOOGLE_SHEETS_CLIENT_EMAIL &&
    process.env.GOOGLE_SHEETS_PRIVATE_KEY
  );
}

export class GoogleSheetsNotConfiguredError extends Error {
  constructor() {
    super("Google Sheets не настроен: переменные окружения отсутствуют.");
    this.name = "GoogleSheetsNotConfiguredError";
  }
}

const TOKEN_URL = "https://oauth2.googleapis.com/token";
const SHEETS_API_BASE = "https://sheets.googleapis.com/v4/spreadsheets";
const SHEETS_SCOPE = "https://www.googleapis.com/auth/spreadsheets";

let cachedToken: GoogleSheetsAccessToken | null = null;
let cachedSheetName: string | null = null;

// Позиция колонки с надёжным идентификатором заявки (ID) в строке таблицы.
// ID заявки дописывается в конец строки и служит стабильным ключом, по
// которому строка находится даже если сохранённый номер строки потерян.
export const SHEET_ID_COLUMN_INDEX = 9;

interface SpreadsheetMetaResponse {
  sheets?: Array<{ properties?: { title?: string } }>;
}

// Определяет фактическое имя листа. Если заданное имя отсутствует в таблице
// (например, лист переименован или локализован), используется первый лист.
// Это устраняет ошибку "Unable to parse range", из-за которой строка заявки
// не добавлялась в таблицу.
async function resolveSheetName(
  config: GoogleSheetsConfig,
  token: string
): Promise<string> {
  if (cachedSheetName) return cachedSheetName;

  const requested = config.sheetName;

  try {
    const response = await fetch(
      `${SHEETS_API_BASE}/${config.spreadsheetId}?fields=sheets.properties.title`,
      { headers: { Authorization: `Bearer ${token}` } }
    );

    if (response.ok) {
      const data = (await response.json()) as SpreadsheetMetaResponse;
      const titles = (data.sheets ?? [])
        .map((sheet) => sheet.properties?.title)
        .filter((title): title is string => Boolean(title));

      if (titles.includes(requested)) {
        cachedSheetName = requested;
      } else if (titles.length > 0) {
        console.warn(
          `Лист "${requested}" не найден, используется "${titles[0]}".`
        );
        cachedSheetName = titles[0];
      } else {
        cachedSheetName = requested;
      }
    } else {
      cachedSheetName = requested;
    }
  } catch {
    cachedSheetName = requested;
  }

  return cachedSheetName;
}

function normalizePrivateKey(key: string): string {
  return key.includes("\\n") ? key.replace(/\\n/g, "\n") : key;
}

// В A1-нотации имя листа с пробелами или спецсимволами нужно оборачивать
// в одинарные кавычки.
function formatSheetName(name: string): string {
  return /^[A-Za-z0-9_]+$/.test(name) ? name : `'${name.replace(/'/g, "''")}'`;
}

function base64Url(input: Buffer | string): string {
  const buffer = Buffer.isBuffer(input) ? input : Buffer.from(input, "utf8");
  return buffer
    .toString("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}

function createSignedJwt(config: GoogleSheetsConfig): string {
  if (!config.clientEmail || !config.privateKey) {
    throw new GoogleSheetsNotConfiguredError();
  }

  const now = Math.floor(Date.now() / 1000);
  const header = { alg: "RS256", typ: "JWT" };
  const payload = {
    iss: config.clientEmail,
    scope: SHEETS_SCOPE,
    aud: TOKEN_URL,
    iat: now,
    exp: now + 3600,
  };

  const encodedHeader = base64Url(JSON.stringify(header));
  const encodedPayload = base64Url(JSON.stringify(payload));
  const signingInput = `${encodedHeader}.${encodedPayload}`;

  const signature = crypto.sign("RSA-SHA256", Buffer.from(signingInput), {
    key: normalizePrivateKey(config.privateKey),
  });

  return `${signingInput}.${base64Url(signature)}`;
}

async function getAccessToken(): Promise<string> {
  const config = getGoogleSheetsConfig();

  if (!isGoogleSheetsConfigured()) {
    throw new GoogleSheetsNotConfiguredError();
  }

  if (cachedToken && cachedToken.expiresAt > Date.now() + 60_000) {
    return cachedToken.token;
  }

  const assertion = createSignedJwt(config);
  const body = new URLSearchParams({
    grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
    assertion,
  });

  const response = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(
      `Google OAuth вернул ошибку ${response.status}: ${text.slice(0, 500)}`
    );
  }

  const data = (await response.json()) as {
    access_token?: string;
    expires_in?: number;
  };

  if (!data.access_token) {
    throw new Error("Google OAuth не вернул access token");
  }

  cachedToken = {
    token: data.access_token,
    expiresAt: Date.now() + (data.expires_in ?? 3600) * 1000,
  };

  return cachedToken.token;
}

function columnLetter(index: number): string {
  let n = index;
  let letters = "";
  while (n >= 0) {
    letters = String.fromCharCode((n % 26) + 65) + letters;
    n = Math.floor(n / 26) - 1;
  }
  return letters;
}

function valuesToRow(row: (string | number | null)[]): string[] {
  return row.map((value) => (value === null ? "" : String(value)));
}

interface SheetAppendResponse {
  updates?: {
    updatedRange?: string;
    updatedRows?: number;
  };
}

function parseRowNumber(updatedRange: string | undefined): number {
  if (!updatedRange) return 0;
  const match = updatedRange.match(/![A-Z]+(\d+)/);
  return match ? Number(match[1]) : 0;
}

// Гарантирует наличие строки заголовков в таблице (пишет один раз).
export async function ensureHeaderRow(header: string[]): Promise<void> {
  const config = getGoogleSheetsConfig();
  const token = await getAccessToken();
  const sheetName = formatSheetName(await resolveSheetName(config, token));
  const range = `${sheetName}!A1:${columnLetter(header.length - 1)}1`;

  const getResponse = await fetch(
    `${SHEETS_API_BASE}/${config.spreadsheetId}/values/${encodeURIComponent(
      range
    )}`,
    { headers: { Authorization: `Bearer ${token}` } }
  );

  if (getResponse.ok) {
    const data = (await getResponse.json()) as { values?: string[][] };
    const firstRow = data.values?.[0] ?? [];
    const isPopulated = firstRow.some((cell) => cell && cell.trim().length > 0);
    // Заголовок уже есть и содержит все нужные колонки — ничего не меняем.
    // Если он короче ожидаемого (например, добавилась новая колонка), строку
    // заголовков дописываем.
    if (isPopulated && firstRow.length >= header.length) {
      return;
    }
  }

  const updateResponse = await fetch(
    `${SHEETS_API_BASE}/${config.spreadsheetId}/values/${encodeURIComponent(
      range
    )}?valueInputOption=RAW`,
    {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ values: [header] }),
    }
  );

  if (!updateResponse.ok) {
    const text = await updateResponse.text();
    throw new Error(
      `Google Sheets вернул ошибку ${updateResponse.status}: ${text.slice(0, 500)}`
    );
  }
}

// Добавляет новую строку с данными в конец таблицы.
export async function appendRow(
  row: (string | number | null)[]
): Promise<SheetAppendResult> {
  const config = getGoogleSheetsConfig();

  if (!isGoogleSheetsConfigured()) {
    throw new GoogleSheetsNotConfiguredError();
  }

  const token = await getAccessToken();
  const sheetName = formatSheetName(await resolveSheetName(config, token));
  const range = `${sheetName}!A:${columnLetter(Math.max(row.length - 1, 0))}`;

  const response = await fetch(
    `${SHEETS_API_BASE}/${config.spreadsheetId}/values/${encodeURIComponent(
      range
    )}:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ values: [valuesToRow(row)] }),
    }
  );

  if (!response.ok) {
    const text = await response.text();
    throw new Error(
      `Google Sheets вернул ошибку ${response.status}: ${text.slice(0, 500)}`
    );
  }

  const data = (await response.json()) as SheetAppendResponse;
  return {
    updatedRows: data.updates?.updatedRows ?? 1,
    rowNumber: parseRowNumber(data.updates?.updatedRange),
  };
}

// Ищет номер строки заявки по надёжному идентификатору (ID заявки хранится
// в последней колонке строки). Если ID не найден — используется резервное
// сопоставление по имени клиента и контакту для строк, добавленных до
// появления колонки ID. Возвращает 1-based номер строки или 0, если не найдена.
// Это позволяет обновлять существующую строку, не создавая дубликат.
export async function findRowNumber(
  leadId: string,
  fallback?: { clientName: string; contact: string }
): Promise<number> {
  const config = getGoogleSheetsConfig();

  if (!isGoogleSheetsConfigured()) {
    throw new GoogleSheetsNotConfiguredError();
  }

  const token = await getAccessToken();
  const sheetName = formatSheetName(await resolveSheetName(config, token));
  const lastColumn = columnLetter(SHEET_ID_COLUMN_INDEX);
  const range = `${sheetName}!A1:${lastColumn}`;

  const response = await fetch(
    `${SHEETS_API_BASE}/${config.spreadsheetId}/values/${encodeURIComponent(
      range
    )}`,
    { headers: { Authorization: `Bearer ${token}` } }
  );

  if (!response.ok) {
    const text = await response.text();
    throw new Error(
      `Google Sheets вернул ошибку ${response.status}: ${text.slice(0, 500)}`
    );
  }

  const data = (await response.json()) as { values?: string[][] };
  const rows = data.values ?? [];

  for (let index = 1; index < rows.length; index += 1) {
    if (rows[index]?.[SHEET_ID_COLUMN_INDEX] === leadId) {
      return index + 1;
    }
  }

  if (fallback) {
    for (let index = 1; index < rows.length; index += 1) {
      const row = rows[index] ?? [];
      const hasId = Boolean(row[SHEET_ID_COLUMN_INDEX]?.trim());
      if (
        !hasId &&
        row[1] === fallback.clientName &&
        row[2] === fallback.contact
      ) {
        return index + 1;
      }
    }
  }

  return 0;
}

// Обновляет существующую строку (например, после AI-анализа).
export async function updateRow(
  rowNumber: number,
  row: (string | number | null)[]
): Promise<void> {
  const config = getGoogleSheetsConfig();

  if (!isGoogleSheetsConfigured()) {
    throw new GoogleSheetsNotConfiguredError();
  }

  if (rowNumber <= 0) {
    throw new Error("Некорректный номер строки для обновления");
  }

  const token = await getAccessToken();
  const sheetName = formatSheetName(await resolveSheetName(config, token));
  const lastColumn = columnLetter(Math.max(row.length - 1, 0));
  const range = `${sheetName}!A${rowNumber}:${lastColumn}${rowNumber}`;

  const response = await fetch(
    `${SHEETS_API_BASE}/${config.spreadsheetId}/values/${encodeURIComponent(
      range
    )}?valueInputOption=RAW`,
    {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ values: [valuesToRow(row)] }),
    }
  );

  if (!response.ok) {
    const text = await response.text();
    throw new Error(
      `Google Sheets вернул ошибку ${response.status}: ${text.slice(0, 500)}`
    );
  }
}
