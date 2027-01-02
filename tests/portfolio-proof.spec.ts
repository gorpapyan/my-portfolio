import { expect, test } from '@playwright/test';

for (const [locale, heading, roleLabel, offlineLabel] of [
  ['en', 'en', 'My contribution:', 'Offline evaluation'],
  ['am', 'hy', 'Իմ ներդրումը:', 'Անցանց գնահատում'],
  ['ru', 'ru', 'Мой вклад:', 'Офлайн-оценка'],
] as const) {
  test(`case ownership and checkout proof are visible in ${heading} at phone width`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.route('**/rest/v1/**', route => {
      if (new URL(route.request().url()).pathname.endsWith('/feature_flags')) {
        return route.fulfill({ json: ['language_selector', 'work_section', 'case_studies_section']
          .map(flag_key => ({ flag_key, enabled: true })) });
      }
      return route.fulfill({ json: [] });
    });
    await page.goto('/my-portfolio/work/');
    await page.locator('button[aria-controls="site-nav"]').click();
    await page.locator('#site-nav select').selectOption(locale);
    await expect(page.locator('html')).toHaveAttribute('lang', heading);
    const cards = page.locator('.studies .study');
    await expect(cards).toHaveCount(4);
    await expect(cards.locator('.study-ownership strong')).toHaveText(Array(4).fill(roleLabel));
    await expect(page.locator('.study-ai .stack-label')).toContainText(offlineLabel);

    await page.keyboard.press('Escape');
    await page.locator('.study-checkout').click();
    await expect(page).toHaveURL(/\/work\/checkout$/);
    const figure = page.locator('figure.checkout-proof');
    const proof = figure.getByRole('img');
    await expect(proof).toBeVisible();
    await expect.poll(() => proof.evaluate(image => (image as HTMLImageElement).naturalWidth)).toBe(527);
    await expect(proof).toHaveAttribute('alt', /SQL.*API/);
    await expect(figure.locator('figcaption')).not.toBeEmpty();
    await expect(page.locator('main a[href$="/lab"]')).toBeVisible();
    await expect(page.locator('main a[href*="finding-verification.md"]')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
}
