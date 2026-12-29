import { expect, test } from '@playwright/test';

test('portfolio fonts load from bundled assets without Google Fonts requests', async ({ page }) => {
  const requests = new Set<string>();
  page.on('request', request => requests.add(request.url()));
  await page.route('**/rest/v1/**', route => route.fulfill({ json: [] }));
  await page.goto('/my-portfolio/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  const loaded = await page.evaluate(async () => {
    const [body, display] = await Promise.all([
      document.fonts.load('400 16px Manrope', 'Portfolio'),
      document.fonts.load('600 16px "Space Grotesk"', 'Portfolio'),
    ]);
    return [body.length, display.length];
  });
  expect(loaded.every(count => count > 0)).toBe(true);
  expect([...requests].some(url => /fonts\.(googleapis|gstatic)\.com/.test(url))).toBe(false);
  expect([...requests].some(url => new URL(url).pathname.endsWith('/fonts/manrope-v23-latin.woff2'))).toBe(true);
  expect([...requests].some(url => new URL(url).pathname.endsWith('/fonts/spacegrotesk-v22-latin.woff2'))).toBe(true);
});
