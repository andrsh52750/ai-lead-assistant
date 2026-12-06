// Серверный модуль для работы со Slack.
// Реализована реальная отправка через Slack Web API (chat.postMessage).
// Секретные значения читаются только на сервере из переменных окружения
// и не попадают в клиентский код.

export interface SlackConfig {
  botToken?: string;
  defaultChannel?: string;
}

export interface SlackMessage {
  channel?: string;
  text: string;
  blocks?: unknown[];
  mrkdwn?: boolean;
}

export interface SlackSendResult {
  ok: true;
  ts: string;
  channel: string;
}

// Секретные значения читаются только на сервере из переменных окружения.
export function getSlackConfig(): SlackConfig {
  return {
    botToken: process.env.SLACK_BOT_TOKEN,
    defaultChannel: process.env.SLACK_DEFAULT_CHANNEL,
  };
}

export function isSlackConfigured(): boolean {
  return Boolean(
    process.env.SLACK_BOT_TOKEN && process.env.SLACK_DEFAULT_CHANNEL
  );
}

export class SlackNotConfiguredError extends Error {
  constructor() {
    super("Slack не настроен: переменные окружения отсутствуют.");
    this.name = "SlackNotConfiguredError";
  }
}

const SLACK_API_URL = "https://slack.com/api/chat.postMessage";

interface SlackApiResponse {
  ok: boolean;
  error?: string;
  ts?: string;
  channel?: string;
}

// Реальная отправка сообщения в канал Slack.
export async function sendMessage(
  message: SlackMessage
): Promise<SlackSendResult> {
  const config = getSlackConfig();

  if (!config.botToken || !config.defaultChannel) {
    throw new SlackNotConfiguredError();
  }

  const channel = message.channel ?? config.defaultChannel;

  const response = await fetch(SLACK_API_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.botToken}`,
      "Content-Type": "application/json; charset=utf-8",
    },
    body: JSON.stringify({
      channel,
      text: message.text,
      ...(message.blocks ? { blocks: message.blocks } : {}),
      ...(message.mrkdwn !== undefined ? { mrkdwn: message.mrkdwn } : {}),
    }),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(
      `Slack вернул ошибку ${response.status}: ${text.slice(0, 500)}`
    );
  }

  const data = (await response.json()) as SlackApiResponse;

  if (!data.ok) {
    throw new Error(`Slack вернул ошибку: ${data.error ?? "unknown_error"}`);
  }

  return {
    ok: true,
    ts: data.ts ?? "",
    channel: data.channel ?? channel,
  };
}
