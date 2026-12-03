import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import os from 'node:os';
import path from 'node:path';
import test, { after, before, describe } from 'node:test';
import { createApp } from '../../server/app.ts';
import { OWNER_COOKIE_NAME, createSessionToken } from '../../server/auth.ts';
import { resolveAppPaths } from '../../server/paths.ts';

function extractSessionCookiePair(res: Response): string {
  const setCookies = res.headers.getSetCookie();
  assert.ok(setCookies.length > 0, 'Expected Set-Cookie header');
  const first = setCookies[0];
  const pair = first.split(';')[0];
  assert.ok(pair.startsWith(`${OWNER_COOKIE_NAME}=`), `Unexpected cookie: ${pair}`);
  return pair;
}

function rawHttpGet(
  baseUrl: string,
  rawPath: string,
): Promise<{ status: number; body: string }> {
  const url = new URL(baseUrl);
  return new Promise((resolve, reject) => {
    const req = http.request(
      {
        hostname: url.hostname,
        port: Number(url.port),
        method: 'GET',
        path: rawPath,
      },
      (res) => {
        const chunks: Buffer[] = [];
        res.on('data', (chunk: Buffer) => chunks.push(chunk));
        res.on('end', () => {
          resolve({
            status: res.statusCode ?? 0,
            body: Buffer.concat(chunks).toString('utf8'),
          });
        });
      },
    );
    req.on('error', reject);
    req.end();
  });
}

async function startTestServer(
  options?: Parameters<typeof createApp>[0],
): Promise<{
  baseUrl: string;
  close: () => Promise<void>;
}> {
  const app = createApp(options);
  const server = await new Promise<http.Server>((resolve) => {
    const srv = app.listen(0, '127.0.0.1', () => resolve(srv));
  });
  const addr = server.address() as AddressInfo;
  return {
    baseUrl: `http://127.0.0.1:${addr.port}`,
    close: async () => {
      server.closeAllConnections?.();
      await new Promise<void>((resolve, reject) => {
        server.close((err) => (err ? reject(err) : resolve()));
      });
    },
  };
}

