import { expect, test, type Page } from '@playwright/test';
import { portfolioCV } from '../src/lib/utils/portfolioCV';
import { cvEditions } from '../src/content/cvEditions';
import { expectPDF, publishedFixture } from './cv-fixture';

const base = '/my-portfolio/';
const endpoint = '**/Gor_Papyan_CV.pdf*';
const compactEnabled = process.env.VITE_CV_COMPACT_SHA256 === undefined
  || process.env.VITE_CV_COMPACT_SHA256 === cvEditions.compact.sha256;
const locales = [
  { lang: 'en', retry: 'Retry', cancel: 'Cancel', english: 'English PDF', compact: 'Download compact English PDF' },
  { lang: 'ru', retry: 'Повторить', cancel: 'Отмена', english: 'PDF на английском', compact: 'Скачать краткое резюме на английском (PDF)' },
  { lang: 'am', retry: 'Կրկին փորձել', cancel: 'Չեղարկել', english: 'PDF՝ անգլերեն', compact: 'Ներբեռնել համառոտ PDF-ը՝ անգլերեն' },
];

async function isolate(page: Page, lang = 'en') {
  await page.addInitScript(locale => localStorage.setItem('preferred-language', locale), lang);
  await page.route('**/rest/v1/**', route => route.fulfill({ json: [] }));
  await page.route('**/api.emailjs.com/**', route => route.abort());
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const downloads: string[] = [];
  page.on('download', file => downloads.push(file.suggestedFilename()));
  return downloads;
}

for (const [width, height] of [[1440, 940], [768, 1024], [390, 844]]) {
  for (const { lang, retry, cancel, english, compact } of locales) {
    test(`${lang} at ${width}px verifies the edition, cancellation, timeout and retry`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      const downloads = await isolate(page, lang);
      const body = await publishedFixture();
      const wrong = Buffer.from(await portfolioCV().arrayBuffer());
      const attempts = ['http', 'empty', 'truncated', 'wrong', 'timeout', 'valid'];
      let release!: () => void;
      const held = new Promise<void>(resolve => { release = resolve; });
      let requests = 0;
      await page.route(endpoint, async route => {
        const attempt = attempts[requests++];
        if (attempt === 'http') return route.fulfill({ status: 503 });
        if (attempt === 'timeout') await held;
        await route.fulfill({
          contentType: 'application/pdf',
          body: attempt === 'wrong' ? wrong : attempt === 'empty' ? Buffer.alloc(0)
            : attempt === 'truncated' ? body.subarray(0, -10) : body,
        });
      });
      await page.clock.install();
      await page.goto(base + 'about');
      const trigger = page.locator('.about-story .resume button');
      const modal = page.locator('#cv-dialog');
      await trigger.press('Enter');
      await expect(modal.getByRole('alert')).not.toBeEmpty();
      await expect(modal).toContainText(english);
      await expect(modal.getByRole('button', { name: compact })).toHaveCount(compactEnabled ? 1 : 0);
      await expect(modal.locator('h2')).toBeFocused();
      const bounds = await modal.boundingBox();
      expect(bounds!.width).toBe(width <= 620 ? width : 520);
      if (width <= 620) expect(bounds!.y + bounds!.height).toBeCloseTo(height, 0);
      await modal.getByRole('button', { name: cancel }).press('Enter');
      await expect(trigger).toBeFocused();
      for (const attempt of ['empty', 'truncated', 'wrong']) {
        await trigger.press('Enter');
        await expect(modal.getByRole('alert'), attempt).not.toBeEmpty();
        await expect(modal).not.toContainText('[missing:');
        expect(await modal.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
        await page.keyboard.press('Escape');
        await expect(trigger).toBeFocused();
      }
      await trigger.press('Enter');
      await expect.poll(() => requests).toBe(5);
      await expect(modal.getByRole('status')).not.toBeEmpty();
      await page.clock.fastForward(8001);
      await expect(modal.getByRole('alert')).toContainText('8');
      expect(downloads).toEqual([]);
      const file = page.waitForEvent('download');
      await modal.getByRole('button', { name: retry }).press('Enter');
      release();
      await expectPDF(await file, 'hosted');
      await expect(modal.getByRole('status')).toContainText('1');
      await page.keyboard.press('Escape');
      await expect(trigger).toBeFocused();
      expect(requests).toBe(6);
      expect(downloads).toEqual(['Gor_Papyan_CV.pdf']);
    });

    test(`${lang} at ${width}px keeps the menu and requires explicit consent`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      const downloads = await isolate(page, lang);
      let requests = 0;
      await page.route(endpoint, route => { requests++; return route.abort(); });
      await page.goto(base);
      if (width <= 1100) await page.locator('button[aria-controls=site-nav]').click();
      const cv = page.locator('header .resume button');
      const modal = page.locator('#cv-dialog');
      await cv.click();
      await expect(modal.getByRole('alert')).not.toBeEmpty();
      expect(downloads).toEqual([]);
      const alternative = modal.getByRole('button', { name: compact });
      if (compactEnabled) {
        const file = page.waitForEvent('download');
        await alternative.press('Enter');
        await expectPDF(await file, 'compact');
        await expect(modal).toContainText('Gor_Papyan_CV_compact_en.pdf');
      } else {
        await expect(alternative).toHaveCount(0);
      }
      await page.keyboard.press('Escape');
      await expect(cv).toBeFocused();
      if (width <= 1100) await expect(page.locator('#site-nav')).toBeVisible();
      expect(requests).toBe(1);
      expect(downloads).toEqual(compactEnabled ? ['Gor_Papyan_CV_compact_en.pdf'] : []);
    });
  }
}

