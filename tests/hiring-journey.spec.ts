import { expect, test, type Page } from '@playwright/test';
import { cvEditions } from '../src/content/cvEditions';
import { expectPDF, publishedFixture } from './cv-fixture';

const base = '/my-portfolio/';
const locales = [
  { lang: 'en', html: 'en', role: 'QA Automation Engineer', cv: 'Download CV', format: 'English PDF', cancel: 'Cancel', contact: 'Get in touch' },
  { lang: 'am', html: 'hy', role: 'Թեստավորման ավտոմատացման ինժեներ', cv: 'Ներբեռնել CV', format: 'PDF՝ անգլերեն', cancel: 'Չեղարկել', contact: 'Կապվել' },
  { lang: 'ru', html: 'ru', role: 'Инженер по автоматизации тестирования', cv: 'Скачать резюме', format: 'PDF на английском', cancel: 'Отмена', contact: 'Связаться' },
];
const compactEnabled = process.env.VITE_CV_COMPACT_SHA256 === undefined
  || process.env.VITE_CV_COMPACT_SHA256 === cvEditions.compact.sha256;
const scenarios = ['hosted', 'cancel', ...(compactEnabled ? ['compact'] : [])];
const flags = ['work_section', 'case_studies_section', 'language_selector', 'blog_section', 'latest_articles_section'];

async function checkPage(page: Page, html: string) {
  await expect(page.locator('html')).toHaveAttribute('lang', html);
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator('body')).not.toContainText('[missing:', { useInnerText: true });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
}

