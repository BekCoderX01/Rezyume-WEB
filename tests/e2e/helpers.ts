import http from 'node:http';
import { expect, type Download, type Locator, type Page } from '@playwright/test';

export const VIEWPORTS = {
  desktop: { width: 1440, height: 900 },
  mobile: { width: 390, height: 844 },
  narrowMobile: { width: 320, height: 568 },
} as const;

export function getOwnerCredential(): string {
  return process.env.OWNER_PASSWORD || process.env.OWNER_PIN || 'otabek2026';
}

export const OWNER_PIN = getOwnerCredential();

export const SELECTORS = {
  navAbout: 'a[href="#about"]',
  navResume: 'a[href="#resume"]',
  navCoverLetter: 'a[href="#cover-letter"]',
  navContact: 'a[href="#contact"]',
  mobileMenuToggle: '[data-testid="mobile-menu-toggle"]',
  aboutSection: '#about',
  resumeSection: '#resume',
  coverLetterSection: '#cover-letter',
  contactSection: '#contact',
  portraitImage: '[data-testid="portrait-image"]',
  langToggle: '[data-testid="lang-toggle"]',
  langUz: '[data-testid="lang-uz"]',
  langEn: '[data-testid="lang-en"]',
  themeToggle: '[data-testid="theme-toggle"]',
  contactTelegram: '[data-testid="contact-telegram"]',
  contactInstagram: '[data-testid="contact-instagram"]',
  contactGithub: '[data-testid="contact-github"]',
  contactEmail: '[data-testid="contact-email"]',
  contactPhone: '[data-testid="contact-phone"]',
  contactLocation: '[data-testid="contact-location"]',
  ownerAuthTrigger: '[data-testid="owner-auth-trigger"]',
  downloadResumeBtn: '[data-testid="download-resume-btn"]',
  downloadCoverLetterBtn: '[data-testid="download-cover-letter-btn"]',
  ownerAuthModal: '[data-testid="owner-auth-modal"]',
  ownerPinInput: '[data-testid="owner-pin-input"]',
  ownerLoginSubmit: '[data-testid="owner-login-submit"]',
  ownerAuthError: '[data-testid="owner-auth-error"]',
  ownerLogoutBtn: '[data-testid="owner-logout-btn"]',
  ownerModalClose: '[data-testid="owner-modal-close"]',
  hero3dCanvas: 'canvas[data-testid="hero-3d-canvas"]',
  card3d: '.card-3d, [data-3d-card="true"]',
} as const;

export const EXPECTED_CONTACTS = {
  telegramHref: 'https://t.me/Tuychiyevw',
  instagramHref: /^https:\/\/instagram\.com\/tuychiyev_2009\/?$/i,
  instagramHandle: 'tuychiyev_2009',
  githubHref: /^https:\/\/github\.com\/BekCoderX01\/?$/i,
  githubHandle: '@BekCoderX01',
  emailHref: 'mailto:otabektuychiyev444@gmail.com',
  emailText: 'otabektuychiyev444@gmail.com',
  phoneHref: 'tel:+998955419099',
  phoneText: '+998 95-541-90-99',
  locationText: "Farg'ona tumani Guzar MFY",
} as const;

export const EXPECTED_FILENAMES = {
  resume: 'Toychiyev_Otabek_Resume.pdf',
  coverLetter: 'Toychiyev_Otabek_Cover_Letter.pdf',
} as const;

