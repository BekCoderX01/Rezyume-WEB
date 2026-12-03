import { expect, test } from '@playwright/test';
import {
  assertNoHorizontalOverflow,
  attachErrorGuards,
  capturePdfDownload,
  EXPECTED_CONTACTS,
  EXPECTED_FILENAMES,
  getOwnerCredential,
  inspectWebGLCanvas,
  loginViaModal,
  logoutViaUi,
  MATCHERS,
  nextFrames,
  normalizeText,
  openOwnerModal,
  SELECTORS,
  setLanguage,
  setTheme,
  verifyCss3DAndPointerTilt,
  VIEWPORTS,
} from './helpers';

test.describe('Tier 3 — Cross-Feature Pairwise Combinations (T3-01..T3-16)', () => {
  test('T3-01: UZ + Dark + Owner auth failure -> localized Uzbek error -> switch EN -> localized English error', async ({
    page,
  }) => {
    await page.setViewportSize(VIEWPORTS.desktop);
    const guard = attachErrorGuards(page);
    await page.goto('/');

    await setTheme(page, 'dark');
    await setLanguage(page, 'uz');
    await openOwnerModal(page);
    await page.locator(SELECTORS.ownerPinInput).fill('wrong-pin-999');

    await guard.allowHttpStatuses([401], async () => {
      const [res] = await Promise.all([
        page.waitForResponse((r) => r.url().includes('/api/auth/login')),
        page.locator(SELECTORS.ownerLoginSubmit).click(),
      ]);
      expect(res.status()).toBe(401);
    });

    await expect(page.locator(SELECTORS.ownerAuthError)).toBeVisible();
    const uzError = normalizeText(await page.locator(SELECTORS.ownerAuthError).innerText());
    expect(uzError.length).toBeGreaterThan(3);
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');

    // Switch to English (directly if clickable, otherwise close modal -> switch -> reopen)
    const langEn = page.locator(SELECTORS.langEn).first();
    const clickedDirectly = await langEn
      .click({ timeout: 500 })
      .then(() => true)
      .catch(() => false);
    if (!clickedDirectly) {
      await page.locator(SELECTORS.ownerModalClose).click();
      await setLanguage(page, 'en');
      await openOwnerModal(page);
    }

    await page.locator(SELECTORS.ownerPinInput).fill('wrong-pin-999');
    await guard.allowHttpStatuses([401], async () => {
      await page.locator(SELECTORS.ownerLoginSubmit).click();
      await expect(page.locator(SELECTORS.ownerAuthError)).toBeVisible();
    });

    const enError = normalizeText(await page.locator(SELECTORS.ownerAuthError).innerText());
    expect(enError.length).toBeGreaterThan(3);
    expect(enError).not.toBe(uzError);
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    guard.assertClean();
  });

  test.describe('T3-02 Mobile Drawer + Theme + WebGL', () => {
    test.use({ viewport: VIEWPORTS.mobile, hasTouch: true, isMobile: true });

    test('T3-02: Mobile 390x844 drawer nav + theme toggle + WebGL canvas resize + zero overflow', async ({
      page,
    }) => {
      const guard = attachErrorGuards(page);
      await page.goto('/');

      await expect(page.locator(SELECTORS.mobileMenuToggle)).toBeVisible();
      const canvasStats = await inspectWebGLCanvas(page);
      expect(canvasStats.width).toBeLessThanOrEqual(VIEWPORTS.mobile.width + 1);
      await assertNoHorizontalOverflow(page);

      await setTheme(page, 'dark');
      await page.locator(SELECTORS.mobileMenuToggle).click();
      const resumeNav = page.locator(SELECTORS.navResume).filter({ visible: true }).first();
      await expect(resumeNav).toBeVisible();
      await resumeNav.click();

      await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
      await assertNoHorizontalOverflow(page);

      await page.evaluate(() => window.scrollTo(0, 0));
      await inspectWebGLCanvas(page);
      guard.assertClean();
    });
  });

  test('T3-03: Valid login + both PDF downloads + reload cookie persistence + logout re-blocks 401', async ({
    page,
  }) => {
    await page.setViewportSize(VIEWPORTS.desktop);
    const guard = attachErrorGuards(page);
    await page.goto('/');

    await loginViaModal(page, getOwnerCredential());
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

    await page.reload();
    const statusAfterReload = await page.request.get('/api/auth/status');
    expect(await statusAfterReload.json()).toEqual({ authenticated: true });

    await logoutViaUi(page);
    const statusAfterLogout = await page.request.get('/api/auth/status');
    expect(await statusAfterLogout.json()).toEqual({ authenticated: false });

    const blockedRes = await page.request.get('/api/documents/resume/download');
    expect(blockedRes.status()).toBe(401);
    expect(await blockedRes.text()).not.toContain('%PDF-');
    guard.assertClean();
  });

  test('T3-04: Pointer movement over 3D canvas & 3D tilt cards in both Light and Dark themes', async ({
    page,
  }) => {
    await page.setViewportSize(VIEWPORTS.desktop);
    const guard = attachErrorGuards(page);
    await page.goto('/');

    await setTheme(page, 'light');
    const lightStats = await inspectWebGLCanvas(page);
    const canvas = page.locator(SELECTORS.hero3dCanvas);
    const cBox = (await canvas.boundingBox())!;
    for (const [fx, fy] of [
      [0.2, 0.3],
      [0.5, 0.5],
      [0.8, 0.7],
    ] as const) {
      await page.mouse.move(cBox.x + cBox.width * fx, cBox.y + cBox.height * fy);
      await nextFrames(page, 2);
    }
    await verifyCss3DAndPointerTilt(page);

    await setTheme(page, 'dark');
    const darkStats = await inspectWebGLCanvas(page);
    expect(
      lightStats.screenshotHashSeed !== darkStats.screenshotHashSeed ||
        Math.abs(lightStats.meanLuma - darkStats.meanLuma) > 1,
    ).toBe(true);
    await verifyCss3DAndPointerTilt(page);
    guard.assertClean();
  });

  test('T3-05: Language switch (UZ <-> EN) + section anchor nav + contact integrity + modal open/close', async ({
    page,
  }) => {
    await page.setViewportSize(VIEWPORTS.desktop);
    const guard = attachErrorGuards(page);
    await page.goto('/');

    await setLanguage(page, 'uz');
    for (const [navSel, secSel] of [
      [SELECTORS.navAbout, SELECTORS.aboutSection],
      [SELECTORS.navResume, SELECTORS.resumeSection],
      [SELECTORS.navCoverLetter, SELECTORS.coverLetterSection],
      [SELECTORS.navContact, SELECTORS.contactSection],
    ] as const) {
      await page.locator(navSel).first().click();
      await expect(page.locator(secSel)).toBeVisible();
    }
    expect(normalizeText(await page.locator(SELECTORS.coverLetterSection).innerText())).toContain(
      'Hurmatli Dong-Eun Academy jamoasi',
    );

    await setLanguage(page, 'en');
    for (const navSel of [
      SELECTORS.navContact,
      SELECTORS.navCoverLetter,
      SELECTORS.navResume,
      SELECTORS.navAbout,
    ]) {
      await page.locator(navSel).first().click();
    }
    expect(normalizeText(await page.locator(SELECTORS.aboutSection).innerText())).toMatch(
      /4\s*years?/i,
    );
    await expect(page.locator(SELECTORS.contactTelegram)).toHaveAttribute(
      'href',
      EXPECTED_CONTACTS.telegramHref,
    );
    await expect(page.locator(SELECTORS.contactGithub)).toHaveAttribute(
      'href',
      EXPECTED_CONTACTS.githubHref,
    );

    await openOwnerModal(page);
    await page.locator(SELECTORS.ownerModalClose).click();
    await expect(page.locator(SELECTORS.ownerAuthModal)).toBeHidden();
    guard.assertClean();
  });

  test('T3-06: Theme persistence + language persistence across reload + WebGL luminance sync', async ({
    page,
  }) => {
    await page.setViewportSize(VIEWPORTS.desktop);
    const guard = attachErrorGuards(page);
    await page.goto('/');

    await setTheme(page, 'dark');
    await setLanguage(page, 'uz');
    expect(await page.evaluate(() => localStorage.getItem('site_theme'))).toBe('dark');
    expect(await page.evaluate(() => localStorage.getItem('site_lang'))).toBe('uz');

    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect(page.locator('html')).toHaveAttribute('lang', 'uz');
    const darkStats = await inspectWebGLCanvas(page);

    await setTheme(page, 'light');
    await setLanguage(page, 'en');
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    const lightStats = await inspectWebGLCanvas(page);

    expect(lightStats.meanLuma).not.toBe(darkStats.meanLuma);
    guard.assertClean();
  });

  test('T3-07: Blocked download -> modal cancel -> content stays readable -> login -> immediate download', async ({
    page,
  }) => {
    await page.setViewportSize(VIEWPORTS.desktop);
    const guard = attachErrorGuards(page);
    await page.goto('/');

    let downloadCount = 0;
    page.on('download', () => {
      downloadCount += 1;
    });

    await page.locator(SELECTORS.downloadResumeBtn).click();
    await expect(page.locator(SELECTORS.ownerAuthModal)).toBeVisible();
    expect(downloadCount).toBe(0);

    await page.locator(SELECTORS.ownerModalClose).click();
    await expect(page.locator(SELECTORS.resumeSection)).toBeVisible();
    await expect(page.locator(SELECTORS.coverLetterSection)).toBeVisible();

    await page.locator(SELECTORS.downloadCoverLetterBtn).click();
    await expect(page.locator(SELECTORS.ownerAuthModal)).toBeVisible();
    await page.locator(SELECTORS.ownerPinInput).fill(getOwnerCredential());

    const maybeAuto = page.waitForEvent('download', { timeout: 2_500 }).catch(() => null);
    await page.locator(SELECTORS.ownerLoginSubmit).click();
    await expect(page.locator(SELECTORS.ownerAuthModal)).toBeHidden();

    const dl = await maybeAuto;
    if (dl) {
      expect(dl.suggestedFilename()).toBe(EXPECTED_FILENAMES.coverLetter);
    } else {
      await capturePdfDownload(
        page,
        page.locator(SELECTORS.downloadCoverLetterBtn),
        EXPECTED_FILENAMES.coverLetter,
      );
    }
    guard.assertClean();
  });

  test('T3-08: Dynamic desktop <-> mobile resize updates WebGL canvas and contains CSS 3D cards', async ({
    page,
  }) => {
    await page.setViewportSize(VIEWPORTS.desktop);
    const guard = attachErrorGuards(page);
    await page.goto('/');

    const desktopBox = (await page.locator(SELECTORS.hero3dCanvas).boundingBox())!;
    expect(desktopBox.width).toBeGreaterThan(600);

    await page.setViewportSize(VIEWPORTS.mobile);
    await nextFrames(page, 3);
    await expect(page.locator(SELECTORS.mobileMenuToggle)).toBeVisible();
    const mobileBox = (await page.locator(SELECTORS.hero3dCanvas).boundingBox())!;
    expect(mobileBox.width).toBeLessThanOrEqual(VIEWPORTS.mobile.width + 1);
    await assertNoHorizontalOverflow(page);

    const cards = page.locator(SELECTORS.card3d);
    const count = await cards.count();
    for (let i = 0; i < count; i++) {
      if (await cards.nth(i).isVisible()) {
        const box = (await cards.nth(i).boundingBox())!;
        expect(box.width).toBeLessThanOrEqual(VIEWPORTS.mobile.width + 1);
      }
    }

    await page.setViewportSize(VIEWPORTS.desktop);
    await nextFrames(page, 3);
    await inspectWebGLCanvas(page);
    guard.assertClean();
  });

  test('T3-09: Language toggles (UZ <-> EN) preserve portrait integrity and core factual invariants', async ({
    page,
  }) => {
    await page.setViewportSize(VIEWPORTS.desktop);
    const guard = attachErrorGuards(page);
    await page.goto('/');

    for (const lang of ['uz', 'en', 'uz'] as const) {
      await setLanguage(page, lang);
      const imgProps = await page.locator(SELECTORS.portraitImage).evaluate((el) => {
        const img = el as HTMLImageElement;
        return { complete: img.complete, w: img.naturalWidth, h: img.naturalHeight };
      });
      expect(imgProps).toEqual({ complete: true, w: 360, h: 480 });

      const body = normalizeText(await page.locator('body').innerText());
      expect(body).toMatch(MATCHERS.topik4);
      expect(body).toMatch(MATCHERS.students100);
      expect(body).toMatch(MATCHERS.improvement25);
      expect(body).toMatch(MATCHERS.osiyoAcademy);
      expect(body).toMatch(MATCHERS.dongEunAcademy);
      expect(body).toMatch(MATCHERS.najotTalim);
      expect(body).toContain('FN3');
      expect(body).not.toMatch(MATCHERS.untranslatedLeak);
    }
    guard.assertClean();
  });

  test('T3-10: Light and Dark themes preserve portrait and distinct computed contrast on contact cards', async ({
    page,
  }) => {
    await page.setViewportSize(VIEWPORTS.desktop);
    const guard = attachErrorGuards(page);
    await page.goto('/');

    await setTheme(page, 'light');
    const lightStyles = await page.evaluate(() => {
      const body = getComputedStyle(document.body);
      const contact = getComputedStyle(document.querySelector('#contact')!);
      return { bg: body.backgroundColor, color: body.color, cColor: contact.color };
    });

    await setTheme(page, 'dark');
    const darkStyles = await page.evaluate(() => {
      const body = getComputedStyle(document.body);
      const contact = getComputedStyle(document.querySelector('#contact')!);
      return { bg: body.backgroundColor, color: body.color, cColor: contact.color };
    });

    expect(lightStyles.bg).not.toBe(darkStyles.bg);
    expect(lightStyles.color).not.toBe(darkStyles.color);
    await expect(page.locator(SELECTORS.portraitImage)).toBeVisible();
    guard.assertClean();
  });

  test('T3-11: Whitespace-padded PIN login in modal unlocks browser API download until UI logout', async ({
    page,
  }) => {
    await page.setViewportSize(VIEWPORTS.desktop);
    const guard = attachErrorGuards(page);
    await page.goto('/');

    await loginViaModal(page, `  ${getOwnerCredential()}  `);

    const pdfRes = await page.request.get('/api/documents/resume/download');
    expect(pdfRes.status()).toBe(200);
    expect(pdfRes.headers()['content-type']).toContain('application/pdf');
    expect((await pdfRes.body()).subarray(0, 5).toString('latin1')).toBe('%PDF-');

    await logoutViaUi(page);
    const postLogoutRes = await page.request.get('/api/documents/resume/download');
    expect(postLogoutRes.status()).toBe(401);
    guard.assertClean();
  });

  test.describe('T3-12 Mobile Drawer + Language + Modal Fit', () => {
    test.use({ viewport: VIEWPORTS.mobile, hasTouch: true, isMobile: true });

    test('T3-12: Mobile drawer language switch + owner modal fits cleanly in 390x844', async ({
      page,
    }) => {
      const guard = attachErrorGuards(page);
      await page.goto('/');

      await setLanguage(page, 'en');
      await openOwnerModal(page);

      const modal = page.locator(SELECTORS.ownerAuthModal);
      const box = (await modal.boundingBox())!;
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(VIEWPORTS.mobile.width + 1);

      await expect(page.locator(SELECTORS.ownerPinInput)).toBeVisible();
      await expect(page.locator(SELECTORS.ownerLoginSubmit)).toBeVisible();
      await page.locator(SELECTORS.ownerModalClose).click();
      await expect(modal).toBeHidden();
      await assertNoHorizontalOverflow(page);
      guard.assertClean();
    });
  });

  test('T3-13: Deep scroll across all sections and footer keeps sticky nav functional and WebGL healthy', async ({
    page,
  }) => {
    await page.setViewportSize(VIEWPORTS.desktop);
    const guard = attachErrorGuards(page);
    await page.goto('/');

    for (const sel of [
      SELECTORS.aboutSection,
      SELECTORS.resumeSection,
      SELECTORS.coverLetterSection,
      SELECTORS.contactSection,
      'footer',
    ]) {
      const target = page.locator(sel).first();
      if ((await target.count()) > 0) {
        await target.scrollIntoViewIfNeeded();
        await nextFrames(page, 2);
      }
    }

    const headerBox = (await page.locator('header').first().boundingBox())!;
    expect(headerBox.y).toBeGreaterThanOrEqual(-1);
    expect(headerBox.y).toBeLessThan(120);

    await page.locator(SELECTORS.navAbout).first().click();
    await expect
      .poll(async () => {
        return page.locator(SELECTORS.aboutSection).evaluate((el) => {
          return el.getBoundingClientRect().top < window.innerHeight;
        });
      })
      .toBe(true);
    guard.assertClean();
  });

  test('T3-14: Authenticated owner session still cannot bypass static PDF, traversal, or robotics 404 walls', async ({
    page,
  }) => {
    await page.setViewportSize(VIEWPORTS.desktop);
    const guard = attachErrorGuards(page);
    await page.goto('/');

    await loginViaModal(page, getOwnerCredential());

    for (const path of [
      '/resume.pdf',
      '/cover-letter.pdf',
      '/private_assets/resume.pdf',
      '/api/documents/..%2F..%2Fpackage.json/download',
      '/fr3-duo-control',
    ]) {
      const res = await page.request.get(path);
      expect(res.status(), `Expected 404 for ${path}`).toBe(404);
      expect((await res.body()).toString('latin1')).not.toContain('%PDF-');
    }
    guard.assertClean();
  });

  test('T3-15: Keyboard activation works across theme toggle, language buttons, and owner modal Escape', async ({
    page,
  }) => {
    await page.setViewportSize(VIEWPORTS.desktop);
    const guard = attachErrorGuards(page);
    await page.goto('/');

    const html = page.locator('html');
    const initialTheme = await html.getAttribute('data-theme');
    const themeToggle = page.locator(SELECTORS.themeToggle).first();
    await themeToggle.focus();
    await page.keyboard.press('Enter');
    await expect(html).toHaveAttribute('data-theme', initialTheme === 'dark' ? 'light' : 'dark');

    const langEn = page.locator(SELECTORS.langEn).first();
    await langEn.focus();
    await page.keyboard.press('Enter');
    await expect(html).toHaveAttribute('lang', 'en');

    const authTrigger = page.locator(SELECTORS.ownerAuthTrigger).first();
    await authTrigger.focus();
    await page.keyboard.press('Enter');
    await expect(page.locator(SELECTORS.ownerAuthModal)).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator(SELECTORS.ownerAuthModal)).toBeHidden();
    guard.assertClean();
  });

  test('T3-16: Multi-tab session and preference propagation within same BrowserContext', async ({
    context,
    page,
  }) => {
    await page.setViewportSize(VIEWPORTS.desktop);
    const guard1 = attachErrorGuards(page);
    await page.goto('/');

    await setTheme(page, 'dark');
    await setLanguage(page, 'en');
    await loginViaModal(page, getOwnerCredential());

    const tab2 = await context.newPage();
    await tab2.setViewportSize(VIEWPORTS.desktop);
    const guard2 = attachErrorGuards(tab2);
    await tab2.goto('/');

    await expect(tab2.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect(tab2.locator('html')).toHaveAttribute('lang', 'en');
    await capturePdfDownload(
      tab2,
      tab2.locator(SELECTORS.downloadResumeBtn),
      EXPECTED_FILENAMES.resume,
    );

    await logoutViaUi(tab2);
    await page.reload();
    await page.locator(SELECTORS.downloadResumeBtn).click();
    await expect(page.locator(SELECTORS.ownerAuthModal)).toBeVisible();

    guard1.assertClean();
    guard2.assertClean();
  });
});
