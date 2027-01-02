import { expect, test } from '@playwright/test';

const base = '/my-portfolio/';

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.route('**/rest/v1/**', route => route.fulfill({
    json: new URL(route.request().url()).pathname.endsWith('/feature_flags')
      ? ['work_section', 'blog_section', 'language_selector', 'case_studies_section']
        .map(flag_key => ({ flag_key, enabled: true }))
      : [],
  }));
  await page.route('https://api.github.com/**', route => route.fulfill({ json: { workflow_runs: [] } }));
});

for (const width of [320, 375, 768, 1024, 1440]) {
  test(`navbar stays pinned and usable at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 780 });
    await page.goto(base + 'work/checkout');
    await expect(page.locator('.case-checkout h1')).toBeVisible();
    await page.evaluate(() => document.fonts.ready.then(() => undefined));
    const header = page.locator('header.mast');
    const nav = header.getByRole('navigation');
    const menu = header.locator('button[aria-controls="site-nav"]');

    for (const scrollTo of [500, await page.evaluate(() => document.documentElement.scrollHeight)]) {
      await page.evaluate(top => window.scrollTo(0, top), scrollTo);
      await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(400);
      await expect.poll(async () => (await header.boundingBox())?.y).toBeCloseTo(0, 0);
    }

    await page.evaluate(() => window.scrollTo(0, 500));
    const beforeOpen = await page.evaluate(() => window.scrollY);
    await expect(header.locator('.mast-cta')).toHaveAttribute('href', base + 'contact');
    if (width <= 1100) {
      const box = (await menu.boundingBox())!;
      // Click the pinned control in place without Playwright's automatic scrolling.
      await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
      expect(await page.evaluate(() => window.scrollY)).toBeCloseTo(beforeOpen, 0);
      await expect(menu).toHaveAttribute('aria-expanded', 'true');
      await nav.getByRole('link', { name: 'QA Lab' }).press('Escape');
      await expect(menu).toBeFocused();
      await expect(menu).toHaveAttribute('aria-expanded', 'false');
      await expect(nav).toBeHidden();
      await menu.press('Enter');
    } else {
      await expect(menu).toHaveCount(0);
      await expect(nav).toBeInViewport();
      await expect(nav.getByRole('link', { name: 'Work' })).toHaveAttribute('aria-current', 'page');
    }

    await nav.getByRole('link', { name: 'QA Lab' }).click();
    await expect(page).toHaveURL(base + 'lab');
    await expect(page.getByRole('main')).toBeFocused();
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  });
}

test('skip link stays visible after scrolling and lands below the navbar', async ({ page, browserName }) => {
  await page.setViewportSize({ width: 375, height: 780 });
  await page.goto(base + 'work/checkout');
  await expect(page.locator('.case-checkout h1')).toBeVisible();
  const header = page.getByRole('banner');
  const skip = page.locator('.skip-link');
  await page.evaluate(() => window.scrollTo(0, 500));
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);

  await page.keyboard.press(browserName === 'webkit' && process.platform === 'darwin' ? 'Alt+Tab' : 'Tab');
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport();
  expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
  await skip.press('Enter');

  const main = page.getByRole('main');
  await expect(main).toBeFocused();
  const mastHeight = (await header.boundingBox())!.height;
  await expect.poll(async () => (await main.boundingBox())?.y).toBeGreaterThanOrEqual(mastHeight - 1);
});

test('the menu keeps links and language settings reachable on a short screen', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 340 });
  await page.goto(base);
  const menu = page.getByRole('button', { name: 'Menu', exact: true });
  await menu.press('Enter');
  const nav = page.getByRole('navigation', { name: 'Menu' });
  const language = nav.getByRole('combobox', { name: 'Language' });
  await language.scrollIntoViewIfNeeded();
  await expect(language).toBeInViewport();
  await expect(nav.getByRole('button', { name: 'Download CV' })).toBeInViewport();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});