export function normalizeApostrophes(input: string): string {
  return input.replace(/[\u2018\u2019\u02BC\u02BB\u2032`]/g, "'");
}

export function normalizeText(input: string): string {
  return normalizeApostrophes(input).replace(/\s+/g, ' ').trim();
}

export const APOS = "['’ʼ`]";

export const ORTHO_PATTERNS = {
  hozirgacha: /2026\s*[-–—]\s*Hozirgacha?/i,
  fullstack: /Fu[l]{1,2}stack/i,
  bilimini: /bil{1,2}imini/i,
  tahlil: /ta[xh]lil/i,
  qobiliyat: /qobil[iy]{1,2}atini/i,
  muvaffaqiyatli: /muvaf{1,2}aqiyatli/i,
  creative: /(?:Creative|Kreativ)\s+Fik[ei]?rlash/i,
  osiyoEndDate: /2025\.10\.0?4/,
  thirtyGroup: /30[-\s]*(?:\+|kishi)/i,
} as const;

export const MATCHERS = {
  toychiyev: new RegExp(`to${APOS}?ychiyev`, 'i'),
  fargona: new RegExp(`farg${APOS}ona\\s+tumani\\s+guzar\\s+mfy`, 'i'),
  najotTalim: new RegExp(`najot\\s+ta${APOS}lim`, 'i'),
  osiyoAcademy: /osiyo\s+academy/i,
  dongEunAcademy: /dong-?eun\s+academy/i,
  fullstack: /fu[l]{1,2}stack/i,
  tahlil: /ta[xh]lil/i,
  topik4: /topik-?\s*4/i,
  students100: /100\s*(?:\+|dan\s+ortiq)/i,
  improvement25: /25\s*%/i,
  group30: /30\s*(?:\+|-\s*kishi|kishi)/i,
  dateSupport: /2024\.01\.10\s*[-–—]\s*2024\.07\.28/,
  dateOsiyo: /2023\.03\.01\s*[-–—]\s*2025\.10\.0?4/,
  dateDongEun: /2025\.11\.01\s*[-–—]\s*2026\.10\.15/,
  dateNajot: /2026\.06\.03/,
  untranslatedLeak: /(\{\{[^}]+\}\}|\[object Object\]|\bundefined\b)/,
} as const;

export const I18N_ARTIFACT_REGEX =
  /\b(?:nav|hero|about|resume|cover[_-]?letter|contact|auth|modal|common)\.[a-zA-Z0-9_]+\b|\bTODO\b|\bFIXME\b|\bundefined\b|\[object Object\]|\{\{[^}]+\}\}/;

export const FORBIDDEN_SCOPE_REGEXES: readonly RegExp[] = [
  /\bfigma\b/i,
  /fr3[-_ ]?duo[-_ ]?control/i,
  /\bfr3[-_ ]?duo\b/i,
  /\brobotics?\b/i,
  /\bmujoco\b/i,
  /\bpylibfranka\b/i,
  /\bso-?101\b/i,
];

export interface ErrorGuard {
  pageErrors: string[];
  consoleErrors: string[];
  allowHttpStatuses: (statuses: number[], fn: () => Promise<void>) => Promise<void>;
  assertClean: () => void;
}

export function attachErrorGuards(page: Page): ErrorGuard {
  const pageErrors: string[] = [];
  const consoleErrors: string[] = [];
  let allowedStatuses = new Set<number>();

  page.on('pageerror', (err) => {
    pageErrors.push(err.message);
  });

  page.on('console', (msg) => {
    if (msg.type() !== 'error') {
      return;
    }
    const text = msg.text();
    const isAllowedHttpLog = [...allowedStatuses].some((code) =>
      new RegExp(`status of ${code}\\b`, 'i').test(text),
    );
    if (!isAllowedHttpLog) {
      consoleErrors.push(text);
    }
  });

  return {
    pageErrors,
    consoleErrors,
    async allowHttpStatuses(statuses: number[], fn: () => Promise<void>) {
      const prev = allowedStatuses;
      allowedStatuses = new Set([...prev, ...statuses]);
      try {
        await fn();
      } finally {
        allowedStatuses = prev;
      }
    },
    assertClean() {
      expect(pageErrors, `Uncaught pageerrors: ${pageErrors.join(' | ')}`).toEqual([]);
      expect(consoleErrors, `Console errors: ${consoleErrors.join(' | ')}`).toEqual([]);
    },
  };
}

