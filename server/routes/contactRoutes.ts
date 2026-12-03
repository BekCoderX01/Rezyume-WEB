import { Router } from 'express';

export type ContactChannelOption = 'telegram' | 'instagram' | 'github' | 'email';

export interface ContactConfig {
  telegramBotToken?: string;
  telegramChatId?: string;
  telegramFetch?: typeof fetch;
}

const VALID_CHANNELS = new Set<ContactChannelOption>([
  'telegram',
  'instagram',
  'github',
  'email',
]);

function readTrimmedString(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') {
    return '';
  }
  return value.trim().slice(0, maxLength);
}

function buildDirectTelegramUrl(name: string, contact: string, channel: ContactChannelOption, message: string): string {
  const text = [
    `Saytdan yangi xabar (${channel.toUpperCase()}):`,
    `Ism: ${name}`,
    `Aloqa: ${contact}`,
    '',
    message,
  ].join('\n');
  return `https://t.me/Tuychiyevw?text=${encodeURIComponent(text)}`;
}

function formatTelegramMarkdown(
  name: string,
  contact: string,
  channel: ContactChannelOption,
  message: string,
): string {
  return [
    '📩 Saytdan yangi murojaat',
    `👤 Ism: ${name}`,
    `🔗 Aloqa (${channel}): ${contact}`,
    '',
    `💬 Xabar:\n${message}`,
  ].join('\n');
}

export function createContactRoutes(config: ContactConfig = {}): Router {
  const router = Router();

  router.post('/', async (req, res) => {
    const body =
      typeof req.body === 'object' && req.body !== null
        ? (req.body as Record<string, unknown>)
        : {};

    const name = readTrimmedString(body.name, 100);
    const contact = readTrimmedString(body.contact, 160);
    const message = readTrimmedString(body.message, 2000);
    const rawChannel = readTrimmedString(body.channel, 20).toLowerCase() as ContactChannelOption;
    const channel: ContactChannelOption = VALID_CHANNELS.has(rawChannel) ? rawChannel : 'telegram';

    if (!name || !contact || !message) {
      res.status(400).json({ error: 'Name, contact, and message are required' });
      return;
    }

    const botToken = (config.telegramBotToken ?? process.env.TELEGRAM_BOT_TOKEN ?? '').trim();
    const chatId = (config.telegramChatId ?? process.env.TELEGRAM_CHAT_ID ?? '').trim();
    const directUrl = buildDirectTelegramUrl(name, contact, channel, message);

    if (!botToken || !chatId) {
      res.status(200).json({
        ok: true,
        deliveredVia: 'direct_link',
        telegramUrl: directUrl,
      });
      return;
    }

    const fetchFn = config.telegramFetch ?? fetch;
    try {
      const response = await fetchFn(
        `https://api.telegram.org/bot${botToken}/sendMessage`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            chat_id: chatId,
            text: formatTelegramMarkdown(name, contact, channel, message),
          }),
        },
      );

      if (!response.ok) {
        res.status(502).json({
          error: 'Telegram delivery failed',
          telegramUrl: directUrl,
        });
        return;
      }

      res.status(200).json({
        ok: true,
        deliveredVia: 'bot',
        telegramUrl: directUrl,
      });
    } catch {
      res.status(502).json({
        error: 'Telegram delivery failed',
        telegramUrl: directUrl,
      });
    }
  });

  return router;
}
