// Серверный модуль для будущей работы со Slack.
// Содержит только структуру: конфигурацию из переменных окружения и
// типы сообщений. Реальных подключений к Slack нет, успешные ответы
// не имитируются.

export interface SlackConfig {
  botToken?: string;
  signingSecret?: string;
  defaultChannel?: string;
}

export interface SlackMessage {
  channel: string;
  text: string;
  blocks?: unknown[];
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
    signingSecret: process.env.SLACK_SIGNING_SECRET,
    defaultChannel: process.env.SLACK_DEFAULT_CHANNEL,
  };
}

export function isSlackConfigured(): boolean {
  return Boolean(process.env.SLACK_BOT_TOKEN);
}

export class SlackNotConfiguredError extends Error {
  constructor() {
    super("Slack не настроен: переменные окружения отсутствуют.");
    this.name = "SlackNotConfiguredError";
  }
}

export class SlackNotImplementedError extends Error {
  constructor() {
    super("Отправка в Slack ещё не реализована.");
    this.name = "SlackNotImplementedError";
  }
}

// Точка входа для будущей интеграции со Slack.
export async function sendMessage(
  _message: SlackMessage
): Promise<SlackSendResult> {
  if (!isSlackConfigured()) {
    throw new SlackNotConfiguredError();
  }

  throw new SlackNotImplementedError();
}
