import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';
import { after, before, describe, it } from 'node:test';
import type { Server } from 'node:http';
import { createApp } from '../../server/app.ts';

describe('Contact message API (/api/contact)', () => {
  let server: Server;
  let baseUrl = '';
  let capturedBotPayload: { url: string; body: string } | null = null;

  before(async () => {
    const app = createApp({
      telegramBotToken: 'test-token',
      telegramChatId: '123456',
      telegramFetch: (async (url: string | URL | Request, init?: RequestInit) => {
        capturedBotPayload = {
          url: String(url),
          body: String(init?.body ?? ''),
        };
        return new Response(JSON.stringify({ ok: true }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }) as typeof fetch,
    });
    server = await new Promise<Server>((resolve) => {
      const s = app.listen(0, '127.0.0.1', () => resolve(s));
    });
    const addr = server.address() as AddressInfo;
    baseUrl = `http://127.0.0.1:${addr.port}`;
  });

  after(async () => {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  });

  it('rejects empty fields with 400', async () => {
    const res = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: '', contact: '@alisher', message: 'Salom' }),
    });
    assert.equal(res.status, 400);
  });

  it('delivers valid message via Telegram Bot API when configured', async () => {
    capturedBotPayload = null;
    const res = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Alisher',
        contact: '@alisher_dev',
        channel: 'telegram',
        message: 'Assalomu alaykum!',
      }),
    });
    assert.equal(res.status, 200);
    const data = (await res.json()) as { ok: boolean; deliveredVia: string; telegramUrl: string };
    assert.equal(data.ok, true);
    assert.equal(data.deliveredVia, 'bot');
    assert.ok(data.telegramUrl.startsWith('https://t.me/Tuychiyevw?text='));
    assert.ok(capturedBotPayload?.url.includes('/bottest-token/sendMessage'));
    assert.ok(capturedBotPayload?.body.includes('Alisher'));
  });

  it('falls back cleanly to direct_link when bot env vars are unset', async () => {
    const fallbackApp = createApp({ telegramBotToken: '', telegramChatId: '' });
    const s = await new Promise<Server>((resolve) => {
      const srv = fallbackApp.listen(0, '127.0.0.1', () => resolve(srv));
    });
    const addr = s.address() as AddressInfo;
    try {
      const res = await fetch(`http://127.0.0.1:${addr.port}/api/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: 'Dilnoza',
          contact: 'dilnoza@example.com',
          channel: 'instagram',
          message: 'Koreys tili darslari haqida',
        }),
      });
      assert.equal(res.status, 200);
      const data = (await res.json()) as { ok: boolean; deliveredVia: string; telegramUrl: string };
      assert.equal(data.ok, true);
      assert.equal(data.deliveredVia, 'direct_link');
      assert.ok(data.telegramUrl.includes('INSTAGRAM'));
    } finally {
      await new Promise<void>((resolve) => s.close(() => resolve()));
    }
  });
});
