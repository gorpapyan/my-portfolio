import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.route('**/rest/v1/**', route => route.fulfill({ json: [] }));
});

test('the Khustup model rotates and returns to its starting view', async ({ page }) => {
  await page.goto('/my-portfolio/');
  const model = page.locator('figure').filter({ hasText: 'Mount Khustup' });
  const canvas = model.locator('canvas');
  await expect(canvas).toBeVisible();
  const initial = await canvas.screenshot();
  await model.getByRole('button', { name: 'Rotate mountain right' }).press('Enter');
  await expect.poll(async () => (await canvas.screenshot()).equals(initial)).toBe(false);
  await model.getByRole('button', { name: 'Reset mountain view' }).click();
  await expect.poll(async () => (await canvas.screenshot()).equals(initial)).toBe(true);

  await canvas.dragTo(canvas, {
    sourcePosition: { x: 100, y: 100 },
    targetPosition: { x: 220, y: 100 },
  });
  await expect.poll(async () => (await canvas.screenshot()).equals(initial)).toBe(false);
});

test('a phone can show the mountain without WebGL', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.addInitScript(() => {
    Object.defineProperty(window, 'WebGL2RenderingContext', { value: undefined });
  });
  await page.goto('/my-portfolio/');
  const poster = page.getByRole('img', { name: /stylized model of Mount Khustup/ });
  await expect(poster).toBeVisible();
  await expect(poster).toHaveCSS('opacity', '1');
  await expect.poll(() => poster.evaluate(image => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  await expect(page.getByRole('button', { name: 'Rotate mountain right' })).toHaveCount(0);
});