for (const [width, height] of [[1440, 940], [768, 1024], [390, 844]]) {
  for (const copy of locales) {
    for (const scenario of scenarios) {
      const recovery = scenario !== 'hosted';
      test(`J1 ${width}px ${copy.lang} · ${scenario} then Contact`, async ({ page, browserName }, testInfo) => {
        await page.setViewportSize({ width, height });
        await page.emulateMedia({ reducedMotion: 'reduce' });
        const downloads: string[] = [];
        const errors: string[] = [];
        const writes: string[] = [];
        let requests = 0;
        page.on('download', download => downloads.push(download.suggestedFilename()));
        // Firefox 162 reports the SDK's caught, non-blocking lock attempt to
        // Playwright even when the window has no error or unhandled rejection.
        // Record that exact baseline diagnostic once. Other errors still fail.
        const lock = 'Acquiring an exclusive Navigator LockManager lock "lock:sb-fixture-auth-token" immediately failed';
        let lockCount = 0;
        page.on('pageerror', error => {
          if (browserName === 'firefox' && error.message === lock && ++lockCount === 1) {
            testInfo.annotations.push({ type: 'Firefox M1.5 baseline', description: error.message });
          } else {
            errors.push(error.message);
          }
        });
        await page.addInitScript(() => {
          const events: string[] = [];
          Object.defineProperty(window, 'pilotErrors', { value: events });
          window.addEventListener('error', e => events.push(String(e.message)));
          window.addEventListener('unhandledrejection', e => events.push(String(e.reason)));
        });
        await page.route('**/rest/v1/**', route => {
          const request = route.request();
          if (request.method() === 'POST') writes.push(request.method());
          return route.fulfill({ json: new URL(request.url()).pathname.endsWith('/feature_flags')
            ? flags.map(flag_key => ({ flag_key, enabled: !recovery || flag_key !== 'work_section' })) : [] });
        });
        await page.route('**/api.emailjs.com/**', route => { writes.push('email'); return route.abort(); });
        const body = await publishedFixture();
        await page.route('**/Gor_Papyan_CV.pdf*', route => {
          requests++;
          return route.fulfill(recovery ? { status: 503 } : { contentType: 'application/pdf', body });
        });

        await page.goto(base);
        const menu = page.locator('button[aria-controls="site-nav"]');
        if (width <= 620) await menu.press('Enter');
        await page.getByRole('combobox').selectOption(copy.lang);
        if (width <= 620) await page.keyboard.press('Escape');
        const proof = base + (recovery ? 'lab' : 'work/checkout');
        const intro = page.locator('.intro');
        await expect(intro.locator('.primary')).toHaveAttribute('href', proof);
        await expect(intro.locator('.role')).toHaveText(copy.role);
        await checkPage(page, copy.html);
        await expect(intro.locator('.role')).toBeInViewport({ ratio: 1 });
        await expect(intro.locator('.primary')).toBeInViewport({ ratio: 1 });
        if (recovery) {
          await expect(page.locator('a[href*="/work"]')).toHaveCount(0);
          await page.locator('.home-profile a').press('Enter');
        } else {
          if (width <= 1100) await menu.press('Enter');
          await page.locator('header nav a[href$="/about"]').press('Enter');
        }

        const story = page.locator('.about-story');
        await expect(story.locator('.role')).toHaveText(copy.role);
        await expect(story.locator('.primary')).toHaveAttribute('href', proof);
        await checkPage(page, copy.html);
        await expect(story.locator('.primary')).toBeInViewport({ ratio: 1 });
        const cv = story.getByRole('button', { name: copy.cv });
        await expect(cv).toBeInViewport({ ratio: 1 });
        await expect(page.locator('#cv-dialog')).toHaveCount(1);
        await expect(cv).toHaveAttribute('aria-controls', 'cv-dialog');
        await expect(cv).toHaveAccessibleDescription(new RegExp(copy.format));
        const modal = page.locator('#cv-dialog');
        expect(downloads).toEqual([]);
        if (recovery) {
          await expect(page.locator('a[href*="/work"]')).toHaveCount(0);
          await cv.press('Enter');
          await expect(modal.getByRole('alert')).not.toBeEmpty();
          const alternative = modal.getByRole('button', { name: /PDF/ });
          await expect(alternative).toHaveCount(compactEnabled ? 1 : 0);
          expect(downloads).toEqual([]);
          if (scenario === 'compact') {
            const file = page.waitForEvent('download');
            await alternative.press('Enter');
            await expectPDF(await file, 'compact');
            await expect(modal).toContainText('Gor_Papyan_CV_compact_en.pdf');
            await page.keyboard.press('Escape');
          } else {
            await modal.getByRole('button', { name: copy.cancel }).press('Enter');
          }
        } else {
          const file = page.waitForEvent('download');
          await cv.press('Enter');
          await expectPDF(await file, 'hosted');
          await expect(modal.getByRole('status')).toContainText('1');
          await expect(modal).toContainText(copy.format);
          await page.keyboard.press('Escape');
        }
        await expect(cv).toBeFocused();
        await page.locator('.profile-contact a').press('Enter');
        await expect(page).toHaveURL(/\/contact$/);
        await expect(page.locator('main h1')).toHaveText(copy.contact);
        await checkPage(page, copy.html);
        await expect(page.locator('main a[href^="mailto:"]')).toHaveAttribute('href', 'mailto:gorpapyan2@gmail.com');
        await expect(page.locator('main a[href^="tel:"]')).toHaveAttribute('href', 'tel:+37498500501');
        await expect(page.locator('main a[href*="linkedin.com"]')).toHaveAttribute('href', 'https://www.linkedin.com/in/gorpapyan/');
        await expect(page.getByRole('textbox')).toHaveCount(3);
        await expect(page.locator('main button[type="submit"]')).toBeEnabled();
        expect(requests).toBe(1);
        const expected = scenario === 'compact' ? 'Gor_Papyan_CV_compact_en.pdf' : 'Gor_Papyan_CV.pdf';
        expect(downloads).toEqual(scenario === 'cancel' ? [] : [expected]);
        expect(errors).toEqual([]);
        expect(await page.evaluate(() => Reflect.get(window, 'pilotErrors'))).toEqual([]);
        if (lockCount) console.log('M1.5 Firefox diagnostic recorded', width, copy.lang, scenario);
        expect(writes).toEqual([]);
      });
    }
  }
}
