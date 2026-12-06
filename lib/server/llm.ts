// Серверный модуль для обращения к YandexGPT.
// Секретные значения читаются только на сервере из переменных окружения
// (LLM_API_KEY, LLM_BASE_URL, LLM_MODEL) и не попадают в клиентский код.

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
  baseUrl: string;
  model: string;
}

const DEFAULT_LLM_BASE_URL =
  "https://llm.api.cloud.yandex.net/foundationModels/v1";
const DEFAULT_LLM_MODEL = "gpt://b1gcmdcaie414bfe5e48/yandexgpt-lite/latest";

export function getLlmConfig(): LlmConfig {
  return {
    apiKey: process.env.LLM_API_KEY,
    baseUrl: process.env.LLM_BASE_URL ?? DEFAULT_LLM_BASE_URL,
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

interface YandexGptResponse {
  result?: {
    alternatives?: { message?: { text?: string } }[];
    usage?: {
      inputTextTokens?: string;
      completionTokens?: string;
      totalTokens?: string;
    };
    modelVersion?: string;
  };
}

function toNumber(value: string | undefined): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

// Реальный синхронный вызов YandexGPT Foundation Models API.
export async function createCompletion(
  request: LlmCompletionRequest
): Promise<LlmCompletionResult> {
  const config = getLlmConfig();

  if (!config.apiKey) {
    throw new LlmNotConfiguredError();
  }

  const model = request.model ?? config.model;
  const url = `${config.baseUrl.replace(/\/$/, "")}/completion`;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 60_000);

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Api-Key ${config.apiKey}`,
      },
      body: JSON.stringify({
        modelUri: model,
        completionOptions: {
          stream: false,
          temperature: request.temperature ?? 0.3,
          maxTokens: String(request.maxTokens ?? 2000),
        },
        messages: request.messages.map((message) => ({
          role: message.role === "assistant" ? "assistant" : message.role,
          text: message.content,
        })),
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(
        `YandexGPT вернул ошибку ${response.status}: ${errorText.slice(0, 500)}`
      );
    }

    const data = (await response.json()) as YandexGptResponse;
    const content = data.result?.alternatives?.[0]?.message?.text;

    if (!content) {
      throw new Error("YandexGPT вернул пустой ответ");
    }

    const usage = data.result?.usage;
    return {
      content,
      model: data.result?.modelVersion ?? model,
      usage: usage
        ? {
            promptTokens: toNumber(usage.inputTextTokens),
            completionTokens: toNumber(usage.completionTokens),
            totalTokens: toNumber(usage.totalTokens),
          }
        : undefined,
    };
  } finally {
    clearTimeout(timeout);
  }
}
