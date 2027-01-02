import { expectPDF, publishedFixture } from './cv-fixture';
import { expect, test, type Page } from '@playwright/test';

const base = '/my-portfolio/';
const flags = ['language_selector', 'work_section', 'blog_section', 'case_studies_section', 'latest_articles_section'];

async function fixtures(page: Page, enabled = flags) {
  await page.route('**/rest/v1/**', route => route.fulfill({
    json: new URL(route.request().url()).pathname.endsWith('/feature_flags')
      ? flags.map(flag_key => ({ flag_key, enabled: enabled.includes(flag_key) }))
      : [],
  }));
  await page.route('https://api.github.com/**', route => route.fulfill({ json: { workflow_runs: [] } }));
  await page.route('**/api.emailjs.com/**', route => route.abort());
  await page.emulateMedia({ reducedMotion: 'reduce' });
}

async function checkReplay(page: Page) {
  const toggle = page.getByRole('switch', { name: 'Duplicate write' });
  const preview = page.locator('.checkout-preview');
  await expect(toggle).toBeChecked();
  await expect(preview.locator('dd')).toHaveText([/#42 → #42.*Pass/, /#42, #43.*Fail/]);
  await toggle.press('Space');
  await expect(toggle).not.toBeChecked();
  await expect(preview.locator('dd')).toHaveText([/#42 → #42.*Pass/, /#42.*Pass/]);
  await expect(preview.getByRole('status')).toContainText('Only order #42 was stored');
  await expect(preview).not.toContainText('#43');
  await expect(toggle).toBeFocused();
}

for (const [width, height] of [[1440, 940], [768, 1024], [390, 844]]) {
  test(`Home proof, notes and profile at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await fixtures(page);
    await page.goto(base);
    await expect(page.locator('.intro .primary')).toBeInViewport({ ratio: 1 });
    await expect(page.locator('.intro a[href$="/lab"]')).toBeInViewport({ ratio: 1 });
    await checkReplay(page);
    const notes = page.locator('.home-notes details');
    await expect(notes).toHaveCount(3);
    for (const note of await notes.all()) {
      await note.locator('summary').press('Enter');
      await expect(note.locator('p').first()).toBeVisible();
      await note.locator('summary').press('Space');
      await expect(note.locator('p').first()).toBeHidden();
    }
    await expect(page.locator('.case-highlights a')).toHaveCount(2);
    await expect(page.locator('.profile-contact a')).toHaveAttribute('href', base + 'contact');
    await page.locator('.home-profile a').press('Enter');
    await expect(page.locator('.about-story')).toBeVisible();
  });

  test(`About links, examples and process at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await fixtures(page);
    await page.goto(base + 'about');
    await expect(page.locator('.about-story .resume button')).toBeInViewport({ ratio: 1 });
    await page.locator('.about-index a[href="#skills"]').press('Enter');
    await expect(page.locator('#skills')).toBeFocused();
    await expect(page.locator('#skills h2')).toBeInViewport({ ratio: 1 });
    const dialog = page.getByRole('dialog');
    const examples = page.locator('.about-toolbox [aria-haspopup=dialog]');
    await expect(examples).toHaveCount(4);
    for (const [i, button] of (await examples.all()).entries()) {
      await button.press('Enter');
      await expect(dialog).toHaveAccessibleName(await button.innerText());
      await expect(dialog.getByRole('button')).toBeFocused();
      if (i % 2 === 0) await page.keyboard.press('Escape');
      else await dialog.getByRole('button').press('Enter');
      await expect(dialog).toBeHidden();
      await expect(button).toBeFocused();
    }
    await expect(page.locator('.about-path h3')).toHaveText(['Risk', 'Setup', 'Assertion', 'Result']);
    await checkReplay(page);
    await expect(page.locator('.about-path li').last()).toContainText('Only order #42 was stored');
    await page.getByRole('switch').press('Enter');
    await expect(page.locator('.about-path li').last()).toContainText('#43');
  });
}

for (const locale of ['en', 'ru', 'am']) {
  test(`${locale} fits narrow pages and sheets without horizontal scrolling`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 740 });
    await page.addInitScript(value => localStorage.setItem('preferred-language', value), locale);
    await fixtures(page);
    for (const path of ['', 'about']) {
      await page.goto(base + path);
      await expect(page.locator('main h1')).toBeVisible();
      await page.evaluate(() => document.fonts.ready);
      await expect(page.locator('main .action.primary').first()).toBeInViewport({ ratio: 1 });
      await page.getByRole('switch').press('Space');
      if (path) {
        await page.locator('.about-toolbox [aria-haspopup=dialog]').last().press('Enter');
        const sheet = page.getByRole('dialog');
        await expect(sheet).toBeVisible();
        expect(await sheet.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
      }
      await expect(page.locator('main')).not.toContainText('[missing:');
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    }
  });
}

test('hidden destinations and a missing portrait leave Lab and contact available', async ({ page }) => {
  await fixtures(page, ['language_selector']);
  await page.route('**/portrait.jpg', route => route.abort());
  for (const path of ['', 'about']) {
    await page.goto(base + path);
    const main = page.getByRole('main');
    await expect(main.locator('.action.primary').first()).toHaveAttribute('href', base + 'lab');
    await expect(main.locator('a[href*="/work"], a[href*="/blog"], .isolation-demo')).toHaveCount(0);
    await main.locator('.profile-contact a').scrollIntoViewIfNeeded();
    await expect(main.locator('.profile-portrait')).toHaveCount(0);
    await expect(main.getByRole('switch')).toBeVisible();
    await expect(main.locator('.profile-contact a')).toHaveAttribute('href', base + 'contact');
  }
});

test('a broken published portrait falls back to the bundled portrait', async ({ page }) => {
  await fixtures(page);
  await page.route('**/rest/v1/site_assets?*', route => route.fulfill({ json: [{ url: base + 'broken.png' }] }));
  await page.route('**/broken.png', route => route.abort());
  const failed = page.waitForEvent('requestfailed', request => request.url().endsWith('/broken.png'));
  await page.goto(base + 'about');
  await failed;
  const image = page.locator('.profile-portrait img');
  await expect(image).toHaveAttribute('src', base + 'portrait.jpg');
  await expect.poll(() => image.evaluate(el => (el as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
});

test('CV and Contact work before About data settles', async ({ page }) => {
  await fixtures(page);
  let release!: () => void;
  const ready = new Promise<void>(resolve => { release = resolve; });
  await page.route('**/rest/v1/feature_flags?*', async route => {
    await ready;
    await route.fallback();
  });
  const body = await publishedFixture();
  await page.route('**/Gor_Papyan_CV.pdf*', route => route.fulfill({ contentType: 'application/pdf', body }));
  await page.goto(base + 'about', { waitUntil: 'domcontentloaded' });
  try {
    const cv = page.locator('.about-story').getByRole('button', { name: 'Download CV' });
    await expect(cv).toHaveAccessibleDescription('CV · English PDF');
    const download = page.waitForEvent('download');
    await cv.press('Enter');
    await expectPDF(await download, 'hosted');
    await page.getByRole('dialog').getByRole('button', { name: 'Close' }).press('Enter');
    await expect(cv).toBeFocused();
    await expect(cv).toBeEnabled();
    await page.locator('.profile-contact a').press('Enter');
    await expect(page).toHaveURL(/\/contact$/);
  } finally {
    release();
  }
});
