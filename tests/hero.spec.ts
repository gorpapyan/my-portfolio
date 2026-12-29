import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.route('**/rest/v1/**', route => route.fulfill({
    json: new URL(route.request().url()).pathname.endsWith('/feature_flags')
      ? ['work_section', 'blog_section', 'language_selector'].map(flag_key => ({ flag_key, enabled: true }))
      : [],
  }));
  await page.route('https://fonts.googleapis.com/**', route => route.abort());
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/my-portfolio/');
});

test('mobile menu opens and closes with the keyboard and restores focus', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 850 });
  const menu = page.getByRole('button', { name: 'Menu' });
  await menu.press('Enter');
  await expect(menu).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('navigation').getByRole('link', { name: 'Work', exact: true })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(menu).toBeFocused();
  await expect(page.getByRole('navigation')).toBeHidden();
});

for (const width of [375, 1280]) {
  test(`hero layout and keyboard controls at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    const model = page.locator('figure');
    const rotate = model.getByRole('button', { name: 'Rotate mountain left' });
    await expect(rotate).toBeVisible();
    const box = await rotate.boundingBox();
    expect(box?.width).toBeGreaterThanOrEqual(44);
    expect(box?.height).toBeGreaterThanOrEqual(44);
    const image = model.locator('canvas');
    const original = await image.screenshot();
    await rotate.press('Space');
    await expect.poll(async () => (await image.screenshot()).equals(original)).toBe(false);
    await model.getByRole('button', { name: 'Reset mountain view' }).click();
    await expect.poll(async () => (await image.screenshot()).equals(original)).toBe(true);
  });
}
