// Серверный модуль для будущей работы с Google Sheets.
// Содержит только структуру: конфигурацию из переменных окружения,
// типы строк и таблиц. Реальных подключений к Google Sheets нет,
// успешные ответы не имитируются.

export interface GoogleSheetsConfig {
  spreadsheetId?: string;
  clientEmail?: string;
  privateKey?: string;
}

export interface SheetRow {
  [column: string]: string | number | boolean | null;
}

export interface SheetAppendResult {
  updatedRows: number;
}

// Секретные значения читаются только на сервере из переменных окружения.
export function getGoogleSheetsConfig(): GoogleSheetsConfig {
  return {
    spreadsheetId: process.env.GOOGLE_SHEETS_SPREADSHEET_ID,
    clientEmail: process.env.GOOGLE_SHEETS_CLIENT_EMAIL,
    privateKey: process.env.GOOGLE_SHEETS_PRIVATE_KEY,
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

export class GoogleSheetsNotImplementedError extends Error {
  constructor() {
    super("Работа с Google Sheets ещё не реализована.");
    this.name = "GoogleSheetsNotImplementedError";
  }
}

// Точка входа для будущей интеграции с Google Sheets.
export async function appendRow(
  _sheetName: string,
  _row: SheetRow
): Promise<SheetAppendResult> {
  if (!isGoogleSheetsConfigured()) {
    throw new GoogleSheetsNotConfiguredError();
  }

  throw new GoogleSheetsNotImplementedError();
}

export async function readRows(_sheetName: string): Promise<SheetRow[]> {
  if (!isGoogleSheetsConfigured()) {
    throw new GoogleSheetsNotConfiguredError();
  }

  throw new GoogleSheetsNotImplementedError();
}
