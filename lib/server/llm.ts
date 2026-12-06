// Серверный модуль для будущего обращения к LLM.
// Содержит только структуру: конфигурацию из переменных окружения,
// типы запросов и ответов. Реальных подключений к внешним сервисам нет,
// успешные ответы не имитируются.

export type LlmRole = "system" | "user" | "assistant";

export interface LlmMessage {
  role: LlmRole;
  content: string;
}

export interface LlmCompletionRequest {
  messages: LlmMessage[];
  model?: string;
  temperature?: number;
  maxTokens?: number;
}

export interface LlmTokenUsage {
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
}

export interface LlmCompletionResult {
  content: string;
  model: string;
  usage?: LlmTokenUsage;
}

export interface LlmConfig {
  apiKey?: string;
  baseUrl?: string;
  model: string;
}

const DEFAULT_LLM_MODEL = "gpt-4o-mini";

// Секретные значения читаются только на сервере из переменных окружения.
// В клиентский код они не попадают.
export function getLlmConfig(): LlmConfig {
  return {
    apiKey: process.env.LLM_API_KEY,
    baseUrl: process.env.LLM_BASE_URL,
    model: process.env.LLM_MODEL ?? DEFAULT_LLM_MODEL,
  };
}

export function isLlmConfigured(): boolean {
  return Boolean(process.env.LLM_API_KEY);
}

export class LlmNotConfiguredError extends Error {
  constructor() {
    super("LLM не настроен: переменные окружения отсутствуют.");
    this.name = "LlmNotConfiguredError";
  }
}

export class LlmNotImplementedError extends Error {
  constructor() {
    super("Обращение к LLM ещё не реализовано.");
    this.name = "LlmNotImplementedError";
  }
}

// Точка входа для будущей интеграции с LLM.
// Сейчас подключение намеренно не выполняется: без конфигурации выбрасывается
// LlmNotConfiguredError, с конфигурацией — LlmNotImplementedError.
export async function createCompletion(
  _request: LlmCompletionRequest
): Promise<LlmCompletionResult> {
  if (!isLlmConfigured()) {
    throw new LlmNotConfiguredError();
  }

  throw new LlmNotImplementedError();
}