test('cancel while waiting blocks late delivery and preserves footer scroll and focus', async ({ page }) => {
  const downloads = await isolate(page);
  const body = await publishedFixture();
  let release!: () => void;
  const held = new Promise<void>(resolve => { release = resolve; });
  let requests = 0;
  await page.route(endpoint, async route => {
    requests++;
    await held;
    await route.fulfill({ contentType: 'application/pdf', body });
  });
  await page.goto(base + 'about');
  // The empty flags fixture removes the demo. Measure only
  // after that layout change so the assertion isolates dialog scroll restoration.
  await expect(page.locator('.about-story .primary')).toHaveAttribute('href', base + 'lab');
  await page.evaluate(() => document.fonts.ready);
  const trigger = page.locator('footer .resume button');
  await trigger.focus();
  const scroll = await page.evaluate(() => scrollY);
  await trigger.evaluate(button => { button.click(); button.click(); });
  await expect(page.getByRole('dialog').getByRole('status')).toContainText('Checking');
  await expect.poll(() => requests).toBe(1);
  await page.keyboard.press('Escape');
  release();
  await expect(trigger).toBeFocused();
  expect(await page.evaluate(() => scrollY)).toBe(scroll);
  await trigger.press('Enter');
  await expect(page.locator('#cv-dialog')).toContainText('Download requested');
  await expect.poll(() => downloads.length).toBe(1);
  expect(requests).toBe(2);
});

test('invalid MIME type or a failed compact copy leaves Retry and Contact available', async ({ page }) => {
  const downloads = await isolate(page);
  const body = await publishedFixture();
  await page.route(endpoint, route => route.fulfill({ contentType: 'text/html', body }));
  await page.addInitScript(() => {
    // Rehearse a browser refusing to create a download URL.
    URL.createObjectURL = () => { throw new Error('private error details'); };
  });
  await page.goto(base + 'about');
  await page.locator('.profile-contact .resume button').press('Enter');
  const modal = page.locator('#cv-dialog');
  await expect(modal.getByRole('alert')).toContainText('did not match');
  if (compactEnabled) {
    await modal.getByRole('button', { name: 'Download compact English PDF' }).click();
    await expect(modal.getByRole('alert')).toContainText('could not be prepared');
    await expect(modal).not.toContainText('private error details');
  }
  await expect(modal.getByRole('button', { name: 'Retry' })).toBeEnabled();
  await modal.getByRole('link', { name: 'Contact' }).press('Enter');
  await expect(page).toHaveURL(/\/contact$/);
  await expect(modal).toBeHidden();
  expect(downloads).toEqual([]);
});

test('every Home and About entry point delivers the exact hosted edition', async ({ page }) => {
  const downloads = await isolate(page);
  const body = await publishedFixture();
  let requests = 0;
  await page.route(endpoint, route => {
    requests++;
    return route.fulfill({ contentType: 'application/pdf; charset=binary', body });
  });
  for (const [path, scope] of [['', 'header'], ['', '.home-profile'], ['', '.profile-contact'],
    ['about', '.about-story'], ['about', '.profile-contact'], ['about', 'footer']]) {
    await page.goto(base + path);
    const trigger = page.locator(scope + ' .resume button');
    const download = page.waitForEvent('download');
    await trigger.press('Enter');
    await expectPDF(await download, 'hosted');
    await page.getByRole('dialog').getByRole('button', { name: 'Close' }).press('Enter');
    await expect(trigger).toBeFocused();
  }
  expect(requests).toBe(6);
  expect(downloads).toEqual(Array(6).fill('Gor_Papyan_CV.pdf'));
});

test('recovery reflows in forced colors and keyboard focus stays in the open dialog', async ({ page, browserName }) => {
  await isolate(page, 'am');
  await page.emulateMedia({ forcedColors: 'active', reducedMotion: 'reduce' });
  await page.route(endpoint, route => route.abort());
  await page.goto(base + 'about');
  const trigger = page.locator('.about-story .resume button');
  await trigger.press('Enter');
  const modal = page.locator('#cv-dialog');
  await expect(modal.getByRole('alert')).not.toBeEmpty();
  for (const width of [621, 620, 320]) {
    await page.setViewportSize({ width, height: 510 });
    await expect(modal).toHaveCSS('width', (width > 620 ? 520 : width) + 'px');
    expect(await modal.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
    await modal.locator('h2').focus();
    await page.keyboard.press(browserName === 'webkit' && process.platform === 'darwin' ? 'Alt+Tab' : 'Tab');
    const retry = modal.getByRole('button', { name: 'Կրկին փորձել' });
    await expect(retry).toBeFocused();
    await expect(retry).toHaveCSS('outline-width', '3px');
  }
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
});
