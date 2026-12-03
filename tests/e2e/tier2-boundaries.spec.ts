import { expect, test } from '@playwright/test';
import {
  assertNoForbiddenScopeStrings,
  assertNoHorizontalOverflow,
  attachErrorGuards,
  capturePdfDownload,
  EXPECTED_CONTACTS,
  EXPECTED_FILENAMES,
  extractSessionCookie,
  flipAsciiCase,
  getOwnerCredential,
  I18N_ARTIFACT_REGEX,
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
  VIEWPORTS,
} from './helpers';

test.describe('Tier 2 — Boundary & Corner Cases (F01–F15)', () => {
  test.describe('F01 Boundaries: Navigation & Layout', () => {
    test.describe('Narrow Mobile 320x568', () => {
      test.use({ viewport: VIEWPORTS.narrowMobile, hasTouch: true, isMobile: true });

      test('T2-F01-01: Narrow mobile 320x568 header & drawer fit without horizontal overflow', async ({
        page,
      }) => {
        const guard = attachErrorGuards(page);
        await page.goto('/');

        const toggle = page.locator(SELECTORS.mobileMenuToggle);
        await expect(toggle).toBeVisible();
        const box = (await toggle.boundingBox())!;
        expect(box.x).toBeGreaterThanOrEqual(0);
        expect(box.x + box.width).toBeLessThanOrEqual(VIEWPORTS.narrowMobile.width + 1);

        await toggle.click();
        for (const selector of [
          SELECTORS.navAbout,
          SELECTORS.navResume,
          SELECTORS.navCoverLetter,
          SELECTORS.navContact,
        ]) {
          await expect(page.locator(selector).filter({ visible: true }).first()).toBeVisible();
        }
        await assertNoHorizontalOverflow(page);
        guard.assertClean();
      });
    });

    test('T2-F01-02: Deep-link hash navigation scrolls #contact and #resume into view on load', async ({
      page,
    }) => {
      await page.setViewportSize(VIEWPORTS.desktop);
      const guard = attachErrorGuards(page);

      await page.goto('/#contact');
      await expect
        .poll(async () => {
          return page.locator(SELECTORS.contactSection).evaluate((el) => {
            const rect = el.getBoundingClientRect();
            return rect.top < window.innerHeight && rect.bottom > 0;
          });
        })
        .toBe(true);

      await page.goto('/#resume');
      await expect
        .poll(async () => {
          return page.locator(SELECTORS.resumeSection).evaluate((el) => {
            const rect = el.getBoundingClientRect();
            return rect.top < window.innerHeight && rect.bottom > 0;
          });
        })
        .toBe(true);
      guard.assertClean();
    });

    test('T2-F01-03: Rapid sequential anchor clicks settle on final section with zero errors', async ({
      page,
    }) => {
      await page.setViewportSize(VIEWPORTS.desktop);
      const guard = attachErrorGuards(page);
      await page.goto('/');

      for (const selector of [
        SELECTORS.navContact,
        SELECTORS.navAbout,
        SELECTORS.navCoverLetter,
        SELECTORS.navResume,
      ]) {
        await page.locator(selector).first().click();
      }

      await expect
        .poll(async () => {
          return page.locator(SELECTORS.resumeSection).evaluate((el) => {
            const rect = el.getBoundingClientRect();
            return rect.top >= -40 && rect.top <= window.innerHeight * 0.8;
          });
        })
        .toBe(true);
      guard.assertClean();
    });

    test('T2-F01-04: Sticky header does not obscure target section heading after anchor click', async ({
      page,
    }) => {
      await page.setViewportSize(VIEWPORTS.desktop);
      const guard = attachErrorGuards(page);
      await page.goto('/');

      for (const [navSel, sectionSel] of [
        [SELECTORS.navAbout, SELECTORS.aboutSection],
        [SELECTORS.navResume, SELECTORS.resumeSection],
      ] as const) {
        await page.locator(navSel).first().click();
        await expect
          .poll(async () => {
            return page.locator(sectionSel).evaluate((el) => {
              const rect = el.getBoundingClientRect();
              return rect.height > 0 && rect.bottom > 80 && rect.top < window.innerHeight;
            });
          })
          .toBe(true);
      }
      guard.assertClean();
    });

    test('T2-F01-05: Desktop-to-mobile-to-desktop viewport resize toggles mobile drawer button cleanly', async ({
      page,
    }) => {
      await page.setViewportSize(VIEWPORTS.desktop);
      const guard = attachErrorGuards(page);
      await page.goto('/');

      await expect(page.locator(SELECTORS.navAbout).first()).toBeVisible();
      await page.setViewportSize(VIEWPORTS.mobile);
      await nextFrames(page, 2);
      await expect(page.locator(SELECTORS.mobileMenuToggle)).toBeVisible();

      await page.setViewportSize(VIEWPORTS.desktop);
      await nextFrames(page, 2);
      await expect(page.locator(SELECTORS.navAbout).first()).toBeVisible();
      guard.assertClean();
    });
  });

  test.describe('F02 Boundaries: Interactive Three.js WebGL 3D Scene', () => {
    test('T2-F02-01: Graceful fallback when WebGL context is unavailable', async ({ page }) => {
      const guard = attachErrorGuards(page);
      await page.addInitScript(() => {
        const origGetContext = HTMLCanvasElement.prototype.getContext;
        HTMLCanvasElement.prototype.getContext = function (
          this: HTMLCanvasElement,
          contextId: string,
          options?: unknown,
        ) {
          if (
            contextId === 'webgl' ||
            contextId === 'webgl2' ||
            contextId === 'experimental-webgl'
          ) {
            return null;
          }
          return origGetContext.call(this, contextId, options as never);
        } as typeof origGetContext;
      });

      await page.goto('/');
      await expect(page.locator(SELECTORS.aboutSection)).toBeVisible();
      await expect(page.locator(SELECTORS.portraitImage)).toBeVisible();
      await setTheme(page, 'dark');
      await setLanguage(page, 'en');
      expect(guard.pageErrors).toEqual([]);
    });

    test('T2-F02-02: Reduced motion preference renders hero 3D canvas without errors', async ({
      page,
    }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      const guard = attachErrorGuards(page);
      await page.goto('/');

      const canvas = page.locator(SELECTORS.hero3dCanvas);
      await expect(canvas).toBeVisible();
      const box = await canvas.boundingBox();
      expect(box).not.toBeNull();
      expect(box!.width).toBeGreaterThan(0);
      expect(box!.height).toBeGreaterThan(0);
      guard.assertClean();
    });

    test('T2-F02-03: Dynamic viewport resizing constrains hero 3D canvas bounds at every step', async ({
      page,
    }) => {
      const guard = attachErrorGuards(page);
      await page.goto('/');

      for (const vp of [
        VIEWPORTS.desktop,
        VIEWPORTS.mobile,
        VIEWPORTS.narrowMobile,
        VIEWPORTS.desktop,
      ]) {
        await page.setViewportSize(vp);
        await nextFrames(page, 2);
        const box = await page.locator(SELECTORS.hero3dCanvas).boundingBox();
        expect(box).not.toBeNull();
        expect(box!.width).toBeGreaterThan(0);
        expect(box!.height).toBeGreaterThan(0);
        expect(box!.width).toBeLessThanOrEqual(vp.width + 1);
      }
      guard.assertClean();
    });

    test('T2-F02-04: WebGL contextlost event does not crash page or break UI controls', async ({
      page,
    }) => {
      const guard = attachErrorGuards(page);
      await page.goto('/');

      const canvas = page.locator(SELECTORS.hero3dCanvas);
      await expect(canvas).toBeVisible();
      await canvas.dispatchEvent('webglcontextlost', { cancelable: true });
      await nextFrames(page, 2);

      await setLanguage(page, 'en');
      await setTheme(page, 'dark');
      await openOwnerModal(page);
      await page.locator(SELECTORS.ownerModalClose).click();
      guard.assertClean();
    });

    test('T2-F02-05: Rapid theme toggle flips during WebGL rendering incur zero shader/console errors', async ({
      page,
    }) => {
      const guard = attachErrorGuards(page);
      await page.goto('/');

      const toggle = page.locator(SELECTORS.themeToggle).first();
      for (let i = 0; i < 6; i++) {
        await toggle.click();
        await nextFrames(page, 1);
      }
      await expect(page.locator(SELECTORS.hero3dCanvas)).toBeVisible();
      guard.assertClean();
    });
  });

  test.describe('F03 Boundaries: CSS 3D Perspective & Tilt Motion', () => {
    test('T2-F03-01: Reduced motion mode keeps 3D cards legible and error-free on hover', async ({
      page,
    }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      const guard = attachErrorGuards(page);
      await page.goto('/');

      const card = page.locator(SELECTORS.card3d).first();
      await card.scrollIntoViewIfNeeded();
      await expect(card).toBeVisible();
      const box = (await card.boundingBox())!;
      await page.mouse.move(box.x + box.width * 0.25, box.y + box.height * 0.25);
      await nextFrames(page, 2);
      await expect(card).toBeVisible();
      guard.assertClean();
    });

    test('T2-F03-02: Extreme edge pointer jitter never produces NaN or Infinity CSS transforms', async ({
      page,
    }) => {
      await page.setViewportSize(VIEWPORTS.desktop);
      const guard = attachErrorGuards(page);
      await page.goto('/');

      const card = page.locator(SELECTORS.card3d).first();
      await card.scrollIntoViewIfNeeded();
      const box = (await card.boundingBox())!;

      const edgePoints = [
        [box.x - 1, box.y - 1],
        [box.x + box.width + 1, box.y + box.height + 1],
        [box.x + box.width / 2, box.y + box.height / 2],
      ] as const;

      for (const [x, y] of edgePoints) {
        await page.mouse.move(Math.max(0, x), Math.max(0, y));
        await nextFrames(page, 2);
        const transform = await card.evaluate((el) => getComputedStyle(el).transform);
        expect(transform).not.toMatch(/NaN|Infinity/i);
      }
      guard.assertClean();
    });

    test('T2-F03-03: 3D transform/stacking context does not block keyboard focus or clicks inside cards', async ({
      page,
    }) => {
      await page.setViewportSize(VIEWPORTS.desktop);
      const guard = attachErrorGuards(page);
      await page.goto('/');

      const resumeBtn = page.locator(SELECTORS.downloadResumeBtn);
      await resumeBtn.scrollIntoViewIfNeeded();
      await resumeBtn.focus();
      await expect(resumeBtn).toBeFocused();
      await resumeBtn.click();
      await expect(page.locator(SELECTORS.ownerAuthModal)).toBeVisible();
      await page.locator(SELECTORS.ownerModalClose).click();
      guard.assertClean();
    });

    test.describe('Mobile 3D Card Containment', () => {
      test.use({ viewport: VIEWPORTS.mobile, hasTouch: true, isMobile: true });

      test('T2-F03-04: All CSS 3D cards fit within 390px mobile viewport without edge bleed', async ({
        page,
      }) => {
        const guard = attachErrorGuards(page);
        await page.goto('/');

        const cards = page.locator(SELECTORS.card3d);
        const count = await cards.count();
        expect(count).toBeGreaterThanOrEqual(1);

        for (let i = 0; i < count; i++) {
          const card = cards.nth(i);
          if (await card.isVisible()) {
            const box = (await card.boundingBox())!;
            expect(box.x).toBeGreaterThanOrEqual(-1);
            expect(box.x + box.width).toBeLessThanOrEqual(VIEWPORTS.mobile.width + 1);
          }
        }
        guard.assertClean();
      });
    });

    test('T2-F03-05: 3D cards stay visible with valid 3D context across theme and language toggles', async ({
      page,
    }) => {
      await page.setViewportSize(VIEWPORTS.desktop);
      const guard = attachErrorGuards(page);
      await page.goto('/');

      const card = page.locator(SELECTORS.card3d).first();
      await card.scrollIntoViewIfNeeded();
      await setTheme(page, 'dark');
      await setLanguage(page, 'en');
      await expect(card).toBeVisible();
      const valid = await card.evaluate((el) => {
        const cs = getComputedStyle(el);
        const parentCs = el.parentElement ? getComputedStyle(el.parentElement) : null;
        return (
          cs.transformStyle === 'preserve-3d' ||
          cs.perspective !== 'none' ||
          (parentCs !== null &&
            (parentCs.perspective !== 'none' || parentCs.transformStyle === 'preserve-3d'))
        );
      });
      expect(valid).toBe(true);
      guard.assertClean();
    });
  });

  test.describe('F04 Boundaries: Light / Dark Theme Toggle', () => {
    test('T2-F04-01: Corrupted localStorage site_theme recovers cleanly to light or dark', async ({
      page,
    }) => {
      const guard = attachErrorGuards(page);
      await page.addInitScript(() => {
        if (!sessionStorage.getItem('__corrupt_theme_seeded')) {
          localStorage.setItem('site_theme', 'invalid-neon');
          sessionStorage.setItem('__corrupt_theme_seeded', '1');
        }
      });
      await page.goto('/');

      const theme = await page.locator('html').getAttribute('data-theme');
      expect(['light', 'dark']).toContain(theme);
      await setTheme(page, theme === 'dark' ? 'light' : 'dark');
      guard.assertClean();
    });

    test('T2-F04-02: Pre-seeded localStorage site_theme=dark is respected immediately on load', async ({
      page,
    }) => {
      const guard = attachErrorGuards(page);
      await page.addInitScript(() => {
        localStorage.setItem('site_theme', 'dark');
      });
      await page.goto('/');

      await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
      guard.assertClean();
    });

    test('T2-F04-03: Five consecutive theme toggle clicks land on flipped theme and sync storage', async ({
      page,
    }) => {
      const guard = attachErrorGuards(page);
      await page.goto('/');

      const html = page.locator('html');
      const initial = await html.getAttribute('data-theme');
      const expected = initial === 'dark' ? 'light' : 'dark';
      const toggle = page.locator(SELECTORS.themeToggle).first();

      for (let i = 0; i < 5; i++) {
        await toggle.click();
      }
      await expect(html).toHaveAttribute('data-theme', expected);
      expect(await page.evaluate(() => localStorage.getItem('site_theme'))).toBe(expected);
      guard.assertClean();
    });

    test('T2-F04-04: Theme toggle preserves active language and approximate scroll position', async ({
      page,
    }) => {
      await page.setViewportSize(VIEWPORTS.desktop);
      const guard = attachErrorGuards(page);
      await page.goto('/');

      await setLanguage(page, 'en');
      await page.locator(SELECTORS.resumeSection).scrollIntoViewIfNeeded();
      const yBefore = await page.evaluate(() => window.scrollY);

      const initialTheme = await page.locator('html').getAttribute('data-theme');
      await setTheme(page, initialTheme === 'dark' ? 'light' : 'dark');

      await expect(page.locator('html')).toHaveAttribute('lang', 'en');
      expect(await page.evaluate(() => localStorage.getItem('site_lang'))).toBe('en');
      const yAfter = await page.evaluate(() => window.scrollY);
      expect(Math.abs(yAfter - yBefore)).toBeLessThan(200);
      guard.assertClean();
    });

    test('T2-F04-05: Computed text color differs from background color in both light and dark modes', async ({
      page,
    }) => {
      const guard = attachErrorGuards(page);
      await page.goto('/');

      for (const theme of ['light', 'dark'] as const) {
        await setTheme(page, theme);
        const colors = await page.evaluate(() => {
          const bodyCs = getComputedStyle(document.body);
          const aboutEl = document.querySelector('#about');
          const aboutCs = aboutEl ? getComputedStyle(aboutEl) : bodyCs;
          return {
            bodyBg: bodyCs.backgroundColor,
            bodyColor: bodyCs.color,
            aboutColor: aboutCs.color,
          };
        });
        expect(colors.bodyColor).not.toBe(colors.bodyBg);
        expect(colors.aboutColor).not.toBe(colors.bodyBg);
      }
      guard.assertClean();
    });
  });

  test.describe('F05 Boundaries: UZ / EN Bilingual Switcher', () => {
    test('T2-F05-01: Corrupted localStorage site_lang recovers cleanly with zero i18n leaks', async ({
      page,
    }) => {
      const guard = attachErrorGuards(page);
      await page.addInitScript(() => {
        if (!sessionStorage.getItem('__corrupt_lang_seeded')) {
          localStorage.setItem('site_lang', 'xx-invalid');
          sessionStorage.setItem('__corrupt_lang_seeded', '1');
        }
      });
      await page.goto('/');

      const lang = await page.locator('html').getAttribute('lang');
      expect(['uz', 'en']).toContain(lang);
      expect(await page.locator('body').innerText()).not.toMatch(I18N_ARTIFACT_REGEX);
      guard.assertClean();
    });

    test('T2-F05-02: Clicking already-active language button is idempotent', async ({ page }) => {
      const guard = attachErrorGuards(page);
      await page.goto('/');

      await setLanguage(page, 'uz');
      await page.locator(SELECTORS.langUz).first().click();
      await expect(page.locator('html')).toHaveAttribute('lang', 'uz');
      expect(await page.evaluate(() => localStorage.getItem('site_lang'))).toBe('uz');
      guard.assertClean();
    });

    test('T2-F05-03: Switching language updates modal/error copy cleanly without crash', async ({
      page,
    }) => {
      const guard = attachErrorGuards(page);
      await page.goto('/');
      await setLanguage(page, 'uz');

      await openOwnerModal(page);
      await page.locator(SELECTORS.ownerPinInput).fill('wrong-pin');
      await guard.allowHttpStatuses([401], async () => {
        await page.locator(SELECTORS.ownerLoginSubmit).click();
        await expect(page.locator(SELECTORS.ownerAuthError)).toBeVisible();
      });
      const uzModalText = normalizeText(await page.locator(SELECTORS.ownerAuthModal).innerText());

      // If modal backdrop blocks header click, close -> switch -> reopen cleanly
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

      const enModalText = normalizeText(await page.locator(SELECTORS.ownerAuthModal).innerText());
      expect(enModalText).not.toBe(uzModalText);
      expect(enModalText).not.toMatch(I18N_ARTIFACT_REGEX);
      guard.assertClean();
    });

    test('T2-F05-04: Language switching preserves active dark theme setting', async ({ page }) => {
      const guard = attachErrorGuards(page);
      await page.goto('/');

      await setTheme(page, 'dark');
      await setLanguage(page, 'en');
      await setLanguage(page, 'uz');
      await setLanguage(page, 'en');

      await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
      expect(await page.evaluate(() => localStorage.getItem('site_theme'))).toBe('dark');
      guard.assertClean();
    });

    test('T2-F05-05: Rapid language switching settles cleanly on final Uzbek text', async ({
      page,
    }) => {
      const guard = attachErrorGuards(page);
      await page.goto('/');

      await page.locator(SELECTORS.langEn).first().click();
      await page.locator(SELECTORS.langUz).first().click();
      await page.locator(SELECTORS.langEn).first().click();
      await page.locator(SELECTORS.langUz).first().click();

      await expect(page.locator('html')).toHaveAttribute('lang', 'uz');
      const bodyText = normalizeText(await page.locator('body').innerText());
      expect(bodyText).toContain('Hurmatli Dong-Eun Academy jamoasi');
      expect(bodyText).not.toMatch(I18N_ARTIFACT_REGEX);
      guard.assertClean();
    });
  });

  test.describe('F06 Boundaries: Identity & Portrait Photo', () => {
    test('T2-F06-01: Portrait renders with non-collapsed dimensions on desktop and mobile', async ({
      page,
    }) => {
      const guard = attachErrorGuards(page);
      for (const vp of [VIEWPORTS.desktop, VIEWPORTS.mobile]) {
        await page.setViewportSize(vp);
        await page.goto('/');
        const img = page.locator(SELECTORS.portraitImage);
        await expect(img).toBeVisible();
        const box = (await img.boundingBox())!;
        expect(box.width).toBeGreaterThanOrEqual(80);
        expect(box.height).toBeGreaterThanOrEqual(80);
        expect(box.width).toBeLessThanOrEqual(vp.width);
      }
      guard.assertClean();
    });

    test('T2-F06-02: Portrait image has descriptive accessible alt attribute', async ({ page }) => {
      const guard = attachErrorGuards(page);
      await page.goto('/');

      const alt = normalizeText(
        (await page.locator(SELECTORS.portraitImage).getAttribute('alt')) ?? '',
      );
      expect(alt.length).toBeGreaterThan(3);
      expect(alt).toMatch(/(?:Otabek|To'ychiyev)/i);
      guard.assertClean();
    });

    test('T2-F06-03: Portrait remains loaded (360x480) across theme and language switches', async ({
      page,
    }) => {
      const guard = attachErrorGuards(page);
      await page.goto('/');

      await setTheme(page, 'dark');
      await setLanguage(page, 'en');
      await setTheme(page, 'light');
      await setLanguage(page, 'uz');

      const props = await page.locator(SELECTORS.portraitImage).evaluate((el) => {
        const img = el as HTMLImageElement;
        return {
          complete: img.complete,
          naturalWidth: img.naturalWidth,
          naturalHeight: img.naturalHeight,
        };
      });
      expect(props).toEqual({ complete: true, naturalWidth: 360, naturalHeight: 480 });
      guard.assertClean();
    });

    test('T2-F06-04: Owner name matches cleanly regardless of U+2019 vs U+0027 apostrophe', async ({
      page,
    }) => {
      const guard = attachErrorGuards(page);
      await page.goto('/');

      const rawText = await page.locator('body').innerText();
      expect(normalizeText(rawText)).toContain("To'ychiyev");
      expect(rawText).toMatch(MATCHERS.toychiyev);
      guard.assertClean();
    });

    test('T2-F06-05: HEAD /images/otabek-portrait.jpg returns 200 JPEG (not placeholder)', async ({
      request,
    }) => {
      const headRes = await request.head('/images/otabek-portrait.jpg');
      expect(headRes.status()).toBe(200);
      expect(headRes.headers()['content-type']).toMatch(/image\/jpeg/i);
    });
  });

  test.describe('F07 Boundaries: About Me Section', () => {
    test('T2-F07-01: UZ -> EN -> UZ round trip retains all #about quantitative facts', async ({
      page,
    }) => {
      const guard = attachErrorGuards(page);
      await page.goto('/');

      await setLanguage(page, 'uz');
      await setLanguage(page, 'en');
      await setLanguage(page, 'uz');

      const text = normalizeText(await page.locator(SELECTORS.aboutSection).innerText());
      for (const pattern of [
        /4/,
        MATCHERS.topik4,
        /100/,
        /25%/,
        /30/,
        /2026\.06\.03/,
        /2/,
      ]) {
        expect(text).toMatch(pattern);
      }
      guard.assertClean();
    });

    test('T2-F07-02: Apostrophe normalization handles mixed U+2019 and U+0027 in #about', async ({
      page,
    }) => {
      const guard = attachErrorGuards(page);
      await page.goto('/');
      await setLanguage(page, 'uz');

      const normalized = normalizeText(await page.locator(SELECTORS.aboutSection).innerText());
      expect(normalized).toMatch(/o'q|o'quvchi|o'rgat/i);
      expect(normalized).toMatch(/Najot Ta'lim/i);
      guard.assertClean();
    });

    test('T2-F07-03: Orthography tolerance matches source PDF or corrected Uzbek spellings in #about', async ({
      page,
    }) => {
      const guard = attachErrorGuards(page);
      await page.goto('/');
      await setLanguage(page, 'uz');

      const normalized = normalizeText(await page.locator(SELECTORS.aboutSection).innerText());
      expect(normalized).toMatch(ORTHO_PATTERNS.bilimini);
      expect(normalized).toMatch(ORTHO_PATTERNS.tahlil);
      expect(normalized).toMatch(ORTHO_PATTERNS.fullstack);
      guard.assertClean();
    });

    test('T2-F07-04: #about consistently states 4 years experience (never overwritten with 3 years)', async ({
      page,
    }) => {
      const guard = attachErrorGuards(page);
      await page.goto('/');

      for (const lang of ['uz', 'en'] as const) {
        await setLanguage(page, lang);
        const text = normalizeText(await page.locator(SELECTORS.aboutSection).innerText());
        expect(text).toMatch(lang === 'uz' ? /4\s*yil/i : /4\s*years?/i);
        expect(text).not.toMatch(/3\s*(?:yil|years?)/i);
      }
      guard.assertClean();
    });

    test.describe('Mobile About Overflow', () => {
      test.use({ viewport: VIEWPORTS.mobile, hasTouch: true, isMobile: true });

      test('T2-F07-05: #about fits cleanly inside 390x844 without clipping or overflow', async ({
        page,
      }) => {
        const guard = attachErrorGuards(page);
        await page.goto('/');

        const about = page.locator(SELECTORS.aboutSection);
        const box = (await about.boundingBox())!;
        expect(box.x + box.width).toBeLessThanOrEqual(VIEWPORTS.mobile.width + 1);
        await assertNoHorizontalOverflow(page);
        guard.assertClean();
      });
    });
  });

  test.describe('F08 Boundaries: Resume Section', () => {
    test('T2-F08-01: Osiyo Academy end date matches 2025.10.4 or 2025.10.04 in UZ and EN', async ({
      page,
    }) => {
      const guard = attachErrorGuards(page);
      await page.goto('/');

      for (const lang of ['uz', 'en'] as const) {
        await setLanguage(page, lang);
        const text = normalizeText(await page.locator(SELECTORS.resumeSection).innerText());
        expect(text).toMatch(ORTHO_PATTERNS.osiyoEndDate);
      }
      guard.assertClean();
    });

    test('T2-F08-02: Resume tolerates Hozirgach/Hozirgacha and Fulstack/Fullstack orthography', async ({
      page,
    }) => {
      const guard = attachErrorGuards(page);
      await page.goto('/');
      await setLanguage(page, 'uz');

      const uzText = normalizeText(await page.locator(SELECTORS.resumeSection).innerText());
      expect(uzText).toMatch(/Hozirgacha?/i);
      expect(uzText).toMatch(ORTHO_PATTERNS.fullstack);
      guard.assertClean();
    });

    test('T2-F08-03: Language proficiency ordering strictly satisfies Uzbek > Korean', async ({
      page,
    }) => {
      const guard = attachErrorGuards(page);
      await page.goto('/');

      const resume = page.locator(SELECTORS.resumeSection);
      const text = normalizeText(await resume.innerText());
      const uzMatch = text.match(/(?:Uzbek|O'zbek)[^0-9%]{0,40}(\d{2})(?:\.\d+)?\s*%/i);
      const koMatch = text.match(/(?:Korean|Koreys)[^0-9%]{0,40}(\d{2})(?:\.\d+)?\s*%/i);

      if (uzMatch && koMatch) {
        expect(Number(uzMatch[1])).toBeGreaterThan(Number(koMatch[1]));
      } else {
        const widths = await resume.evaluate((el) => {
          const bars = Array.from(el.querySelectorAll('[aria-valuenow], [style*="width"]'));
          return bars.map((b) => {
            const val = b.getAttribute('aria-valuenow');
            if (val) return Number(val);
            return b.getBoundingClientRect().width;
          });
        });
        expect(widths.length).toBeGreaterThanOrEqual(2);
        expect(widths[0]).toBeGreaterThan(widths[1]);
      }
      guard.assertClean();
    });

    test('T2-F08-04: All 6 skills remain simultaneously present across UZ and EN', async ({
      page,
    }) => {
      const guard = attachErrorGuards(page);
      await page.goto('/');

      await setLanguage(page, 'uz');
      const uz = normalizeText(await page.locator(SELECTORS.resumeSection).innerText());
      expect(uz).toMatch(/Jamoa bilan ishlash/i);
      expect(uz).toMatch(/Yetakchilik/i);
      expect(uz).toMatch(MATCHERS.topik4);
      expect(uz).toMatch(ORTHO_PATTERNS.creative);
      expect(uz).toMatch(/Mock testlar o'tkazish/i);
      expect(uz).toMatch(/Mustaqil\s+ta[xh]lil/i);

      await setLanguage(page, 'en');
      const en = normalizeText(await page.locator(SELECTORS.resumeSection).innerText());
      expect(en).toMatch(/Teamwork/i);
      expect(en).toMatch(/Leadership/i);
      expect(en).toMatch(MATCHERS.topik4);
      expect(en).toMatch(/Creative\s*Thinking/i);
      expect(en).toMatch(/Mock\s*Tests?/i);
      expect(en).toMatch(/Independent\s*Analysis/i);
      guard.assertClean();
    });

    test.describe('Mobile Resume Layout', () => {
      test.use({ viewport: VIEWPORTS.mobile, hasTouch: true, isMobile: true });

      test('T2-F08-05: Multi-column resume cards stack cleanly on 390x844 without overflow', async ({
        page,
      }) => {
        const guard = attachErrorGuards(page);
        await page.goto('/');

        const resumeBox = (await page.locator(SELECTORS.resumeSection).boundingBox())!;
        expect(resumeBox.x + resumeBox.width).toBeLessThanOrEqual(VIEWPORTS.mobile.width + 1);
        await assertNoHorizontalOverflow(page);
        guard.assertClean();
      });
    });

    test('T2-F08-06: Exact date 2026.06.03 is preserved across UZ <-> EN switching', async ({
      page,
    }) => {
      const guard = attachErrorGuards(page);
      await page.goto('/');

      for (const lang of ['uz', 'en', 'uz'] as const) {
        await setLanguage(page, lang);
        const text = normalizeText(await page.locator(SELECTORS.resumeSection).innerText());
        expect(text).toContain('2026.06.03');
      }
      guard.assertClean();
    });
  });

  test.describe('F09 Boundaries: Cover Letter Section', () => {
    test('T2-F09-01: Cover letter keeps 3+ years experience distinct from Resume 4 years', async ({
      page,
    }) => {
      const guard = attachErrorGuards(page);
      await page.goto('/');

      await setLanguage(page, 'uz');
      const uzText = normalizeText(await page.locator(SELECTORS.coverLetterSection).innerText());
      expect(uzText).toMatch(/3 yildan ortiq/i);
      expect(uzText).not.toMatch(/4 yillik/i);

      await setLanguage(page, 'en');
      const enText = normalizeText(await page.locator(SELECTORS.coverLetterSection).innerText());
      expect(enText).toMatch(/(?:over|more than)\s*3\s*years|3\+\s*years/i);
      guard.assertClean();
    });

    test('T2-F09-02: Mixed apostrophe encoding in cover letter normalizes cleanly', async ({
      page,
    }) => {
      const guard = attachErrorGuards(page);
      await page.goto('/');
      await setLanguage(page, 'uz');

      const normalized = normalizeText(
        await page.locator(SELECTORS.coverLetterSection).innerText(),
      );
      expect(normalized).toContain("Osiyo Academy'da");
      expect(normalized).toContain("o'quvchi");
      guard.assertClean();
    });

    test('T2-F09-03: Cover letter renders full multi-paragraph letter (not a short summary)', async ({
      page,
    }) => {
      const guard = attachErrorGuards(page);
      await page.goto('/');

      for (const lang of ['uz', 'en'] as const) {
        await setLanguage(page, lang);
        const text = normalizeText(await page.locator(SELECTORS.coverLetterSection).innerText());
        expect(text.length).toBeGreaterThanOrEqual(400);
      }
      guard.assertClean();
    });

    test('T2-F09-04: Cover letter orthography preserves tahlil/Fullstack across languages', async ({
      page,
    }) => {
      const guard = attachErrorGuards(page);
      await page.goto('/');

      await setLanguage(page, 'uz');
      const uz = normalizeText(await page.locator(SELECTORS.coverLetterSection).innerText());
      expect(uz).toMatch(ORTHO_PATTERNS.tahlil);
      expect(uz).toMatch(ORTHO_PATTERNS.fullstack);

      await setLanguage(page, 'en');
      const en = normalizeText(await page.locator(SELECTORS.coverLetterSection).innerText());
      expect(en).toMatch(/analy(?:sis|ze|sing)/i);
      expect(en).toMatch(/Fullstack/i);
      guard.assertClean();
    });

    test.describe('Mobile Cover Letter Readability', () => {
      test.use({ viewport: VIEWPORTS.mobile, hasTouch: true, isMobile: true });

      test('T2-F09-05: Cover letter section and download button fit inside 390x844 cleanly', async ({
        page,
      }) => {
        const guard = attachErrorGuards(page);
        await page.goto('/');

        const sectionBox = (await page.locator(SELECTORS.coverLetterSection).boundingBox())!;
        const btnBox = (await page.locator(SELECTORS.downloadCoverLetterBtn).boundingBox())!;
        expect(sectionBox.x + sectionBox.width).toBeLessThanOrEqual(VIEWPORTS.mobile.width + 1);
        expect(btnBox.x + btnBox.width).toBeLessThanOrEqual(VIEWPORTS.mobile.width + 1);
        await assertNoHorizontalOverflow(page);
        guard.assertClean();
      });
    });
  });

  test.describe('F10 Boundaries: Contact & Social Links', () => {
    test('T2-F10-01: Contact hrefs and handles remain invariant across UZ <-> EN switches', async ({
      page,
    }) => {
      const guard = attachErrorGuards(page);
      await page.goto('/');

      for (const lang of ['uz', 'en', 'uz'] as const) {
        await setLanguage(page, lang);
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
      }
      guard.assertClean();
    });

    test('T2-F10-02: External social links use https:// and safe target=_blank rel=noopener', async ({
      page,
    }) => {
      const guard = attachErrorGuards(page);
      await page.goto('/');

      for (const sel of [
        SELECTORS.contactTelegram,
        SELECTORS.contactInstagram,
        SELECTORS.contactGithub,
      ]) {
        const el = page.locator(sel);
        const href = (await el.getAttribute('href')) ?? '';
        expect(href.startsWith('https://')).toBe(true);
        const target = await el.getAttribute('target');
        if (target === '_blank') {
          expect((await el.getAttribute('rel')) ?? '').toMatch(/noopener/i);
        }
      }
      guard.assertClean();
    });

    test('T2-F10-03: Phone tel: and email mailto: URIs contain no illegal whitespace or dashes', async ({
      page,
    }) => {
      const guard = attachErrorGuards(page);
      await page.goto('/');

      const emailHref = (await page.locator(SELECTORS.contactEmail).getAttribute('href')) ?? '';
      const phoneHref = (await page.locator(SELECTORS.contactPhone).getAttribute('href')) ?? '';
      expect(emailHref).toBe(EXPECTED_CONTACTS.emailHref);
      expect(emailHref).not.toMatch(/\s/);
      expect(phoneHref).toBe(EXPECTED_CONTACTS.phoneHref);
      expect(phoneHref).not.toMatch(/[\s-]/);
      guard.assertClean();
    });

    test('T2-F10-04: Location normalizes apostrophe variants to Fargona tumani Guzar MFY', async ({
      page,
    }) => {
      const guard = attachErrorGuards(page);
      await page.goto('/');

      const raw = await page.locator(SELECTORS.contactLocation).innerText();
      expect(raw).toMatch(MATCHERS.fargona);
      expect(normalizeText(raw)).toContain(EXPECTED_CONTACTS.locationText);
      guard.assertClean();
    });

    test.describe('Mobile Contact Tap Targets', () => {
      test.use({ viewport: VIEWPORTS.mobile, hasTouch: true, isMobile: true });

      test('T2-F10-05: All 6 contact elements are visible with >= 24px height on mobile', async ({
        page,
      }) => {
        const guard = attachErrorGuards(page);
        await page.goto('/');

        for (const sel of [
          SELECTORS.contactTelegram,
          SELECTORS.contactInstagram,
          SELECTORS.contactGithub,
          SELECTORS.contactEmail,
          SELECTORS.contactPhone,
          SELECTORS.contactLocation,
        ]) {
          const el = page.locator(sel);
          await el.scrollIntoViewIfNeeded();
          await expect(el).toBeVisible();
          const box = (await el.boundingBox())!;
          expect(box.height).toBeGreaterThanOrEqual(24);
          expect(box.x + box.width).toBeLessThanOrEqual(VIEWPORTS.mobile.width + 1);
        }
        guard.assertClean();
      });
    });
  });

  test.describe('F11 Boundaries: Owner Auth UI & Locked Controls', () => {
    test('T2-F11-01: Empty and whitespace-only PIN submissions do not authenticate', async ({
      page,
    }) => {
      const guard = attachErrorGuards(page);
      await page.goto('/');

      await openOwnerModal(page);
      for (const blank of ['', '   ']) {
        await page.locator(SELECTORS.ownerPinInput).fill(blank);
        await guard.allowHttpStatuses([401], async () => {
          await page.locator(SELECTORS.ownerLoginSubmit).click();
        });
        const statusRes = await page.request.get('/api/auth/status');
        expect(await statusRes.json()).toEqual({ authenticated: false });
        await expect(page.locator(SELECTORS.ownerAuthModal)).toBeVisible();
      }
      guard.assertClean();
    });

    test('T2-F11-02: Modal closes via close button and Escape key without triggering downloads', async ({
      page,
    }) => {
      const guard = attachErrorGuards(page);
      await page.goto('/');

      let downloadTriggered = false;
      page.on('download', () => {
        downloadTriggered = true;
      });

      await openOwnerModal(page);
      await page.locator(SELECTORS.ownerModalClose).click();
      await expect(page.locator(SELECTORS.ownerAuthModal)).toBeHidden();

      await page.locator(SELECTORS.downloadCoverLetterBtn).click();
      await expect(page.locator(SELECTORS.ownerAuthModal)).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(page.locator(SELECTORS.ownerAuthModal)).toBeHidden();
      expect(downloadTriggered).toBe(false);
      guard.assertClean();
    });

    test('T2-F11-03: Owner PIN input strictly enforces type=password masking', async ({ page }) => {
      const guard = attachErrorGuards(page);
      await page.goto('/');

      await openOwnerModal(page);
      await expect(page.locator(SELECTORS.ownerPinInput)).toHaveAttribute('type', 'password');
      guard.assertClean();
    });

    test('T2-F11-04: Authenticated UI state persists across page reload', async ({ page }) => {
      const guard = attachErrorGuards(page);
      await page.goto('/');

      await loginViaModal(page, getOwnerCredential());
      await page.reload();

      await capturePdfDownload(
        page,
        page.locator(SELECTORS.downloadResumeBtn),
        EXPECTED_FILENAMES.resume,
      );
      guard.assertClean();
    });

    test('T2-F11-05: Post-logout reload remains locked and re-prompts auth modal', async ({
      page,
    }) => {
      const guard = attachErrorGuards(page);
      await page.goto('/');

      await loginViaModal(page, getOwnerCredential());
      await logoutViaUi(page);
      await page.reload();

      await page.locator(SELECTORS.downloadCoverLetterBtn).click();
      await expect(page.locator(SELECTORS.ownerAuthModal)).toBeVisible();
      guard.assertClean();
    });

    test('T2-F11-06: Clicking locked download opens modal and unlocks PDF download after valid PIN', async ({
      page,
    }) => {
      const guard = attachErrorGuards(page);
      await page.goto('/');

      await page.locator(SELECTORS.downloadResumeBtn).click();
      await expect(page.locator(SELECTORS.ownerAuthModal)).toBeVisible();
      await page.locator(SELECTORS.ownerPinInput).fill(getOwnerCredential());

      const maybeDownloadPromise = page
        .waitForEvent('download', { timeout: 2_500 })
        .catch(() => null);
      await page.locator(SELECTORS.ownerLoginSubmit).click();
      await expect(page.locator(SELECTORS.ownerAuthModal)).toBeHidden();

      const autoDownload = await maybeDownloadPromise;
      if (autoDownload) {
        expect(autoDownload.suggestedFilename()).toBe(EXPECTED_FILENAMES.resume);
      } else {
        await capturePdfDownload(
          page,
          page.locator(SELECTORS.downloadResumeBtn),
          EXPECTED_FILENAMES.resume,
        );
      }
      guard.assertClean();
    });
  });

  test.describe('F12 Boundaries: Server Owner Auth API (M1 Contract)', () => {
    test('T2-F12-01: Empty, whitespace-only, missing, and non-string payloads return 401 without cookie', async ({
      request,
    }) => {
      const badPayloads: unknown[] = [
        {},
        { password: '' },
        { pin: '   ' },
        { password: 12345 },
        { pin: null },
      ];
      for (const payload of badPayloads) {
        const res = await request.post('/api/auth/login', { data: payload });
        expect(res.status(), `Expected 401 for ${JSON.stringify(payload)}`).toBe(401);
        expect(res.headers()['set-cookie']).toBeUndefined();
      }
    });

    test('T2-F12-02: Malformed JSON returns 400 and oversized >16KB JSON returns 413 without cookie', async ({
      request,
    }) => {
      const malformedRes = await request.post('/api/auth/login', {
        headers: { 'content-type': 'application/json' },
        data: '{bad json',
      });
      expect(malformedRes.status()).toBe(400);
      expect(malformedRes.headers()['set-cookie']).toBeUndefined();

      const oversizedRes = await request.post('/api/auth/login', {
        headers: { 'content-type': 'application/json' },
        data: JSON.stringify({ password: 'x'.repeat(20_000) }),
      });
      expect(oversizedRes.status()).toBe(413);
      expect(oversizedRes.headers()['set-cookie']).toBeUndefined();
    });

    test('T2-F12-03: Forged or tampered owner_session cookies return authenticated=false', async ({
      baseURL,
      request,
    }) => {
      const targetBase = baseURL ?? 'http://127.0.0.1:3000';
      const login = await request.post('/api/auth/login', {
        data: { password: getOwnerCredential() },
      });
      const validCookie = extractSessionCookie(login.headers()['set-cookie']);
      expect(validCookie).toContain('owner_session=');
      const flippedCookie = `${validCookie.slice(0, -1)}${validCookie.endsWith('0') ? '1' : '0'}`;

      for (const cookieHeader of [
        'owner_session=forged',
        'owner_session=a.b.c',
        flippedCookie,
      ]) {
        const res = await rawHttpGet(targetBase, '/api/auth/status', { Cookie: cookieHeader });
        expect(res.statusCode).toBe(200);
        expect(JSON.parse(res.body.toString('utf8'))).toEqual({ authenticated: false });
      }
    });

    test('T2-F12-04: Leading/trailing whitespace around valid PIN succeeds (200) while wrong case fails (401)', async ({
      request,
    }) => {
      const valid = getOwnerCredential();
      const paddedRes = await request.post('/api/auth/login', {
        data: { password: ` ${valid} ` },
      });
      expect(paddedRes.status()).toBe(200);
      expect(await paddedRes.json()).toEqual({ authenticated: true });
      expect(paddedRes.headers()['set-cookie']).toContain('owner_session=');

      const wrongCaseRes = await request.post('/api/auth/login', {
        data: { password: flipAsciiCase(valid) },
      });
      expect(wrongCaseRes.status()).toBe(401);
      expect(await wrongCaseRes.json()).toEqual({
        authenticated: false,
        error: 'Invalid owner credentials',
      });
      expect(wrongCaseRes.headers()['set-cookie']).toBeUndefined();
    });

    test('T2-F12-05: GET /api/health returns 200 { ok: true } unauthenticated', async ({
      request,
    }) => {
      const res = await request.get('/api/health');
      expect(res.status()).toBe(200);
      expect(await res.json()).toEqual({ ok: true });
    });

    test('T2-F12-06: Session Set-Cookie enforces HttpOnly, Path=/, and SameSite=Lax', async ({
      request,
    }) => {
      const res = await request.post('/api/auth/login', {
        data: { password: getOwnerCredential() },
      });
      expect(res.status()).toBe(200);
      const setCookie = res.headers()['set-cookie'] ?? '';
      expect(setCookie.toLowerCase()).toContain('httponly');
      expect(setCookie.toLowerCase()).toContain('path=/');
      expect(setCookie.toLowerCase()).toContain('samesite=lax');
    });
  });

  test.describe('F13 Boundaries: Protected PDF Download Endpoints', () => {
    test('T2-F13-01: Authenticated unknown :docId returns 404 Document not found', async ({
      request,
    }) => {
      await request.post('/api/auth/login', {
        data: { password: getOwnerCredential() },
      });
      for (const docId of ['cv', 'secret']) {
        const res = await request.get(`/api/documents/${docId}/download`);
        expect(res.status()).toBe(404);
        expect(await res.json()).toEqual({ error: 'Document not found' });
      }
    });

    test('T2-F13-02: Unauthenticated unknown :docId never leaks PDF bytes', async ({
      request,
    }) => {
      const res = await request.get('/api/documents/secret/download');
      expect([401, 404]).toContain(res.status());
      expect(await res.text()).not.toContain('%PDF-');
    });

    test('T2-F13-03: Forged cookie on download endpoint returns 401 and zero PDF bytes', async ({
      baseURL,
    }) => {
      const targetBase = baseURL ?? 'http://127.0.0.1:3000';
      const res = await rawHttpGet(targetBase, '/api/documents/resume/download', {
        Cookie: 'owner_session=tampered.sig',
      });
      expect(res.statusCode).toBe(401);
      expect(res.body.toString('latin1')).not.toContain('%PDF-');
    });

    test('T2-F13-04: Disallowed HTTP methods on download endpoint return 404 or 405', async ({
      request,
    }) => {
      await request.post('/api/auth/login', {
        data: { password: getOwnerCredential() },
      });
      for (const method of ['post', 'put', 'delete'] as const) {
        const res = await request[method]('/api/documents/resume/download');
        expect([404, 405]).toContain(res.status());
        expect(await res.text()).not.toContain('%PDF-');
      }
    });

    test('T2-F13-05: Authenticated encoded traversal inside :docId is blocked with 400 or 404', async ({
      baseURL,
      request,
    }) => {
      const targetBase = baseURL ?? 'http://127.0.0.1:3000';
      const login = await request.post('/api/auth/login', {
        data: { password: getOwnerCredential() },
      });
      const cookie = extractSessionCookie(login.headers()['set-cookie']);

      for (const rawPath of [
        '/api/documents/%2e%2e%2fresume/download',
        '/api/documents/..%5cresume/download',
        '/api/documents/..%2F..%2Fpackage.json/download',
      ]) {
        const res = await rawHttpGet(targetBase, rawPath, { Cookie: cookie });
        expect([400, 404]).toContain(res.statusCode);
        expect(res.body.toString('latin1')).not.toContain('%PDF-');
      }
    });

    test('T2-F13-06: Authenticated resume and cover-letter return distinct PDF buffers', async ({
      request,
    }) => {
      await request.post('/api/auth/login', {
        data: { password: getOwnerCredential() },
      });
      const resumeBuf = await (await request.get('/api/documents/resume/download')).body();
      const coverBuf = await (await request.get('/api/documents/cover-letter/download')).body();

      expect(resumeBuf.length).toBeGreaterThan(10_000);
      expect(coverBuf.length).toBeGreaterThan(10_000);
      expect(resumeBuf.equals(coverBuf)).toBe(false);
    });
  });

  test.describe('F14 Boundaries: Static Isolation & Private Storage', () => {
    test('T2-F14-01: Case-variant static PDF probes return 404 without PDF bytes', async ({
      request,
    }) => {
      for (const path of [
        '/Resume.PDF',
        '/COVER-LETTER.PDF',
        '/Server/Private_Assets/Resume.pdf',
      ]) {
        const res = await request.get(path);
        expect(res.status()).toBe(404);
        expect((await res.body()).toString('latin1')).not.toContain('%PDF-');
      }
    });

    test('T2-F14-02: Trailing slash and query-string PDF probes return 404 without PDF bytes', async ({
      request,
    }) => {
      for (const path of ['/resume.pdf/', '/resume.pdf?download=1', '/cover-letter.pdf?v=1']) {
        const res = await request.get(path);
        expect(res.status()).toBe(404);
        expect((await res.body()).toString('latin1')).not.toContain('%PDF-');
      }
    });

    test('T2-F14-03: Double-encoded, backslash, and NUL-byte probes return 400 or 404 without PDF bytes', async ({
      baseURL,
    }) => {
      const targetBase = baseURL ?? 'http://127.0.0.1:3000';
      for (const rawPath of [
        '/%252e%252e/server/private_assets/resume.pdf',
        '/..\\server\\private_assets\\resume.pdf',
        '/resume.pdf%00.png',
        '/resume.pdf%5c',
      ]) {
        const res = await rawHttpGet(targetBase, rawPath);
        expect([400, 404]).toContain(res.statusCode);
        expect(res.body.toString('latin1')).not.toContain('%PDF-');
      }
    });

    test('T2-F14-04: /api/documents index listing routes return 404', async ({ request }) => {
      for (const path of ['/api/documents', '/api/documents/']) {
        const res = await request.get(path);
        expect(res.status()).toBe(404);
      }
    });

    test('T2-F14-05: Accept: application/pdf negotiation on / never returns PDF bytes', async ({
      request,
    }) => {
      const res = await request.get('/', {
        headers: { accept: 'application/pdf' },
      });
      expect(res.headers()['content-type'] ?? '').not.toContain('application/pdf');
      expect((await res.body()).toString('latin1')).not.toContain('%PDF-');
    });
  });

  test.describe('F15 Boundaries: Scope Exclusions & Hardening', () => {
    test('T2-F15-01: Browser navigation to /fr3-duo-control returns 404 with zero robotics content', async ({
      page,
    }) => {
      const guard = attachErrorGuards(page);
      let status: number | undefined;
      await guard.allowHttpStatuses([404], async () => {
        const res = await page.goto('/fr3-duo-control');
        status = res?.status();
      });
      expect(status).toBe(404);
      const bodyText = await page.locator('body').innerText();
      expect(bodyText).not.toMatch(/fr3[-_ ]?duo/i);
      guard.assertClean();
    });

    test('T2-F15-02: Encoded and subpath robotics exclusion variants return 404', async ({
      baseURL,
    }) => {
      const targetBase = baseURL ?? 'http://127.0.0.1:3000';
      for (const rawPath of [
        '/fr3-duo-control/',
        '/fr3-duo-control/anything',
        '/api/fr3-duo-control',
        '/fr3%2dduo%2dcontrol',
        '/fr3-duo-control%5ctest',
        '/%5cfr3-duo-control',
      ]) {
        const res = await rawHttpGet(targetBase, rawPath);
        expect(res.statusCode, `Expected 404 for ${rawPath}`).toBe(404);
      }
    });

    test('T2-F15-03: Attributes, links, titles, and meta tags contain zero excluded Figma/robotics tokens', async ({
      page,
    }) => {
      const guard = attachErrorGuards(page);
      await page.goto('/');

      for (const lang of ['uz', 'en'] as const) {
        await setLanguage(page, lang);
        const attrText = await page.evaluate(() => {
          const vals: string[] = [document.title];
          document.querySelectorAll('a[href], img[src], link[href], meta[content]').forEach((el) => {
            for (const attr of ['href', 'src', 'content']) {
              const v = el.getAttribute(attr);
              if (v) vals.push(v);
            }
          });
          return vals.join(' ');
        });
        assertNoForbiddenScopeStrings(attrText, `attributes/meta (${lang})`);
      }
      guard.assertClean();
    });

    test.describe('Extreme Narrow Mobile 320x568', () => {
      test.use({ viewport: VIEWPORTS.narrowMobile, hasTouch: true, isMobile: true });

      test('T2-F15-04: Zero horizontal overflow on 320x568 across UZ/EN and Light/Dark', async ({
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

    test.describe('Mobile Post-Interaction Error Check', () => {
      test.use({ viewport: VIEWPORTS.mobile, hasTouch: true, isMobile: true });

      test('T2-F15-05: Full mobile interaction flow incurs zero console or page errors', async ({
        page,
      }) => {
        const guard = attachErrorGuards(page);
        await page.goto('/');

        await setTheme(page, 'dark');
        await setLanguage(page, 'en');
        await setLanguage(page, 'uz');
        await openOwnerModal(page);
        await page.locator(SELECTORS.ownerModalClose).click();
        await expect(page.locator(SELECTORS.ownerAuthModal)).toBeHidden();
        guard.assertClean();
      });
    });

    test('T2-F15-06: Reloading root with query parameters boots cleanly with zero errors', async ({
      page,
    }) => {
      const guard = attachErrorGuards(page);
      const res = await page.goto('/?ref=test');
      expect(res?.status()).toBe(200);
      await expect(page.locator(SELECTORS.aboutSection)).toBeVisible();
      assertNoForbiddenScopeStrings(await page.locator('body').innerText(), 'query reload');
      guard.assertClean();
    });
  });
});