export async function nextFrames(page: Page, count = 2): Promise<void> {
  await page.evaluate(
    (n) =>
      new Promise<void>((resolve) => {
        let left = n;
        const step = () => {
          left -= 1;
          if (left <= 0) {
            resolve();
          } else {
            requestAnimationFrame(step);
          }
        };
        requestAnimationFrame(step);
      }),
    count,
  );
}

export async function assertNoHorizontalOverflow(page: Page, tolerancePx = 1): Promise<void> {
  const metrics = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }));
  expect(
    metrics.scrollWidth,
    `Horizontal overflow detected: scrollWidth=${metrics.scrollWidth} > innerWidth=${metrics.innerWidth}`,
  ).toBeLessThanOrEqual(metrics.innerWidth + tolerancePx);
}

async function ensureControlVisible(page: Page, locator: Locator): Promise<boolean> {
  if (await locator.isVisible().catch(() => false)) {
    return false;
  }
  const mobileToggle = page.locator(SELECTORS.mobileMenuToggle);
  if (await mobileToggle.isVisible().catch(() => false)) {
    await mobileToggle.click();
    await expect(locator).toBeVisible();
    return true;
  }
  await expect(locator).toBeVisible();
  return false;
}

export async function setLanguage(page: Page, lang: 'uz' | 'en'): Promise<void> {
  const btn = page.locator(lang === 'uz' ? SELECTORS.langUz : SELECTORS.langEn).first();
  const openedDrawer = await ensureControlVisible(page, btn);
  await btn.click();
  await expect(page.locator('html')).toHaveAttribute('lang', lang);
  if (openedDrawer) {
    const mobileToggle = page.locator(SELECTORS.mobileMenuToggle);
    if ((await mobileToggle.getAttribute('aria-expanded')) === 'true') {
      await mobileToggle.click();
    }
  }
}

export async function setTheme(page: Page, targetTheme: 'light' | 'dark'): Promise<void> {
  const html = page.locator('html');
  const current = await html.getAttribute('data-theme');
  if (current === targetTheme) {
    return;
  }
  const toggle = page.locator(SELECTORS.themeToggle).first();
  const openedDrawer = await ensureControlVisible(page, toggle);
  await toggle.click();
  await expect(html).toHaveAttribute('data-theme', targetTheme);
  if (openedDrawer) {
    const mobileToggle = page.locator(SELECTORS.mobileMenuToggle);
    if ((await mobileToggle.getAttribute('aria-expanded')) === 'true') {
      await mobileToggle.click();
    }
  }
}

export async function openOwnerModal(page: Page): Promise<void> {
  const modal = page.locator(SELECTORS.ownerAuthModal);
  if (await modal.isVisible().catch(() => false)) {
    return;
  }
  const trigger = page.locator(SELECTORS.ownerAuthTrigger).first();
  await ensureControlVisible(page, trigger);
  await trigger.click();
  await expect(modal).toBeVisible();
}

export async function loginViaModal(page: Page, pin = getOwnerCredential()): Promise<void> {
  await openOwnerModal(page);
  await page.locator(SELECTORS.ownerPinInput).fill(pin);
  const [loginRes] = await Promise.all([
    page.waitForResponse(
      (res) => res.url().includes('/api/auth/login') && res.request().method() === 'POST',
    ),
    page.locator(SELECTORS.ownerLoginSubmit).click(),
  ]);
  expect(loginRes.status()).toBe(200);
  await expect(page.locator(SELECTORS.ownerAuthModal)).toBeHidden();
}

export async function logoutViaUi(page: Page): Promise<void> {
  const directLogoutBtn = page.locator(SELECTORS.ownerLogoutBtn);
  if (!(await directLogoutBtn.isVisible().catch(() => false))) {
    await openOwnerModal(page);
  }
  await expect(directLogoutBtn).toBeVisible();
  const [logoutRes] = await Promise.all([
    page.waitForResponse(
      (res) => res.url().includes('/api/auth/logout') && res.request().method() === 'POST',
    ),
    directLogoutBtn.click(),
  ]);
  expect(logoutRes.status()).toBe(200);
}

