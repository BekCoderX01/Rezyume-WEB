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

test.describe('Tier 1 — Core Feature Coverage (F01–F15)', () => {
  test.describe('F01: Navigation & Layout', () => {
    test.describe('Desktop', () => {
      test.use({ viewport: VIEWPORTS.desktop });

      test('T1-F01-01: Nav anchor presence and header controls on desktop', async ({ page }) => {
        const guard = attachErrorGuards(page);
        await page.goto('/');

        const header = page.locator('header, nav').first();
        await expect(header).toBeVisible();

        for (const selector of [
          SELECTORS.navAbout,
          SELECTORS.navResume,
          SELECTORS.navCoverLetter,
          SELECTORS.navContact,
        ]) {
          await expect(page.locator(selector).first()).toBeVisible();
        }

        await expect(page.locator(SELECTORS.langToggle).first()).toBeVisible();
        await expect(page.locator(SELECTORS.themeToggle).first()).toBeVisible();
        await expect(page.locator(SELECTORS.ownerAuthTrigger).first()).toBeVisible();
        guard.assertClean();
      });

      test('T1-F01-02: Matching section landmarks exist and have non-zero bounding boxes', async ({
        page,
      }) => {
        const guard = attachErrorGuards(page);
        await page.goto('/');

        for (const selector of [
          SELECTORS.aboutSection,
          SELECTORS.resumeSection,
          SELECTORS.coverLetterSection,
          SELECTORS.contactSection,
        ]) {
          const section = page.locator(selector);
          await expect(section).toBeVisible();
          const box = await section.boundingBox();
          expect(box).not.toBeNull();
          expect(box!.width).toBeGreaterThan(200);
          expect(box!.height).toBeGreaterThan(40);
        }
        guard.assertClean();
      });

      test('T1-F01-03: Clicking each nav anchor scrolls target section into viewport', async ({
        page,
      }) => {
        const guard = attachErrorGuards(page);
        await page.goto('/');

        const pairs = [
          [SELECTORS.navAbout, SELECTORS.aboutSection],
          [SELECTORS.navResume, SELECTORS.resumeSection],
          [SELECTORS.navCoverLetter, SELECTORS.coverLetterSection],
          [SELECTORS.navContact, SELECTORS.contactSection],
        ] as const;

        for (const [navSelector, sectionSelector] of pairs) {
          await page.locator(navSelector).first().click();
          await expect
            .poll(async () => {
              return page.locator(sectionSelector).evaluate((el) => {
                const rect = el.getBoundingClientRect();
                return rect.top >= -20 && rect.top <= window.innerHeight * 0.75;
              });
            })
            .toBe(true);
        }
        guard.assertClean();
      });

      test('T1-F01-04: Sticky or fixed header stays visible at top while scrolled', async ({
        page,
      }) => {
        const guard = attachErrorGuards(page);
        await page.goto('/');

        await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
        await nextFrames(page, 3);

        const headerState = await page.locator('header').first().evaluate((el) => {
          const cs = getComputedStyle(el);
          const rect = el.getBoundingClientRect();
          return { position: cs.position, top: rect.top, bottom: rect.bottom };
        });

        expect(['sticky', 'fixed']).toContain(headerState.position);
        expect(headerState.top).toBeGreaterThanOrEqual(-1);
        expect(headerState.bottom).toBeLessThanOrEqual(200);
        guard.assertClean();
      });
    });

    test.describe('Mobile', () => {
      test.use({ viewport: VIEWPORTS.mobile, hasTouch: true, isMobile: true });

      test('T1-F01-05: Mobile drawer toggle reveals navigation links', async ({ page }) => {
        const guard = attachErrorGuards(page);
        await page.goto('/');

        const toggle = page.locator(SELECTORS.mobileMenuToggle);
        await expect(toggle).toBeVisible();
        await toggle.click();

        for (const selector of [
          SELECTORS.navAbout,
          SELECTORS.navResume,
          SELECTORS.navCoverLetter,
          SELECTORS.navContact,
        ]) {
          await expect(page.locator(selector).filter({ visible: true }).first()).toBeVisible();
        }
        guard.assertClean();
      });

      test('T1-F01-06: Selecting a link in mobile drawer scrolls to section and closes drawer', async ({
        page,
      }) => {
        const guard = attachErrorGuards(page);
        await page.goto('/');

        const toggle = page.locator(SELECTORS.mobileMenuToggle);
        await toggle.click();

        const resumeLink = page.locator(SELECTORS.navResume).filter({ visible: true }).first();
        await expect(resumeLink).toBeVisible();
        await resumeLink.click();

        await expect
          .poll(async () => {
            return page.locator(SELECTORS.resumeSection).evaluate((el) => {
              return el.getBoundingClientRect().top < window.innerHeight;
            });
          })
          .toBe(true);

        const expanded = await toggle.getAttribute('aria-expanded');
        if (expanded !== null) {
          expect(expanded).toBe('false');
        }
        guard.assertClean();
      });
    });
  });

  test.describe('F02: Interactive Three.js WebGL 3D Scene', () => {
    test('T1-F02-01: Desktop hero 3D canvas renders with non-zero dimensions', async ({ page }) => {
      await page.setViewportSize(VIEWPORTS.desktop);
      const guard = attachErrorGuards(page);
      await page.goto('/');

      const canvas = page.locator(SELECTORS.hero3dCanvas);
      await expect(canvas).toBeVisible();
      const box = await canvas.boundingBox();
      expect(box).not.toBeNull();
      expect(box!.width).toBeGreaterThanOrEqual(300);
      expect(box!.height).toBeGreaterThanOrEqual(200);
      guard.assertClean();
    });

    test.describe('Mobile WebGL', () => {
      test.use({ viewport: VIEWPORTS.mobile, hasTouch: true, isMobile: true });

      test('T1-F02-02: Mobile hero 3D canvas fits within mobile viewport with non-zero bounds', async ({
        page,
      }) => {
        const guard = attachErrorGuards(page);
        await page.goto('/');

        const canvas = page.locator(SELECTORS.hero3dCanvas);
        await expect(canvas).toBeVisible();
        const box = await canvas.boundingBox();
        expect(box).not.toBeNull();
        expect(box!.width).toBeGreaterThanOrEqual(250);
        expect(box!.height).toBeGreaterThanOrEqual(150);
        expect(box!.width).toBeLessThanOrEqual(VIEWPORTS.mobile.width + 1);
        guard.assertClean();
      });
    });

    test('T1-F02-03: WebGL canvas produces non-blank multi-tone rendered frame', async ({ page }) => {
      await page.setViewportSize(VIEWPORTS.desktop);
      const guard = attachErrorGuards(page);
      await page.goto('/');

      const stats = await inspectWebGLCanvas(page);
      expect(stats.width).toBeGreaterThan(0);
      expect(stats.height).toBeGreaterThan(0);
      expect(stats.distinctBuckets).toBeGreaterThanOrEqual(2);
      guard.assertClean();
    });

    test('T1-F02-04: Pointer movement over hero 3D canvas triggers zero errors', async ({
      page,
    }) => {
      await page.setViewportSize(VIEWPORTS.desktop);
      const guard = attachErrorGuards(page);
      await page.goto('/');

      const canvas = page.locator(SELECTORS.hero3dCanvas);
      await expect(canvas).toBeVisible();
      const box = (await canvas.boundingBox())!;

      const coords = [
        [0.5, 0.5],
        [0.2, 0.2],
        [0.8, 0.2],
        [0.8, 0.8],
        [0.2, 0.8],
      ] as const;

      for (const [fx, fy] of coords) {
        await page.mouse.move(box.x + box.width * fx, box.y + box.height * fy);
        await nextFrames(page, 2);
      }
      await expect(canvas).toBeVisible();
      guard.assertClean();
    });

    test('T1-F02-05: Scroll reactivity preserves hero 3D canvas without errors', async ({ page }) => {
      await page.setViewportSize(VIEWPORTS.desktop);
      const guard = attachErrorGuards(page);
      await page.goto('/');

      await page.evaluate(() => window.scrollTo(0, 800));
      await nextFrames(page, 3);
      await page.evaluate(() => window.scrollTo(0, 0));
      await nextFrames(page, 3);

      const box = await page.locator(SELECTORS.hero3dCanvas).boundingBox();
      expect(box).not.toBeNull();
      expect(box!.width).toBeGreaterThan(0);
      expect(box!.height).toBeGreaterThan(0);
      guard.assertClean();
    });

    test('T1-F02-06: Theme adaptation stability (light -> dark -> light) on 3D canvas', async ({
      page,
    }) => {
      await page.setViewportSize(VIEWPORTS.desktop);
      const guard = attachErrorGuards(page);
      await page.goto('/');

      await setTheme(page, 'light');
      await nextFrames(page, 2);
      await setTheme(page, 'dark');
      await nextFrames(page, 2);
      await setTheme(page, 'light');
      await nextFrames(page, 2);

      await inspectWebGLCanvas(page);
      guard.assertClean();
    });
  });

  test.describe('F03: CSS 3D Perspective & Tilt Motion', () => {
    test('T1-F03-01: Multiple CSS 3D cards exist across page sections', async ({ page }) => {
      await page.setViewportSize(VIEWPORTS.desktop);
      const guard = attachErrorGuards(page);
      await page.goto('/');

      const count = await page.locator(SELECTORS.card3d).count();
      expect(count).toBeGreaterThanOrEqual(3);
      guard.assertClean();
    });

    test('T1-F03-02: 3D cards expose computed perspective and/or preserve-3d styles', async ({
      page,
    }) => {
      await page.setViewportSize(VIEWPORTS.desktop);
      const guard = attachErrorGuards(page);
      await page.goto('/');

      const cards = page.locator(SELECTORS.card3d);
      const limit = Math.min(3, await cards.count());
      expect(limit).toBeGreaterThanOrEqual(1);

      for (let i = 0; i < limit; i++) {
        const card = cards.nth(i);
        await card.scrollIntoViewIfNeeded();
        const styleInfo = await card.evaluate((el) => {
          const cs = getComputedStyle(el);
          const parentCs = el.parentElement ? getComputedStyle(el.parentElement) : null;
          const childCs = el.firstElementChild ? getComputedStyle(el.firstElementChild) : null;
          return {
            transformStyle: cs.transformStyle,
            perspective: cs.perspective,
            parentPerspective: parentCs?.perspective ?? 'none',
            parentPreserve3d: parentCs?.transformStyle ?? 'flat',
            childPreserve3d: childCs?.transformStyle ?? 'flat',
          };
        });
        const hasPreserve =
          styleInfo.transformStyle === 'preserve-3d' ||
          styleInfo.parentPreserve3d === 'preserve-3d' ||
          styleInfo.childPreserve3d === 'preserve-3d';
        const hasPerspective =
          styleInfo.perspective !== 'none' || styleInfo.parentPerspective !== 'none';
        expect(hasPreserve || hasPerspective).toBe(true);
      }
      guard.assertClean();
    });

    test('T1-F03-03: Pointer tilt updates 3D transform on hover', async ({ page }) => {
      await page.setViewportSize(VIEWPORTS.desktop);
      const guard = attachErrorGuards(page);
      await page.goto('/');

      await verifyCss3DAndPointerTilt(page);
      guard.assertClean();
    });

    test('T1-F03-04: Pointer leave resets 3D card tilt toward resting state', async ({ page }) => {
      await page.setViewportSize(VIEWPORTS.desktop);
      const guard = attachErrorGuards(page);
      await page.goto('/');

      const card = page.locator(SELECTORS.card3d).first();
      await card.scrollIntoViewIfNeeded();
      const box = (await card.boundingBox())!;

      await page.mouse.move(box.x + box.width * 0.12, box.y + box.height * 0.12);
      await nextFrames(page, 3);
      const tiltedTransform = await card.evaluate((el) => getComputedStyle(el).transform);

      await page.mouse.move(0, 0);
      await expect
        .poll(async () => {
          const current = await card.evaluate((el) => getComputedStyle(el).transform);
          return current !== tiltedTransform || current === 'none';
        })
        .toBe(true);
      guard.assertClean();
    });

    test('T1-F03-05: Hovering 3D cards across all sections produces zero errors', async ({
      page,
    }) => {
      await page.setViewportSize(VIEWPORTS.desktop);
      const guard = attachErrorGuards(page);
      await page.goto('/');

      for (const sectionSel of [
        SELECTORS.aboutSection,
        SELECTORS.resumeSection,
        SELECTORS.coverLetterSection,
        SELECTORS.contactSection,
      ]) {
        const card = page.locator(`${sectionSel} ${SELECTORS.card3d}`).first();
        if ((await card.count()) > 0) {
          await card.scrollIntoViewIfNeeded();
          const box = await card.boundingBox();
          if (box) {
            await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
            await nextFrames(page, 2);
          }
        }
      }
      guard.assertClean();
    });
  });

  test.describe('F04: Light / Dark Theme Toggle', () => {
    test('T1-F04-01: Initial data-theme attribute and theme toggle control exist', async ({
      page,
    }) => {
      const guard = attachErrorGuards(page);
      await page.goto('/');

      await expect(page.locator(SELECTORS.themeToggle).first()).toBeVisible();
      const theme = await page.locator('html').getAttribute('data-theme');
      expect(['light', 'dark']).toContain(theme);
      guard.assertClean();
    });

    test('T1-F04-02: Clicking theme toggle flips light <-> dark and back', async ({ page }) => {
      const guard = attachErrorGuards(page);
      await page.goto('/');

      const html = page.locator('html');
      const initial = (await html.getAttribute('data-theme')) as 'light' | 'dark';
      const opposite = initial === 'dark' ? 'light' : 'dark';

      await setTheme(page, opposite);
      await expect(html).toHaveAttribute('data-theme', opposite);
      await setTheme(page, initial);
      await expect(html).toHaveAttribute('data-theme', initial);
      guard.assertClean();
    });

    test('T1-F04-03: Computed body background and text colors shift between light and dark', async ({
      page,
    }) => {
      const guard = attachErrorGuards(page);
      await page.goto('/');

      await setTheme(page, 'light');
      const lightColors = await page.evaluate(() => {
        const cs = getComputedStyle(document.body);
        return { bg: cs.backgroundColor, color: cs.color };
      });

      await setTheme(page, 'dark');
      const darkColors = await page.evaluate(() => {
        const cs = getComputedStyle(document.body);
        return { bg: cs.backgroundColor, color: cs.color };
      });

      expect(darkColors.bg).not.toBe(lightColors.bg);
      expect(darkColors.color).not.toBe(lightColors.color);
      guard.assertClean();
    });

    test('T1-F04-04: Theme toggle updates localStorage site_theme', async ({ page }) => {
      const guard = attachErrorGuards(page);
      await page.goto('/');

      await setTheme(page, 'dark');
      expect(await page.evaluate(() => localStorage.getItem('site_theme'))).toBe('dark');

      await setTheme(page, 'light');
      expect(await page.evaluate(() => localStorage.getItem('site_theme'))).toBe('light');
      guard.assertClean();
    });

    test('T1-F04-05: Selected theme persists across page reload', async ({ page }) => {
      const guard = attachErrorGuards(page);
      await page.goto('/');

      const initial = await page.locator('html').getAttribute('data-theme');
      const target = initial === 'dark' ? 'light' : 'dark';
      await setTheme(page, target);

      await page.reload();
      await expect(page.locator('html')).toHaveAttribute('data-theme', target);
      expect(await page.evaluate(() => localStorage.getItem('site_theme'))).toBe(target);
      guard.assertClean();
    });
  });

  test.describe('F05: UZ / EN Bilingual Switcher', () => {
    test('T1-F05-01: Language controls exist and html[lang] is uz or en', async ({ page }) => {
      const guard = attachErrorGuards(page);
      await page.goto('/');

      await expect(page.locator(SELECTORS.langToggle).first()).toBeVisible();
      await expect(page.locator(SELECTORS.langUz).first()).toBeVisible();
      await expect(page.locator(SELECTORS.langEn).first()).toBeVisible();
      const lang = await page.locator('html').getAttribute('lang');
      expect(['uz', 'en']).toContain(lang);
      guard.assertClean();
    });

    test('T1-F05-02: Switching to Uzbek updates html[lang], localStorage, and UI text', async ({
      page,
    }) => {
      const guard = attachErrorGuards(page);
      await page.goto('/');

      await setLanguage(page, 'uz');
      expect(await page.evaluate(() => localStorage.getItem('site_lang'))).toBe('uz');
      const text = normalizeText(await page.locator('body').innerText());
      expect(text).toMatch(/Koreys/i);
      expect(text).toContain('Hurmatli Dong-Eun Academy jamoasi');
      guard.assertClean();
    });

    test('T1-F05-03: Switching to English updates html[lang], localStorage, and UI text', async ({
      page,
    }) => {
      const guard = attachErrorGuards(page);
      await page.goto('/');

      await setLanguage(page, 'en');
      expect(await page.evaluate(() => localStorage.getItem('site_lang'))).toBe('en');
      const text = normalizeText(await page.locator('body').innerText());
      expect(text).toMatch(/About/i);
      expect(text).toMatch(/Resume/i);
      expect(text).toMatch(/Cover Letter/i);
      expect(text).toMatch(/Korean Support Teacher/i);
      guard.assertClean();
    });

    test('T1-F05-04: Language selection persists across page reload', async ({ page }) => {
      const guard = attachErrorGuards(page);
      await page.goto('/');

      await setLanguage(page, 'en');
      await page.reload();
      await expect(page.locator('html')).toHaveAttribute('lang', 'en');
      expect(await page.locator('body').innerText()).toMatch(/Cover Letter/i);

      await setLanguage(page, 'uz');
      await page.reload();
      await expect(page.locator('html')).toHaveAttribute('lang', 'uz');
      expect(await page.locator('body').innerText()).toContain('Hurmatli Dong-Eun Academy jamoasi');
      guard.assertClean();
    });

    test('T1-F05-05: Zero untranslated i18n keys or template artifacts in UZ and EN', async ({
      page,
    }) => {
      const guard = attachErrorGuards(page);
      await page.goto('/');

      for (const lang of ['uz', 'en'] as const) {
        await setLanguage(page, lang);
        const bodyText = await page.locator('body').innerText();
        expect(bodyText).not.toMatch(I18N_ARTIFACT_REGEX);
        expect(bodyText).not.toMatch(MATCHERS.untranslatedLeak);

        await openOwnerModal(page);
        const modalText = await page.locator(SELECTORS.ownerAuthModal).innerText();
        expect(modalText).not.toMatch(I18N_ARTIFACT_REGEX);
        await page.locator(SELECTORS.ownerModalClose).click();
        await expect(page.locator(SELECTORS.ownerAuthModal)).toBeHidden();
      }
      guard.assertClean();
    });

    test('T1-F05-06: Navigation and modal labels translate cleanly between UZ and EN', async ({
      page,
    }) => {
      const guard = attachErrorGuards(page);
      await page.goto('/');

      await setLanguage(page, 'uz');
      const uzNav = normalizeText(await page.locator('header, nav').first().innerText());
      await openOwnerModal(page);
      const uzModal = normalizeText(await page.locator(SELECTORS.ownerAuthModal).innerText());
      await page.locator(SELECTORS.ownerModalClose).click();

      await setLanguage(page, 'en');
      const enNav = normalizeText(await page.locator('header, nav').first().innerText());
      await openOwnerModal(page);
      const enModal = normalizeText(await page.locator(SELECTORS.ownerAuthModal).innerText());
      await page.locator(SELECTORS.ownerModalClose).click();

      expect(enNav).not.toBe(uzNav);
      expect(enModal).not.toBe(uzModal);
      guard.assertClean();
    });
  });

  test.describe('F06: Identity & Extracted Portrait Photo', () => {
    test('T1-F06-01: Portrait image endpoint returns 200 JPEG with real image bytes', async ({
      request,
    }) => {
      const res = await request.get('/images/otabek-portrait.jpg');
      expect(res.status()).toBe(200);
      expect(res.headers()['content-type']).toMatch(/image\/jpeg/i);
      const body = await res.body();
      expect(body.length).toBeGreaterThan(5_000);
      expect(body[0]).toBe(0xff);
      expect(body[1]).toBe(0xd8);
    });

    test('T1-F06-02: Portrait DOM element renders complete 360x480 image', async ({ page }) => {
      const guard = attachErrorGuards(page);
      await page.goto('/');

      const img = page.locator(SELECTORS.portraitImage);
      await expect(img).toBeVisible();
      const props = await img.evaluate((el) => {
        const image = el as HTMLImageElement;
        return {
          src: image.getAttribute('src') ?? '',
          complete: image.complete,
          naturalWidth: image.naturalWidth,
          naturalHeight: image.naturalHeight,
        };
      });
      expect(props.src).toContain('/images/otabek-portrait.jpg');
      expect(props.complete).toBe(true);
      expect(props.naturalWidth).toBe(360);
      expect(props.naturalHeight).toBe(480);
      guard.assertClean();
    });

    test('T1-F06-03: Owner full name renders in both UZ and EN', async ({ page }) => {
      const guard = attachErrorGuards(page);
      await page.goto('/');

      for (const lang of ['uz', 'en'] as const) {
        await setLanguage(page, lang);
        const bodyText = normalizeText(await page.locator('body').innerText());
        expect(bodyText).toMatch(MATCHERS.toychiyev);
        expect(bodyText).toMatch(/Otabek/i);
      }
      guard.assertClean();
    });

    test('T1-F06-04: Dual role identity displays in Uzbek', async ({ page }) => {
      const guard = attachErrorGuards(page);
      await page.goto('/');

      await setLanguage(page, 'uz');
      const text = normalizeText(await page.locator('body').innerText());
      expect(text).toMatch(/(?:Korean Support Teacher|Koreys tili)/i);
      expect(text).toMatch(MATCHERS.fullstack);
      expect(text).toMatch(MATCHERS.najotTalim);
      guard.assertClean();
    });

    test('T1-F06-05: Dual role identity displays in English', async ({ page }) => {
      const guard = attachErrorGuards(page);
      await page.goto('/');

      await setLanguage(page, 'en');
      const text = normalizeText(await page.locator('body').innerText());
      expect(text).toMatch(/Korean Support Teacher/i);
      expect(text).toMatch(MATCHERS.fullstack);
      guard.assertClean();
    });
  });

  test.describe('F07: About Me Section', () => {
    test('T1-F07-01: About section displays core teaching stats in Uzbek', async ({ page }) => {
      const guard = attachErrorGuards(page);
      await page.goto('/');
      await setLanguage(page, 'uz');

      const text = normalizeText(await page.locator(SELECTORS.aboutSection).innerText());
      expect(text).toMatch(/4\s*yil(?:lik)?/i);
      expect(text).toMatch(MATCHERS.topik4);
      expect(text).toMatch(MATCHERS.students100);
      expect(text).toMatch(MATCHERS.improvement25);
      guard.assertClean();
    });

    test('T1-F07-02: About section displays mock tests, independent analysis & 30+ leadership in Uzbek', async ({
      page,
    }) => {
      const guard = attachErrorGuards(page);
      await page.goto('/');
      await setLanguage(page, 'uz');

      const text = normalizeText(await page.locator(SELECTORS.aboutSection).innerText());
      expect(text).toMatch(/(?:Sinov\s+Imtihon|mock\s*test)/i);
      expect(text).toMatch(ORTHO_PATTERNS.tahlil);
      expect(text).toMatch(ORTHO_PATTERNS.thirtyGroup);
      guard.assertClean();
    });

    test('T1-F07-03: About section displays Najot Talim FN3 training & 2 website designs in Uzbek', async ({
      page,
    }) => {
      const guard = attachErrorGuards(page);
      await page.goto('/');
      await setLanguage(page, 'uz');

      const text = normalizeText(await page.locator(SELECTORS.aboutSection).innerText());
      expect(text).toMatch(MATCHERS.najotTalim);
      expect(text).toContain('FN3');
      expect(text).toMatch(MATCHERS.dateNajot);
      expect(text).toMatch(/2\s*ta\s*(?:Web\s*Sayt|veb[-\s]*sayt|sayt)|2\s+website/i);
      guard.assertClean();
    });

    test('T1-F07-04: About section displays complete translated facts in English', async ({
      page,
    }) => {
      const guard = attachErrorGuards(page);
      await page.goto('/');
      await setLanguage(page, 'en');

      const text = normalizeText(await page.locator(SELECTORS.aboutSection).innerText());
      expect(text).toMatch(/4\s*years?/i);
      expect(text).toMatch(MATCHERS.topik4);
      expect(text).toMatch(/100\+|over\s*100/i);
      expect(text).toMatch(MATCHERS.improvement25);
      expect(text).toMatch(/mock\s*test/i);
      expect(text).toMatch(/analy(?:sis|ze|sing)/i);
      expect(text).toMatch(/30\+|30[-\s]*member/i);
      expect(text).toMatch(MATCHERS.najotTalim);
      expect(text).toContain('FN3');
      expect(text).toMatch(MATCHERS.dateNajot);
      expect(text).toMatch(/2\s*(?:completed\s*)?(?:web\s*site|web)\s*designs?/i);
      guard.assertClean();
    });

    test('T1-F07-05: About section is visually unclipped in both UZ and EN', async ({ page }) => {
      const guard = attachErrorGuards(page);
      await page.goto('/');

      for (const lang of ['uz', 'en'] as const) {
        await setLanguage(page, lang);
        const section = page.locator(SELECTORS.aboutSection);
        await expect(section).toBeVisible();
        const box = await section.boundingBox();
        expect(box).not.toBeNull();
        expect(box!.height).toBeGreaterThan(80);
      }
      guard.assertClean();
    });
  });

  test.describe('F08: Resume Section', () => {
    test('T1-F08-01: Resume section displays all experience dates and roles in UZ and EN', async ({
      page,
    }) => {
      const guard = attachErrorGuards(page);
      await page.goto('/');

      for (const lang of ['uz', 'en'] as const) {
        await setLanguage(page, lang);
        const text = normalizeText(await page.locator(SELECTORS.resumeSection).innerText());
        expect(text).toContain('2024.01.10');
        expect(text).toContain('2024.07.28');
        expect(text).toMatch(/Korean Support Teacher/i);
        expect(text).toContain('2023.03.01');
        expect(text).toMatch(ORTHO_PATTERNS.osiyoEndDate);
        expect(text).toMatch(MATCHERS.osiyoAcademy);
        expect(text).toContain('2025.11.01');
        expect(text).toContain('2026.10.15');
        expect(text).toMatch(MATCHERS.dongEunAcademy);
        expect(text).toMatch(MATCHERS.dateNajot);
        expect(text).toMatch(MATCHERS.najotTalim);
      }
      guard.assertClean();
    });

    test('T1-F08-02: Resume section displays education entries in UZ and EN', async ({ page }) => {
      const guard = attachErrorGuards(page);
      await page.goto('/');

      await setLanguage(page, 'uz');
      const uzText = normalizeText(await page.locator(SELECTORS.resumeSection).innerText());
      expect(uzText).toMatch(/2023\s*[-–—]\s*2025/);
      expect(uzText).toMatch(/Boshlang'ich/i);
      expect(uzText).toMatch(/O'rta/i);
      expect(uzText).toMatch(/2025\s*[-–—]\s*2026/);
      expect(uzText).toMatch(/Yuqori/i);
      expect(uzText).toMatch(/Yakuniy/i);
      expect(uzText).toMatch(ORTHO_PATTERNS.hozirgacha);
      expect(uzText).toContain('FN3');

      await setLanguage(page, 'en');
      const enText = normalizeText(await page.locator(SELECTORS.resumeSection).innerText());
      expect(enText).toMatch(/2023\s*[-–—]\s*2025/);
      expect(enText).toMatch(/Beginner/i);
      expect(enText).toMatch(/Intermediate/i);
      expect(enText).toMatch(/2025\s*[-–—]\s*2026/);
      expect(enText).toMatch(/Upper/i);
      expect(enText).toMatch(/Final/i);
      expect(enText).toMatch(/2026\s*[-–—]\s*(?:Present|Current)/i);
      expect(enText).toContain('FN3');
      guard.assertClean();
    });

    test('T1-F08-03: Resume section displays all 6 skills in Uzbek', async ({ page }) => {
      const guard = attachErrorGuards(page);
      await page.goto('/');
      await setLanguage(page, 'uz');

      const text = normalizeText(await page.locator(SELECTORS.resumeSection).innerText());
      expect(text).toMatch(/Jamoa bilan ishlash/i);
      expect(text).toMatch(/Yetakchilik/i);
      expect(text).toMatch(MATCHERS.topik4);
      expect(text).toMatch(ORTHO_PATTERNS.creative);
      expect(text).toMatch(/Mock testlar o'tkazish/i);
      expect(text).toMatch(/Mustaqil\s+ta[xh]lil/i);
      guard.assertClean();
    });

    test('T1-F08-04: Resume section displays all 6 skills in English', async ({ page }) => {
      const guard = attachErrorGuards(page);
      await page.goto('/');
      await setLanguage(page, 'en');

      const text = normalizeText(await page.locator(SELECTORS.resumeSection).innerText());
      expect(text).toMatch(/Teamwork/i);
      expect(text).toMatch(/Leadership/i);
      expect(text).toMatch(MATCHERS.topik4);
      expect(text).toMatch(/Creative\s*Thinking/i);
      expect(text).toMatch(/Mock\s*Tests?/i);
      expect(text).toMatch(/Independent\s*Analysis/i);
      guard.assertClean();
    });

    test('T1-F08-05: Resume section displays Uzbek (~92%) and Korean (~70%) proficiency', async ({
      page,
    }) => {
      const guard = attachErrorGuards(page);
      await page.goto('/');

      for (const lang of ['uz', 'en'] as const) {
        await setLanguage(page, lang);
        const resume = page.locator(SELECTORS.resumeSection);
        const text = normalizeText(await resume.innerText());
        expect(text).toMatch(/(?:Uzbek|O'zbek)/i);
        expect(text).toMatch(/(?:Korean|Koreys)/i);

        const hasPercentText = /9[23](?:\.\d+)?\s*%/.test(text) && /(?:6[89]|70)(?:\.\d+)?\s*%/.test(text);
        const hasBarAttributes = await resume.evaluate((el) => {
          const bars = Array.from(el.querySelectorAll('[aria-valuenow], [style*="width"]'));
          return bars.length >= 2;
        });
        expect(hasPercentText || hasBarAttributes).toBe(true);
      }
      guard.assertClean();
    });

    test('T1-F08-06: Resume download button is visible in both UZ and EN', async ({ page }) => {
      const guard = attachErrorGuards(page);
      await page.goto('/');

      for (const lang of ['uz', 'en'] as const) {
        await setLanguage(page, lang);
        await expect(page.locator(SELECTORS.downloadResumeBtn)).toBeVisible();
      }
      guard.assertClean();
    });
  });

  test.describe('F09: Cover Letter Section', () => {
    test('T1-F09-01: Cover letter Uzbek salutation and addressee are rendered', async ({ page }) => {
      const guard = attachErrorGuards(page);
      await page.goto('/');
      await setLanguage(page, 'uz');

      const text = normalizeText(await page.locator(SELECTORS.coverLetterSection).innerText());
      expect(text).toContain('Hurmatli Dong-Eun Academy jamoasi');
      guard.assertClean();
    });

    test('T1-F09-02: Cover letter Uzbek body paragraphs 1–4 contain complete source facts', async ({
      page,
    }) => {
      const guard = attachErrorGuards(page);
      await page.goto('/');
      await setLanguage(page, 'uz');

      const text = normalizeText(await page.locator(SELECTORS.coverLetterSection).innerText());
      expect(text).toMatch(/Korean Support Teacher/i);
      expect(text).toMatch(/3 yildan ortiq tajribaga egaman/i);
      expect(text).toMatch(MATCHERS.topik4);
      expect(text).toMatch(/Osiyo Academy'da/i);
      expect(text).toMatch(/100 dan ortiq o'quvchi/i);
      expect(text).toMatch(/25%/);
      expect(text).toMatch(/mock testlar/i);
      expect(text).toMatch(/mustaqil\s+ta[xh]lil/i);
      expect(text).toMatch(/30\s*kishi/i);
      expect(text).toMatch(/yetakchilik/i);
      expect(text).toMatch(/Najot Ta'limda/i);
      expect(text).toMatch(MATCHERS.fullstack);
      expect(text).toMatch(/Dong-Eun Academy jamoasining bir qismi/i);
      expect(text).toMatch(/Suhbat uchun vaqt ajratganingiz uchun minnatdorman/i);
      guard.assertClean();
    });

    test('T1-F09-03: Cover letter Uzbek closing and signature are rendered', async ({ page }) => {
      const guard = attachErrorGuards(page);
      await page.goto('/');
      await setLanguage(page, 'uz');

      const text = normalizeText(await page.locator(SELECTORS.coverLetterSection).innerText());
      expect(text).toMatch(/Hurmat bilan/i);
      expect(text).toMatch(MATCHERS.toychiyev);
      expect(text).toMatch(/Otabek/i);
      guard.assertClean();
    });

    test('T1-F09-04: Cover letter English translation salutation and closing are rendered', async ({
      page,
    }) => {
      const guard = attachErrorGuards(page);
      await page.goto('/');
      await setLanguage(page, 'en');

      const text = normalizeText(await page.locator(SELECTORS.coverLetterSection).innerText());
      expect(text).toMatch(/Dong-Eun Academy/i);
      expect(text).toMatch(/(?:Sincerely|Best regards|Respectfully)/i);
      expect(text).toMatch(MATCHERS.toychiyev);
      expect(text).toMatch(/Otabek/i);
      guard.assertClean();
    });

    test('T1-F09-05: Cover letter English translation includes all key factual claims', async ({
      page,
    }) => {
      const guard = attachErrorGuards(page);
      await page.goto('/');
      await setLanguage(page, 'en');

      const text = normalizeText(await page.locator(SELECTORS.coverLetterSection).innerText());
      expect(text).toMatch(/Korean Support Teacher/i);
      expect(text).toMatch(/(?:over|more than)\s*3\s*years|3\+\s*years/i);
      expect(text).toMatch(MATCHERS.topik4);
      expect(text).toMatch(MATCHERS.osiyoAcademy);
      expect(text).toMatch(/100\+|more than 100|over 100/i);
      expect(text).toMatch(/25%/);
      expect(text).toMatch(/mock\s*tests?/i);
      expect(text).toMatch(/30\+|30 or more|30\s*students|30\s*members|30[-\s]*person/i);
      expect(text).toMatch(MATCHERS.najotTalim);
      expect(text).toMatch(/Fullstack/i);
      guard.assertClean();
    });

    test('T1-F09-06: Cover letter download button is visible in both UZ and EN', async ({
      page,
    }) => {
      const guard = attachErrorGuards(page);
      await page.goto('/');

      for (const lang of ['uz', 'en'] as const) {
        await setLanguage(page, lang);
        await expect(page.locator(SELECTORS.downloadCoverLetterBtn)).toBeVisible();
      }
      guard.assertClean();
    });
  });

  test.describe('F10: Interactive Contact & Social Links', () => {
    test('T1-F10-01: Telegram contact link has exact href', async ({ page }) => {
      const guard = attachErrorGuards(page);
      await page.goto('/');

      const el = page.locator(`${SELECTORS.contactSection} ${SELECTORS.contactTelegram}`);
      await expect(el).toBeVisible();
      await expect(el).toHaveAttribute('href', EXPECTED_CONTACTS.telegramHref);
      guard.assertClean();
    });

    test('T1-F10-02: Instagram contact link has exact href and handle', async ({ page }) => {
      const guard = attachErrorGuards(page);
      await page.goto('/');

      const el = page.locator(`${SELECTORS.contactSection} ${SELECTORS.contactInstagram}`);
      await expect(el).toBeVisible();
      await expect(el).toHaveAttribute('href', EXPECTED_CONTACTS.instagramHref);
      expect(await el.innerText()).toContain(EXPECTED_CONTACTS.instagramHandle);
      guard.assertClean();
    });

    test('T1-F10-03: GitHub contact link has exact href and @BekCoderX01 handle', async ({
      page,
    }) => {
      const guard = attachErrorGuards(page);
      await page.goto('/');

      const el = page.locator(`${SELECTORS.contactSection} ${SELECTORS.contactGithub}`);
      await expect(el).toBeVisible();
      await expect(el).toHaveAttribute('href', EXPECTED_CONTACTS.githubHref);
      expect(await el.innerText()).toContain(EXPECTED_CONTACTS.githubHandle);
      guard.assertClean();
    });

    test('T1-F10-04: Email contact link has exact mailto href and visible address', async ({
      page,
    }) => {
      const guard = attachErrorGuards(page);
      await page.goto('/');

      const el = page.locator(`${SELECTORS.contactSection} ${SELECTORS.contactEmail}`);
      await expect(el).toBeVisible();
      await expect(el).toHaveAttribute('href', EXPECTED_CONTACTS.emailHref);
      expect(await el.innerText()).toContain(EXPECTED_CONTACTS.emailText);
      guard.assertClean();
    });

    test('T1-F10-05: Phone contact link has exact tel href and formatted number', async ({
      page,
    }) => {
      const guard = attachErrorGuards(page);
      await page.goto('/');

      const el = page.locator(`${SELECTORS.contactSection} ${SELECTORS.contactPhone}`);
      await expect(el).toBeVisible();
      await expect(el).toHaveAttribute('href', EXPECTED_CONTACTS.phoneHref);
      expect(await el.innerText()).toContain(EXPECTED_CONTACTS.phoneText);
      guard.assertClean();
    });

    test('T1-F10-06: Location contact element displays Fargona tumani Guzar MFY', async ({
      page,
    }) => {
      const guard = attachErrorGuards(page);
      await page.goto('/');

      const el = page.locator(`${SELECTORS.contactSection} ${SELECTORS.contactLocation}`);
      await expect(el).toBeVisible();
      expect(normalizeText(await el.innerText())).toContain(EXPECTED_CONTACTS.locationText);
      guard.assertClean();
    });
  });

  test.describe('F11: Owner Auth UI & Locked Controls', () => {
    test('T1-F11-01: Unauthenticated visitors view all content freely while download clicks open auth modal', async ({
      page,
    }) => {
      const guard = attachErrorGuards(page);
      await page.goto('/');

      await expect(page.locator(SELECTORS.aboutSection)).toBeVisible();
      await expect(page.locator(SELECTORS.resumeSection)).toBeVisible();
      await expect(page.locator(SELECTORS.coverLetterSection)).toBeVisible();

      let downloadFired = false;
      page.on('download', () => {
        downloadFired = true;
      });

      await page.locator(SELECTORS.downloadResumeBtn).click();
      await expect(page.locator(SELECTORS.ownerAuthModal)).toBeVisible();
      await page.locator(SELECTORS.ownerModalClose).click();
      await expect(page.locator(SELECTORS.ownerAuthModal)).toBeHidden();

      await page.locator(SELECTORS.downloadCoverLetterBtn).click();
      await expect(page.locator(SELECTORS.ownerAuthModal)).toBeVisible();
      expect(downloadFired).toBe(false);
      guard.assertClean();
    });

    test('T1-F11-02: Header auth trigger opens modal with masked password input', async ({
      page,
    }) => {
      const guard = attachErrorGuards(page);
      await page.goto('/');

      await page.locator(SELECTORS.ownerAuthTrigger).first().click();
      await expect(page.locator(SELECTORS.ownerAuthModal)).toBeVisible();
      await expect(page.locator(SELECTORS.ownerPinInput)).toBeVisible();
      await expect(page.locator(SELECTORS.ownerPinInput)).toHaveAttribute('type', 'password');
      await expect(page.locator(SELECTORS.ownerLoginSubmit)).toBeVisible();
      await expect(page.locator(SELECTORS.ownerModalClose)).toBeVisible();
      guard.assertClean();
    });

    test('T1-F11-03: Invalid PIN shows localized English error and keeps downloads locked', async ({
      page,
    }) => {
      const guard = attachErrorGuards(page);
      await page.goto('/');
      await setLanguage(page, 'en');

      await openOwnerModal(page);
      await page.locator(SELECTORS.ownerPinInput).fill('wrong-pin-999');
      await guard.allowHttpStatuses([401], async () => {
        await page.locator(SELECTORS.ownerLoginSubmit).click();
        await expect(page.locator(SELECTORS.ownerAuthError)).toBeVisible();
      });

      const errText = normalizeText(await page.locator(SELECTORS.ownerAuthError).innerText());
      expect(errText.length).toBeGreaterThan(3);
      await expect(page.locator(SELECTORS.ownerAuthModal)).toBeVisible();
      guard.assertClean();
    });

    test('T1-F11-04: Invalid PIN shows localized Uzbek error distinct from English', async ({
      page,
    }) => {
      const guard = attachErrorGuards(page);
      await page.goto('/');

      await setLanguage(page, 'en');
      await openOwnerModal(page);
      await page.locator(SELECTORS.ownerPinInput).fill('wrong-pin-999');
      await guard.allowHttpStatuses([401], async () => {
        await page.locator(SELECTORS.ownerLoginSubmit).click();
        await expect(page.locator(SELECTORS.ownerAuthError)).toBeVisible();
      });
      const enError = normalizeText(await page.locator(SELECTORS.ownerAuthError).innerText());
      await page.locator(SELECTORS.ownerModalClose).click();

      await setLanguage(page, 'uz');
      await openOwnerModal(page);
      await page.locator(SELECTORS.ownerPinInput).fill('wrong-pin-999');
      await guard.allowHttpStatuses([401], async () => {
        await page.locator(SELECTORS.ownerLoginSubmit).click();
        await expect(page.locator(SELECTORS.ownerAuthError)).toBeVisible();
      });
      const uzError = normalizeText(await page.locator(SELECTORS.ownerAuthError).innerText());

      expect(uzError.length).toBeGreaterThan(3);
      expect(uzError).not.toBe(enError);
      guard.assertClean();
    });

    test('T1-F11-05: Valid PIN unlocks UI and exposes owner logout button', async ({ page }) => {
      const guard = attachErrorGuards(page);
      await page.goto('/');

      await loginViaModal(page, getOwnerCredential());
      if (!(await page.locator(SELECTORS.ownerLogoutBtn).isVisible().catch(() => false))) {
        await page.locator(SELECTORS.ownerAuthTrigger).first().click();
      }
      await expect(page.locator(SELECTORS.ownerLogoutBtn)).toBeVisible();
      guard.assertClean();
    });

    test('T1-F11-06: Logging out re-locks download controls to open auth modal', async ({
      page,
    }) => {
      const guard = attachErrorGuards(page);
      await page.goto('/');

      await loginViaModal(page, getOwnerCredential());
      await logoutViaUi(page);

      await page.locator(SELECTORS.downloadResumeBtn).click();
      await expect(page.locator(SELECTORS.ownerAuthModal)).toBeVisible();
      guard.assertClean();
    });
  });

  test.describe('F12: Server Owner Auth API', () => {
    test('T1-F12-01: GET /api/auth/status returns 200 authenticated=false for visitor', async ({
      request,
    }) => {
      const res = await request.get('/api/auth/status');
      expect(res.status()).toBe(200);
      expect(await res.json()).toEqual({ authenticated: false });
    });

    test('T1-F12-02: POST /api/auth/login with password sets HttpOnly owner_session cookie', async ({
      request,
    }) => {
      const res = await request.post('/api/auth/login', {
        data: { password: getOwnerCredential() },
      });
      expect(res.status()).toBe(200);
      expect(await res.json()).toEqual({ authenticated: true });
      const setCookie = res.headers()['set-cookie'] ?? '';
      expect(setCookie).toContain('owner_session=');
      expect(setCookie.toLowerCase()).toContain('httponly');
    });

    test('T1-F12-03: POST /api/auth/login with pin unlocks GET /api/auth/status', async ({
      request,
    }) => {
      const loginRes = await request.post('/api/auth/login', {
        data: { pin: getOwnerCredential() },
      });
      expect(loginRes.status()).toBe(200);
      expect(await loginRes.json()).toEqual({ authenticated: true });

      const statusRes = await request.get('/api/auth/status');
      expect(statusRes.status()).toBe(200);
      expect(await statusRes.json()).toEqual({ authenticated: true });
    });

    test('T1-F12-04: POST /api/auth/login rejects invalid credentials with 401 and no cookie', async ({
      request,
    }) => {
      const res = await request.post('/api/auth/login', {
        data: { password: 'wrong-password-123' },
      });
      expect(res.status()).toBe(401);
      expect(await res.json()).toEqual({
        authenticated: false,
        error: 'Invalid owner credentials',
      });
      expect(res.headers()['set-cookie']).toBeUndefined();
    });

    test('T1-F12-05: POST /api/auth/logout clears session cookie and resets status', async ({
      request,
    }) => {
      await request.post('/api/auth/login', {
        data: { password: getOwnerCredential() },
      });

      const logoutRes = await request.post('/api/auth/logout');
      expect(logoutRes.status()).toBe(200);
      expect(await logoutRes.json()).toEqual({ authenticated: false });

      const statusRes = await request.get('/api/auth/status');
      expect(statusRes.status()).toBe(200);
      expect(await statusRes.json()).toEqual({ authenticated: false });
    });
  });

  test.describe('F13: Protected PDF Download Endpoints', () => {
    test('T1-F13-01: Unauthenticated PDF download endpoints return 401 and zero PDF bytes', async ({
      request,
    }) => {
      for (const path of [
        '/api/documents/resume/download',
        '/api/documents/cover-letter/download',
      ]) {
        const res = await request.get(path);
        expect(res.status()).toBe(401);
        expect(res.headers()['cache-control'] ?? '').toMatch(/no-store/i);
        expect(await res.json()).toEqual({ error: 'Owner authentication required' });
        const raw = await res.text();
        expect(raw).not.toContain('%PDF-');
      }
    });

    test('T1-F13-02: Authenticated resume download returns valid PDF attachment', async ({
      request,
    }) => {
      const login = await request.post('/api/auth/login', {
        data: { password: getOwnerCredential() },
      });
      expect(login.status()).toBe(200);

      const res = await request.get('/api/documents/resume/download');
      expect(res.status()).toBe(200);
      expect(res.headers()['content-type']).toContain('application/pdf');
      expect(res.headers()['content-disposition']).toContain(EXPECTED_FILENAMES.resume);
      expect(res.headers()['cache-control'] ?? '').toMatch(/no-store/i);
      expect(res.headers()['cache-control'] ?? '').toMatch(/private/i);

      const body = await res.body();
      expect(body.length).toBeGreaterThan(40_000);
      expect(body.subarray(0, 5).toString('latin1')).toBe('%PDF-');
    });

    test('T1-F13-03: Authenticated cover-letter download returns valid PDF attachment', async ({
      request,
    }) => {
      const login = await request.post('/api/auth/login', {
        data: { password: getOwnerCredential() },
      });
      expect(login.status()).toBe(200);

      const res = await request.get('/api/documents/cover-letter/download');
      expect(res.status()).toBe(200);
      expect(res.headers()['content-type']).toContain('application/pdf');
      expect(res.headers()['content-disposition']).toContain(EXPECTED_FILENAMES.coverLetter);

      const body = await res.body();
      expect(body.length).toBeGreaterThan(40_000);
      expect(body.subarray(0, 5).toString('latin1')).toBe('%PDF-');
    });

    test('T1-F13-04: Browser UI download flow downloads both PDFs after owner login', async ({
      page,
    }) => {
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
      guard.assertClean();
    });

    test('T1-F13-05: PDF download endpoints return 401 again after logout', async ({ request }) => {
      await request.post('/api/auth/login', {
        data: { password: getOwnerCredential() },
      });
      await request.post('/api/auth/logout');

      for (const path of [
        '/api/documents/resume/download',
        '/api/documents/cover-letter/download',
      ]) {
        const res = await request.get(path);
        expect(res.status()).toBe(401);
      }
    });
  });

  test.describe('F14: Static Isolation & Private Storage', () => {
    test('T1-F14-01: Direct static PDF guesses return 404 without PDF bytes', async ({
      request,
    }) => {
      const paths = [
        '/resume.pdf',
        '/cover-letter.pdf',
        '/private_assets/resume.pdf',
        '/server/private_assets/resume.pdf',
        '/server/private_assets/cover-letter.pdf',
        '/images/resume.pdf',
        '/assets/resume.pdf',
      ];
      for (const p of paths) {
        const res = await request.get(p);
        expect(res.status(), `Expected 404 for ${p}`).toBe(404);
        const body = await res.body();
        expect(body.toString('latin1')).not.toContain('%PDF-');
      }
    });

    test('T1-F14-02: Encoded and raw path traversal probes are blocked with 400 or 404', async ({
      baseURL,
    }) => {
      const targetBase = baseURL ?? 'http://127.0.0.1:3000';
      const probes = [
        '/..%2fserver/private_assets/resume.pdf',
        '/images/../server/private_assets/resume.pdf',
        '/%2e%2e/server/private_assets/cover-letter.pdf',
      ];
      for (const probe of probes) {
        const res = await rawHttpGet(targetBase, probe);
        expect([400, 404]).toContain(res.statusCode);
        expect(res.body.toString('latin1')).not.toContain('%PDF-');
      }
    });

    test('T1-F14-03: Only extracted portrait is served in /images/ with directory listing disabled', async ({
      request,
    }) => {
      const portraitRes = await request.get('/images/otabek-portrait.jpg');
      expect(portraitRes.status()).toBe(200);
      expect(portraitRes.headers()['content-type']).toMatch(/image\/jpeg/i);

      const pdfInImages = await request.get('/images/cover-letter.pdf');
      expect(pdfInImages.status()).toBe(404);

      const dirIndex = await request.get('/images/');
      expect(dirIndex.status()).toBe(404);
    });

    test('T1-F14-04: Root HTML contains no embedded PDF data URI or PDF header bytes', async ({
      request,
    }) => {
      const res = await request.get('/');
      expect(res.status()).toBe(200);
      const html = await res.text();
      expect(html).not.toContain('data:application/pdf');
      expect(html).not.toContain('%PDF-');
    });

    test('T1-F14-05: Unknown /api/* routes return 404 JSON instead of SPA fallback', async ({
      request,
    }) => {
      const res = await request.get('/api/nonexistent-endpoint');
      expect(res.status()).toBe(404);
      const text = await res.text();
      expect(text).not.toMatch(/<!doctype html/i);
    });
  });

  test.describe('F15: Scope Exclusions & E2E Hardening', () => {
    test('T1-F15-01: Excluded robotics route /fr3-duo-control returns 404', async ({ request }) => {
      const res = await request.get('/fr3-duo-control');
      expect(res.status()).toBe(404);
    });

    test('T1-F15-02: Rendered DOM contains zero Figma or robotics references in UZ and EN', async ({
      page,
    }) => {
      const guard = attachErrorGuards(page);
      await page.goto('/');

      for (const lang of ['uz', 'en'] as const) {
        await setLanguage(page, lang);
        const bodyText = await page.locator('body').innerText();
        const html = await page.evaluate(() => document.documentElement.innerHTML);
        assertNoForbiddenScopeStrings(bodyText, `body text (${lang})`);
        assertNoForbiddenScopeStrings(html, `document HTML (${lang})`);
      }
      guard.assertClean();
    });

    test('T1-F15-03: Zero horizontal overflow on desktop 1440x900 across languages and themes', async ({
      page,
    }) => {
      await page.setViewportSize(VIEWPORTS.desktop);
      const guard = attachErrorGuards(page);
      await page.goto('/');

      for (const theme of ['light', 'dark'] as const) {
        await setTheme(page, theme);
        for (const lang of ['uz', 'en'] as const) {
          await setLanguage(page, lang);
          await assertNoHorizontalOverflow(page);
        }
      }
      guard.assertClean();
    });

    test.describe('Mobile Overflow Check', () => {
      test.use({ viewport: VIEWPORTS.mobile, hasTouch: true, isMobile: true });

      test('T1-F15-04: Zero horizontal overflow on mobile 390x844 across languages and themes', async ({
        page,
      }) => {
        const guard = attachErrorGuards(page);
        await page.goto('/');

        for (const theme of ['light', 'dark'] as const) {
          await setTheme(page, theme);
          for (const lang of ['uz', 'en'] as const) {
            await setLanguage(page, lang);
            await assertNoHorizontalOverflow(page);
          }
        }
        guard.assertClean();
      });
    });

    test('T1-F15-05: Full interaction sweep incurs zero console or uncaught page errors', async ({
      page,
    }) => {
      await page.setViewportSize(VIEWPORTS.desktop);
      const guard = attachErrorGuards(page);
      await page.goto('/');

      await setTheme(page, 'dark');
      await setLanguage(page, 'en');
      await setLanguage(page, 'uz');
      await setTheme(page, 'light');

      for (const selector of [
        SELECTORS.aboutSection,
        SELECTORS.resumeSection,
        SELECTORS.coverLetterSection,
        SELECTORS.contactSection,
      ]) {
        await page.locator(selector).scrollIntoViewIfNeeded();
        await nextFrames(page, 2);
      }

      await openOwnerModal(page);
      await page.locator(SELECTORS.ownerModalClose).click();
      await expect(page.locator(SELECTORS.ownerAuthModal)).toBeHidden();
      guard.assertClean();
    });
  });
});
