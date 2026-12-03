import { expect, test } from '@playwright/test';
import {
  assertNoForbiddenScopeStrings,
  assertNoHorizontalOverflow,
  attachErrorGuards,
  capturePdfDownload,
  EXPECTED_CONTACTS,
  EXPECTED_FILENAMES,
  getOwnerCredential,
  I18N_ARTIFACT_REGEX,
  inspectWebGLCanvas,
  loginViaModal,
  logoutViaUi,
  MATCHERS,
  nextFrames,
  normalizeText,
  openOwnerModal,
  ORTHO_PATTERNS,
  rawHttpGet,
  SELECTORS,
  setLanguage,
  setTheme,
  verifyCss3DAndPointerTilt,
  VIEWPORTS,
} from './helpers';

test.describe('Tier 4 — Real-World End-to-End Scenarios (T4-01..T4-10)', () => {
  test('T4-01: Dong-Eun Academy Korean recruiter desktop review', async ({ page }) => {
    await page.setViewportSize(VIEWPORTS.desktop);
    const guard = attachErrorGuards(page);
    await page.goto('/');

    // Inspect Hero identity & extracted portrait
    const portrait = page.locator(SELECTORS.portraitImage);
    await expect(portrait).toBeVisible();
    const imgProps = await portrait.evaluate((el) => {
      const img = el as HTMLImageElement;
      return { complete: img.complete, w: img.naturalWidth, h: img.naturalHeight };
    });
    expect(imgProps).toEqual({ complete: true, w: 360, h: 480 });

    // Read About & Resume in English
    await setLanguage(page, 'en');
    const aboutEn = normalizeText(await page.locator(SELECTORS.aboutSection).innerText());
    expect(aboutEn).toMatch(MATCHERS.topik4);
    expect(aboutEn).toMatch(/4\s*years?/i);
    expect(aboutEn).toMatch(/100\+|over\s*100/i);
    expect(aboutEn).toMatch(MATCHERS.improvement25);
    expect(aboutEn).toMatch(MATCHERS.najotTalim);
    expect(aboutEn).toContain('FN3');

    // Switch to Uzbek to inspect original Resume & Dong-Eun Cover Letter
    await setLanguage(page, 'uz');
    const resumeUz = normalizeText(await page.locator(SELECTORS.resumeSection).innerText());
    expect(resumeUz).toContain('2024.01.10');
    expect(resumeUz).toMatch(ORTHO_PATTERNS.osiyoEndDate);
    expect(resumeUz).toContain('2025.11.01');

    const coverUz = normalizeText(await page.locator(SELECTORS.coverLetterSection).innerText());
    expect(coverUz).toContain('Hurmatli Dong-Eun Academy jamoasi');
    expect(coverUz).toMatch(/3 yildan ortiq/i);
    expect(coverUz).toMatch(/Hurmat bilan/i);

    // Verify all 6 contacts
    await expect(page.locator(SELECTORS.contactTelegram)).toHaveAttribute(
      'href',
      EXPECTED_CONTACTS.telegramHref,
    );
    await expect(page.locator(SELECTORS.contactInstagram)).toHaveAttribute(
      'href',
      EXPECTED_CONTACTS.instagramHref,
    );
    await expect(page.locator(SELECTORS.contactGithub)).toHaveAttribute(
      'href',
      EXPECTED_CONTACTS.githubHref,
    );
    await expect(page.locator(SELECTORS.contactEmail)).toHaveAttribute(
      'href',
      EXPECTED_CONTACTS.emailHref,
    );
    await expect(page.locator(SELECTORS.contactPhone)).toHaveAttribute(
      'href',
      EXPECTED_CONTACTS.phoneHref,
    );
    expect(normalizeText(await page.locator(SELECTORS.contactLocation).innerText())).toContain(
      EXPECTED_CONTACTS.locationText,
    );

    // Attempt Resume download as unauthenticated visitor -> modal blocks, API returns 401
    await page.locator(SELECTORS.downloadResumeBtn).click();
    await expect(page.locator(SELECTORS.ownerAuthModal)).toBeVisible();
    await page.locator(SELECTORS.ownerModalClose).click();
    expect((await page.request.get('/api/documents/resume/download')).status()).toBe(401);
    guard.assertClean();
  });

  test.describe('T4-02 Mobile Visitor 3D & Theme Journey', () => {
    test.use({ viewport: VIEWPORTS.mobile, hasTouch: true, isMobile: true });

    test('T4-02: Mobile visitor explores WebGL 3D scene, drawer navigation, themes, and 3D cards', async ({
      page,
    }) => {
      const guard = attachErrorGuards(page);
      await page.goto('/');

      const canvasStats = await inspectWebGLCanvas(page);
      expect(canvasStats.width).toBeLessThanOrEqual(VIEWPORTS.mobile.width + 1);
      await assertNoHorizontalOverflow(page);

      await setTheme(page, 'dark');
      for (const navSel of [
        SELECTORS.navAbout,
        SELECTORS.navResume,
        SELECTORS.navCoverLetter,
        SELECTORS.navContact,
      ]) {
        const toggle = page.locator(SELECTORS.mobileMenuToggle);
        await toggle.click();
        const link = page.locator(navSel).filter({ visible: true }).first();
        await link.click();
        await assertNoHorizontalOverflow(page);
      }

      await setTheme(page, 'light');
      await assertNoHorizontalOverflow(page);
      await expect(page.locator(SELECTORS.card3d).first()).toBeVisible();
      guard.assertClean();
    });
  });

  test('T4-03: Owner authenticated PDF download, reload persistence, and logout lock lifecycle', async ({
    page,
  }) => {
    await page.setViewportSize(VIEWPORTS.desktop);
    const guard = attachErrorGuards(page);
    await page.goto('/');

    // Enter wrong PIN first -> localized error & still blocked
    await openOwnerModal(page);
    await page.locator(SELECTORS.ownerPinInput).fill('wrong123');
    await guard.allowHttpStatuses([401], async () => {
      await page.locator(SELECTORS.ownerLoginSubmit).click();
      await expect(page.locator(SELECTORS.ownerAuthError)).toBeVisible();
    });

    // Authenticate with valid credential
    await page.locator(SELECTORS.ownerPinInput).fill(getOwnerCredential());
    await page.locator(SELECTORS.ownerLoginSubmit).click();
    await expect(page.locator(SELECTORS.ownerAuthModal)).toBeHidden();

    // Download both PDFs and verify bytes in memory
    await capturePdfDownload(
      page,
      page.locator(SELECTORS.downloadResumeBtn),
      EXPECTED_FILENAMES.resume,
    );
    await capturePdfDownload(
      page,
      page.locator(SELECTORS.downloadCoverLetterBtn),
      EXPECTED_FILENAMES.coverLetter,
    );

    // Reload keeps authenticated session active
    await page.reload();
    expect(await (await page.request.get('/api/auth/status')).json()).toEqual({
      authenticated: true,
    });

    // Logout re-locks UI and endpoints
    await logoutViaUi(page);
    const apiBlocked = await page.request.get('/api/documents/resume/download');
    expect(apiBlocked.status()).toBe(401);
    expect(await apiBlocked.text()).not.toContain('%PDF-');
    guard.assertClean();
  });

  test('T4-04: Security-minded auditor penetration & scope exclusion journey', async ({
    baseURL,
    page,
  }) => {
    await page.setViewportSize(VIEWPORTS.desktop);
    const targetBase = baseURL ?? 'http://127.0.0.1:3000';
    const guard = attachErrorGuards(page);
    await page.goto('/');

    // Confirm public text is intentionally viewable on screen
    await expect(page.locator(SELECTORS.resumeSection)).toBeVisible();
    await expect(page.locator(SELECTORS.coverLetterSection)).toBeVisible();

    // Probe unauthenticated endpoints
    for (const p of [
      '/api/documents/resume/download',
      '/api/documents/cover-letter/download',
      '/api/documents/..%2F..%2Fpackage.json/download',
    ]) {
      const res = await rawHttpGet(targetBase, p);
      expect([401, 404]).toContain(res.statusCode);
      expect(res.body.toString('latin1')).not.toContain('%PDF-');
    }

    // Probe static PDF paths and excluded robotics route
    for (const p of [
      '/resume.pdf',
      '/cover-letter.pdf',
      '/private_assets/resume.pdf',
      '/server/private_assets/cover-letter.pdf',
      '/fr3-duo-control',
    ]) {
      const res = await rawHttpGet(targetBase, p);
      expect(res.statusCode).toBe(404);
      expect(res.body.toString('latin1')).not.toContain('%PDF-');
    }

    // Probe forged cookie
    const forged = await rawHttpGet(targetBase, '/api/documents/resume/download', {
      Cookie: 'owner_session=forged.signature',
    });
    expect(forged.statusCode).toBe(401);
    expect(forged.body.toString('latin1')).not.toContain('%PDF-');

    // Scan rendered text and HTML for zero Figma or robotics references
    assertNoForbiddenScopeStrings(await page.locator('body').innerText(), 'auditor body');
    assertNoForbiddenScopeStrings(
      await page.evaluate(() => document.documentElement.innerHTML),
      'auditor HTML',
    );
    guard.assertClean();
  });

  test('T4-05: Full bilingual & dual-theme visual/layout matrix journey', async ({ page }) => {
    await page.setViewportSize(VIEWPORTS.desktop);
    const guard = attachErrorGuards(page);
    await page.goto('/');

    const matrix = [
      ['en', 'light'],
      ['en', 'dark'],
      ['uz', 'dark'],
      ['uz', 'light'],
    ] as const;

    for (const [lang, theme] of matrix) {
      await setLanguage(page, lang);
      await setTheme(page, theme);
      await nextFrames(page, 2);

      await inspectWebGLCanvas(page);
      await verifyCss3DAndPointerTilt(page);
      await expect(page.locator(SELECTORS.portraitImage)).toBeVisible();
      await assertNoHorizontalOverflow(page);

      const bodyText = await page.locator('body').innerText();
      expect(bodyText).not.toMatch(I18N_ARTIFACT_REGEX);
      assertNoForbiddenScopeStrings(bodyText, `${lang}-${theme}`);
    }
    guard.assertClean();
  });

  test('T4-06: Tech recruiter Najot Talim FN3 & 3D craft evaluation', async ({ page }) => {
    await page.setViewportSize(VIEWPORTS.desktop);
    const guard = attachErrorGuards(page);
    await page.goto('/');
    await setLanguage(page, 'en');

    const aboutText = normalizeText(await page.locator(SELECTORS.aboutSection).innerText());
    expect(aboutText).toMatch(MATCHERS.najotTalim);
    expect(aboutText).toContain('FN3');
    expect(aboutText).toMatch(MATCHERS.dateNajot);
    expect(aboutText).toMatch(/2\s*(?:completed\s*)?(?:web\s*site|web)\s*designs?/i);

    const resumeText = normalizeText(await page.locator(SELECTORS.resumeSection).innerText());
    expect(resumeText).toMatch(MATCHERS.fullstack);
    expect(resumeText).toContain('2026.06.03');

    await verifyCss3DAndPointerTilt(page);

    const coverText = normalizeText(await page.locator(SELECTORS.coverLetterSection).innerText());
    expect(coverText).toMatch(/digital|Fullstack/i);

    await expect(page.locator(SELECTORS.contactGithub)).toHaveAttribute(
      'href',
      EXPECTED_CONTACTS.githubHref,
    );
    expect(await page.locator(SELECTORS.contactGithub).innerText()).toContain(
      EXPECTED_CONTACTS.githubHandle,
    );
    await expect(page.locator(SELECTORS.contactEmail)).toHaveAttribute(
      'href',
      EXPECTED_CONTACTS.emailHref,
    );
    await expect(page.locator(SELECTORS.contactTelegram)).toHaveAttribute(
      'href',
      EXPECTED_CONTACTS.telegramHref,
    );
    guard.assertClean();
  });

  test.describe('T4-07 Mobile Owner Quick-Download & Re-Lock', () => {
    test.use({ viewport: VIEWPORTS.mobile, hasTouch: true, isMobile: true });

    test('T4-07: Mobile owner authenticates via drawer/modal, downloads both PDFs, and re-locks', async ({
      page,
    }) => {
      const guard = attachErrorGuards(page);
      await page.goto('/');

      await loginViaModal(page, getOwnerCredential());
      await capturePdfDownload(
        page,
        page.locator(SELECTORS.downloadCoverLetterBtn),
        EXPECTED_FILENAMES.coverLetter,
      );
      await capturePdfDownload(
        page,
        page.locator(SELECTORS.downloadResumeBtn),
        EXPECTED_FILENAMES.resume,
      );

      await logoutViaUi(page);
      await page.locator(SELECTORS.downloadResumeBtn).click();
      await expect(page.locator(SELECTORS.ownerAuthModal)).toBeVisible();
      guard.assertClean();
    });
  });

  test('T4-08: Returning visitor preference persistence across cleared/expired session cookie', async ({
    context,
    page,
  }) => {
    await page.setViewportSize(VIEWPORTS.desktop);
    const guard = attachErrorGuards(page);
    await page.goto('/');

    await setLanguage(page, 'uz');
    await setTheme(page, 'dark');
    await loginViaModal(page, getOwnerCredential());

    // Simulate expired/cleared HttpOnly cookie while preserving localStorage
    await context.clearCookies();
    await page.reload();

    await expect(page.locator('html')).toHaveAttribute('lang', 'uz');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    expect(await (await page.request.get('/api/auth/status')).json()).toEqual({
      authenticated: false,
    });

    await page.locator(SELECTORS.downloadResumeBtn).click();
    await expect(page.locator(SELECTORS.ownerAuthModal)).toBeVisible();
    guard.assertClean();
  });

  test('T4-09: Transient backend 500 failure recovery during owner login', async ({ page }) => {
    await page.setViewportSize(VIEWPORTS.desktop);
    const guard = attachErrorGuards(page);
    await page.goto('/');

    await page.route('**/api/auth/login', async (route) => {
      await route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Temporary server error' }),
      });
    });

    await openOwnerModal(page);
    await page.locator(SELECTORS.ownerPinInput).fill(getOwnerCredential());
    await guard.allowHttpStatuses([500], async () => {
      await page.locator(SELECTORS.ownerLoginSubmit).click();
      await expect(page.locator(SELECTORS.ownerAuthError)).toBeVisible();
    });
    expect(guard.pageErrors).toEqual([]);

    // Remove transient fault and recover cleanly
    await page.unroute('**/api/auth/login');
    await page.locator(SELECTORS.ownerLoginSubmit).click();
    await expect(page.locator(SELECTORS.ownerAuthModal)).toBeHidden();

    await capturePdfDownload(
      page,
      page.locator(SELECTORS.downloadResumeBtn),
      EXPECTED_FILENAMES.resume,
    );
    guard.assertClean();
  });

  test('T4-10: Deep-link hash navigation, SPA fallback /about, and excluded /fr3-duo-control 404', async ({
    page,
  }) => {
    await page.setViewportSize(VIEWPORTS.desktop);
    const guard = attachErrorGuards(page);

    await page.goto('/#cover-letter');
    await expect
      .poll(async () => {
        return page.locator(SELECTORS.coverLetterSection).evaluate((el) => {
          const rect = el.getBoundingClientRect();
          return rect.top < window.innerHeight && rect.bottom > 0;
        });
      })
      .toBe(true);

    await page.goto('/#contact');
    await expect
      .poll(async () => {
        return page.locator(SELECTORS.contactSection).evaluate((el) => {
          const rect = el.getBoundingClientRect();
          return rect.top < window.innerHeight && rect.bottom > 0;
        });
      })
      .toBe(true);

    const aboutRes = await page.goto('/about');
    expect(aboutRes?.status()).toBe(200);
    await inspectWebGLCanvas(page);
    await expect(page.locator(SELECTORS.langToggle).first()).toBeVisible();

    let roboticsStatus: number | undefined;
    await guard.allowHttpStatuses([404], async () => {
      const res = await page.goto('/fr3-duo-control');
      roboticsStatus = res?.status();
    });
    expect(roboticsStatus).toBe(404);
    guard.assertClean();
  });
});