export interface CanvasPixelStats {
  width: number;
  height: number;
  nonTransparentPixels: number;
  distinctBuckets: number;
  meanLuma: number;
  screenshotHashSeed: number;
}

export async function inspectWebGLCanvas(page: Page): Promise<CanvasPixelStats> {
  const canvas = page.getByTestId('hero-3d-canvas');
  await expect(canvas).toBeVisible();
  const box = await canvas.boundingBox();
  expect(box).not.toBeNull();
  expect(box!.width).toBeGreaterThanOrEqual(150);
  expect(box!.height).toBeGreaterThanOrEqual(150);

  await nextFrames(page, 3);
  const pngBuffer = await canvas.screenshot();
  const base64Png = pngBuffer.toString('base64');

  const stats = await page.evaluate(async (b64) => {
    const res = await fetch(`data:image/png;base64,${b64}`);
    const blob = await res.blob();
    const bmp = await createImageBitmap(blob);
    const offscreen = document.createElement('canvas');
    offscreen.width = bmp.width;
    offscreen.height = bmp.height;
    const ctx = offscreen.getContext('2d');
    if (!ctx) {
      throw new Error('2D offscreen context unavailable');
    }
    ctx.drawImage(bmp, 0, 0);
    const { data, width, height } = ctx.getImageData(0, 0, bmp.width, bmp.height);

    let nonTransparentPixels = 0;
    let lumaSum = 0;
    let hashAcc = 0;
    const buckets = new Set<number>();
    for (let i = 0; i < data.length; i += 16) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const a = data[i + 3];
      if (a > 0) {
        nonTransparentPixels += 1;
      }
      lumaSum += 0.2126 * r + 0.7152 * g + 0.0722 * b;
      const bucket = ((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4);
      buckets.add(bucket);
      hashAcc = (hashAcc * 31 + r + g + b) % 1_000_000_007;
    }
    const sampleCount = Math.max(1, Math.floor(data.length / 16));
    return {
      width,
      height,
      nonTransparentPixels,
      distinctBuckets: buckets.size,
      meanLuma: lumaSum / sampleCount,
      screenshotHashSeed: hashAcc,
    };
  }, base64Png);

  expect(stats.nonTransparentPixels, 'WebGL canvas rendered empty/transparent').toBeGreaterThan(0);
  expect(stats.distinctBuckets, 'WebGL canvas rendered flat single color').toBeGreaterThanOrEqual(2);
  return stats;
}

export async function verifyCss3DAndPointerTilt(page: Page): Promise<void> {
  const cards = page.locator(SELECTORS.card3d);
  const count = await cards.count();
  expect(count, 'Expected at least 1 CSS 3D card (.card-3d or [data-3d-card="true"])').toBeGreaterThanOrEqual(1);

  const firstCard = cards.first();
  await firstCard.scrollIntoViewIfNeeded();
  await expect(firstCard).toBeVisible();

  const css3dCheck = await firstCard.evaluate((el) => {
    const cs = getComputedStyle(el);
    const parentCs = el.parentElement ? getComputedStyle(el.parentElement) : null;
    const childEl = el.firstElementChild;
    const childCs = childEl ? getComputedStyle(childEl) : null;
    const has3dStyle =
      cs.transformStyle === 'preserve-3d' ||
      cs.perspective !== 'none' ||
      (parentCs !== null && (parentCs.perspective !== 'none' || parentCs.transformStyle === 'preserve-3d')) ||
      (childCs !== null && childCs.transformStyle === 'preserve-3d') ||
      cs.transform.startsWith('matrix3d(');
    return {
      has3dStyle,
      transformStyle: cs.transformStyle,
      perspective: cs.perspective,
      parentPerspective: parentCs?.perspective ?? 'none',
      transform: cs.transform,
    };
  });
  expect(css3dCheck.has3dStyle, `Missing CSS 3D context: ${JSON.stringify(css3dCheck)}`).toBe(true);

  const box = await firstCard.boundingBox();
  expect(box).not.toBeNull();
  await page.mouse.move(box!.x + box!.width * 0.15, box!.y + box!.height * 0.15);
  await nextFrames(page, 3);
  const t1 = await firstCard.evaluate((el) => getComputedStyle(el).transform);

  await page.mouse.move(box!.x + box!.width * 0.85, box!.y + box!.height * 0.85);
  await nextFrames(page, 3);
  const t2 = await firstCard.evaluate((el) => getComputedStyle(el).transform);

  expect(
    t1 !== t2 || t1.startsWith('matrix3d(') || t2.startsWith('matrix3d('),
    `Expected pointer tilt or matrix3d transform on card; got t1=${t1}, t2=${t2}`,
  ).toBe(true);
}