describe('Owner auth and protected PDF downloads', () => {
  let baseUrl = '';
  let closeServer: () => Promise<void>;
  const { privateAssetsDir } = resolveAppPaths();

  before(async () => {
    const missingDist = path.join(os.tmpdir(), `nonexistent-dist-${Date.now()}`);
    const started = await startTestServer({ clientDistDir: missingDist });
    baseUrl = started.baseUrl;
    closeServer = started.close;
  });

  after(async () => {
    await closeServer();
  });

  test('1. GET /api/health returns 200 { ok: true }', async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), { ok: true });
  });

  test('2. GET /api/auth/status unauthenticated returns { authenticated: false }', async () => {
    const res = await fetch(`${baseUrl}/api/auth/status`);
    assert.equal(res.status, 200);
    assert.match(res.headers.get('cache-control') ?? '', /no-store/i);
    assert.deepEqual(await res.json(), { authenticated: false });
  });

  test('3. Unauthenticated document download requests return 401 and no PDF bytes', async () => {
    for (const docId of ['resume', 'cover-letter', 'unknown']) {
      const res = await fetch(`${baseUrl}/api/documents/${docId}/download`);
      assert.equal(res.status, 401);
      assert.match(res.headers.get('cache-control') ?? '', /no-store/i);
      const bodyText = await res.text();
      assert.ok(!bodyText.includes('%PDF-'), 'Must not leak PDF bytes');
      assert.deepEqual(JSON.parse(bodyText), { error: 'Owner authentication required' });
    }
  });

  test('4. POST /api/auth/login rejects missing/empty/wrong credentials with 401 and no Set-Cookie, and malformed JSON with 400', async () => {
    const badPayloads: unknown[] = [
      {},
      { password: '' },
      { pin: '   ' },
      { password: 1234 },
      { password: 'wrong' },
      { pin: '0000' },
    ];

    for (const payload of badPayloads) {
      const res = await fetch(`${baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      assert.equal(res.status, 401);
      assert.equal(res.headers.getSetCookie().length, 0);
      assert.deepEqual(await res.json(), {
        authenticated: false,
        error: 'Invalid owner credentials',
      });
    }

    const malformedRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{bad',
    });
    assert.equal(malformedRes.status, 400);
    assert.equal(malformedRes.headers.getSetCookie().length, 0);
  });

  test('5. POST /api/auth/login accepts default otabek2026 via password, pin, and trimmed input and sets HttpOnly cookie', async () => {
    const validPayloads = [
      { password: 'otabek2026' },
      { pin: 'otabek2026' },
      { password: '  otabek2026  ' },
    ];

    for (const payload of validPayloads) {
      const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      assert.equal(loginRes.status, 200);
      assert.deepEqual(await loginRes.json(), { authenticated: true });

      const setCookies = loginRes.headers.getSetCookie();
      assert.equal(setCookies.length, 1);
      const rawCookie = setCookies[0];
      assert.match(rawCookie, new RegExp(`^${OWNER_COOKIE_NAME}=`));
      assert.match(rawCookie, /HttpOnly/i);
      assert.match(rawCookie, /SameSite=Lax/i);
      assert.match(rawCookie, /Path=\//i);

      const cookiePair = extractSessionCookiePair(loginRes);
      const statusRes = await fetch(`${baseUrl}/api/auth/status`, {
        headers: { Cookie: cookiePair },
      });
      assert.equal(statusRes.status, 200);
      assert.deepEqual(await statusRes.json(), { authenticated: true });
    }
  });

  test('6. Dynamic OWNER_PASSWORD and OWNER_PIN env overrides take precedence over default', async () => {
    const prevPassword = process.env.OWNER_PASSWORD;
    const prevPin = process.env.OWNER_PIN;

    try {
      delete process.env.OWNER_PIN;
      process.env.OWNER_PASSWORD = 'custom-secret-password';

      const defaultRejected = await fetch(`${baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: 'otabek2026' }),
      });
      assert.equal(defaultRejected.status, 401);

      const customAccepted = await fetch(`${baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: 'custom-secret-password' }),
      });
      assert.equal(customAccepted.status, 200);

      delete process.env.OWNER_PASSWORD;
      process.env.OWNER_PIN = '998877';

      const pinAccepted = await fetch(`${baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin: '998877' }),
      });
      assert.equal(pinAccepted.status, 200);
    } finally {
      if (prevPassword === undefined) {
        delete process.env.OWNER_PASSWORD;
      } else {
        process.env.OWNER_PASSWORD = prevPassword;
      }
      if (prevPin === undefined) {
        delete process.env.OWNER_PIN;
      } else {
        process.env.OWNER_PIN = prevPin;
      }
    }
  });

  test('7. Forged, tampered, and expired cookies are rejected by status and download routes', async () => {
    const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: 'otabek2026' }),
    });
    const validPair = extractSessionCookiePair(loginRes);
    const validToken = validPair.slice(`${OWNER_COOKIE_NAME}=`.length);
    const lastChar = validToken.at(-1) === 'A' ? 'B' : 'A';
    const tamperedToken = `${validToken.slice(0, -1)}${lastChar}`;

    const expiredToken = createSessionToken({ sessionTtlMs: -1000 });

    const invalidCookies = [
      `${OWNER_COOKIE_NAME}=fake.sig`,
      `${OWNER_COOKIE_NAME}=${tamperedToken}`,
      `${OWNER_COOKIE_NAME}=${expiredToken}`,
    ];

    for (const cookie of invalidCookies) {
      const statusRes = await fetch(`${baseUrl}/api/auth/status`, {
        headers: { Cookie: cookie },
      });
      assert.equal(statusRes.status, 200);
      assert.deepEqual(await statusRes.json(), { authenticated: false });

      const dlRes = await fetch(`${baseUrl}/api/documents/resume/download`, {
        headers: { Cookie: cookie },
      });
      assert.equal(dlRes.status, 401);
      assert.deepEqual(await dlRes.json(), { error: 'Owner authentication required' });
    }
  });

  test('8. Authenticated downloads return exact PDF bytes, SHA-256, headers, and filenames', async () => {
    const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: 'otabek2026' }),
    });
    const cookiePair = extractSessionCookiePair(loginRes);

    const cases = [
      {
        docId: 'resume',
        localFile: 'resume.pdf',
        downloadName: 'Toychiyev_Otabek_Resume.pdf',
        expectedBytes: 121_253,
      },
      {
        docId: 'cover-letter',
        localFile: 'cover-letter.pdf',
        downloadName: 'Toychiyev_Otabek_Cover_Letter.pdf',
        expectedBytes: 59_951,
      },
    ];

    for (const item of cases) {
      const expectedBuf = fs.readFileSync(path.join(privateAssetsDir, item.localFile));
      const expectedSha256 = crypto.createHash('sha256').update(expectedBuf).digest('hex');

      const res = await fetch(`${baseUrl}/api/documents/${item.docId}/download`, {
        headers: { Cookie: cookiePair },
      });
      assert.equal(res.status, 200);
      assert.equal(res.headers.get('content-type'), 'application/pdf');
      assert.equal(
        res.headers.get('content-disposition'),
        `attachment; filename="${item.downloadName}"`,
      );
      assert.equal(res.headers.get('cache-control'), 'no-store, private');

      const actualBuf = Buffer.from(await res.arrayBuffer());
      assert.equal(actualBuf.length, item.expectedBytes);
      assert.equal(actualBuf.subarray(0, 8).toString('latin1'), '%PDF-1.4');
      const actualSha256 = crypto.createHash('sha256').update(actualBuf).digest('hex');
      assert.equal(actualSha256, expectedSha256);
    }
  });

  test('9. Authenticated unknown docId and traversal attempts return 404 Document not found', async () => {
    const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: 'otabek2026' }),
    });
    const cookiePair = extractSessionCookiePair(loginRes);

    for (const badId of ['unknown', '..%2F..%2Fpackage.json']) {
      const res = await fetch(`${baseUrl}/api/documents/${badId}/download`, {
        headers: { Cookie: cookiePair },
      });
      assert.equal(res.status, 404);
      assert.deepEqual(await res.json(), { error: 'Document not found' });
    }
  });

  test('10. POST /api/auth/logout clears cookie and re-locks session', async () => {
    const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: 'otabek2026' }),
    });
    const cookiePair = extractSessionCookiePair(loginRes);

    const logoutRes = await fetch(`${baseUrl}/api/auth/logout`, {
      method: 'POST',
      headers: { Cookie: cookiePair },
    });
    assert.equal(logoutRes.status, 200);
    assert.deepEqual(await logoutRes.json(), { authenticated: false });

    const setCookies = logoutRes.headers.getSetCookie();
    assert.equal(setCookies.length, 1);
    assert.match(setCookies[0], /(Max-Age=0|Expires=Thu, 01 Jan 1970)/i);

    const statusRes = await fetch(`${baseUrl}/api/auth/status`);
    assert.equal(statusRes.status, 200);
    assert.deepEqual(await statusRes.json(), { authenticated: false });

    const dlRes = await fetch(`${baseUrl}/api/documents/resume/download`);
    assert.equal(dlRes.status, 401);
  });

  test('11. Route isolation, static PDF blocks, /fr3-duo-control 404, and SPA fallback behavior', async () => {
    const tempDist = fs.mkdtempSync(path.join(os.tmpdir(), 'personal-3d-dist-'));
    try {
      fs.writeFileSync(
        path.join(tempDist, 'index.html'),
        '<!doctype html><html><body>SPA OK</body></html>',
        'utf8',
      );
      const spaServer = await startTestServer({ clientDistDir: tempDist });
      try {
        // Forbidden robotics scope
        for (const p of ['/fr3-duo-control', '/fr3-duo-control/anything', '/fr3%2dduo%2dcontrol']) {
          const res = await fetch(`${spaServer.baseUrl}${p}`);
          assert.equal(res.status, 404, `Expected 404 for ${p}`);
        }

        // Unknown API routes
        for (const method of ['GET', 'POST']) {
          const res = await fetch(`${spaServer.baseUrl}/api/unknown`, { method });
          assert.equal(res.status, 404);
        }

        // Direct PDF and private directory probes must never return 200 or PDF bytes
        const blockedPaths = [
          '/resume.pdf',
          '/cover-letter.pdf',
          '/RESUME.PDF',
          '/resume%2epdf',
          '/assets/resume.pdf?v=1',
          '/private_assets/resume.pdf',
          '/server/private_assets/resume.pdf',
        ];
        for (const p of blockedPaths) {
          const res = await fetch(`${spaServer.baseUrl}${p}`);
          assert.equal(res.status, 404, `Expected 404 for ${p}`);
          const text = await res.text();
          assert.ok(!text.includes('%PDF-'), `Unexpected PDF bytes for ${p}`);
        }

        // SPA fallback on page routes
        for (const p of ['/', '/about']) {
          const res = await fetch(`${spaServer.baseUrl}${p}`);
          assert.equal(res.status, 200);
          assert.match(res.headers.get('content-type') ?? '', /text\/html/i);
          assert.match(await res.text(), /SPA OK/);
        }

        // Missing static assets under /images or /assets return 404, not index.html
        for (const p of ['/images/missing.jpg', '/assets/missing.js']) {
          const res = await fetch(`${spaServer.baseUrl}${p}`);
          assert.equal(res.status, 404);
        }
      } finally {
        await spaServer.close();
      }
    } finally {
      fs.rmSync(tempDist, { recursive: true, force: true });
    }

    // Without dist/client/index.html, GET / returns 404 cleanly
    const noDistRes = await fetch(`${baseUrl}/`);
    assert.equal(noDistRes.status, 404);
  });

  test('12. Oversized JSON body (>16kb) on POST /api/auth/login returns 413 with no Set-Cookie', async () => {
    const oversizedPayload = JSON.stringify({ password: 'a'.repeat(20 * 1024) });
    const res = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: oversizedPayload,
    });
    assert.equal(res.status, 413);
    assert.equal(res.headers.getSetCookie().length, 0);
    assert.deepEqual(await res.json(), { error: 'Payload too large' });
  });

  test('13. Raw HTTP probes with %5c, %00, encoded asset prefixes, and dot segments return 400/404, never 200', async () => {
    const tempDist = fs.mkdtempSync(path.join(os.tmpdir(), 'personal-3d-raw-'));
    try {
      fs.writeFileSync(
        path.join(tempDist, 'index.html'),
        '<!doctype html><html><body>SPA OK</body></html>',
        'utf8',
      );
      const spaServer = await startTestServer({ clientDistDir: tempDist });
      try {
        const expected404 = [
          '/fr3-duo-control%5ctest',
          '/%5cfr3-duo-control',
          '/resume.pdf%5c',
          '/%69mages/missing.jpg',
          '/./images/missing.jpg',
        ];
        for (const rawPath of expected404) {
          const res = await rawHttpGet(spaServer.baseUrl, rawPath);
          assert.equal(res.status, 404, `Expected 404 for ${rawPath}, got ${res.status}`);
          assert.ok(!res.body.includes('SPA OK'), `Must not fall back to SPA for ${rawPath}`);
        }

        const nulProbe = await rawHttpGet(spaServer.baseUrl, '/resume.pdf%00.png');
        assert.ok(
          nulProbe.status === 400 || nulProbe.status === 404,
          `Expected 400 or 404 for /resume.pdf%00.png, got ${nulProbe.status}`,
        );
        assert.ok(!nulProbe.body.includes('SPA OK'), 'Must not fall back to SPA for %00 probe');
      } finally {
        await spaServer.close();
      }
    } finally {
      fs.rmSync(tempDist, { recursive: true, force: true });
    }
  });
});