export async function capturePdfDownload(
  page: Page,
  trigger: Locator,
  expectedFilename: string,
  minBytes = 40_000,
): Promise<{ filename: string; buffer: Buffer }> {
  const [download] = await Promise.all([page.waitForEvent('download'), trigger.click()]);
  const buffer = await readDownloadToBuffer(download);
  const filename = download.suggestedFilename();
  expect(filename).toBe(expectedFilename);
  expect(buffer.length).toBeGreaterThanOrEqual(minBytes);
  expect(buffer.subarray(0, 5).toString('latin1')).toBe('%PDF-');
  return { filename, buffer };
}

async function readDownloadToBuffer(download: Download): Promise<Buffer> {
  const stream = await download.createReadStream();
  if (!stream) {
    throw new Error('Download stream unavailable');
  }
  const chunks: Buffer[] = [];
  for await (const chunk of stream) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  return Buffer.concat(chunks);
}

export interface RawHttpResponse {
  statusCode: number;
  headers: http.IncomingHttpHeaders;
  body: Buffer;
}

export function rawHttpGet(
  baseUrl: string,
  rawPath: string,
  headers: Record<string, string> = {},
): Promise<RawHttpResponse> {
  const parsed = new URL(baseUrl);
  return new Promise((resolve, reject) => {
    const req = http.request(
      {
        host: parsed.hostname,
        port: Number(parsed.port || 80),
        method: 'GET',
        path: rawPath,
        headers,
      },
      (res) => {
        const chunks: Buffer[] = [];
        res.on('data', (chunk: Buffer) => chunks.push(chunk));
        res.on('end', () => {
          resolve({
            statusCode: res.statusCode ?? 0,
            headers: res.headers,
            body: Buffer.concat(chunks),
          });
        });
      },
    );
    req.on('error', reject);
    req.end();
  });
}

export function extractSessionCookie(setCookieHeader: string | undefined): string {
  if (!setCookieHeader) {
    return '';
  }
  const firstSegment = setCookieHeader.split(';')[0] ?? '';
  return firstSegment.trim();
}

export function flipAsciiCase(input: string): string {
  let flipped = '';
  let changed = false;
  for (const ch of input) {
    const upper = ch.toUpperCase();
    const lower = ch.toLowerCase();
    if (ch !== upper) {
      flipped += upper;
      changed = true;
    } else if (ch !== lower) {
      flipped += lower;
      changed = true;
    } else {
      flipped += ch;
    }
  }
  return changed ? flipped : `${input}_CASE_DIFF`;
}

export function assertNoForbiddenScopeStrings(text: string, contextLabel: string): void {
  for (const pattern of FORBIDDEN_SCOPE_REGEXES) {
    expect(
      pattern.test(text),
      `Forbidden scope match (${pattern}) found in ${contextLabel}`,
    ).toBe(false);
  }
}
