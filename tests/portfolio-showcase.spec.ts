import { test, expect } from '@playwright/test';

const BASE = '/my-portfolio/';
const CASE = `${BASE}showcase/`;

test.use({
  launchOptions: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE ?
    { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE } : {},
});

test('the release evidence page is independent of backend services', async ({ page }) => {
  await page.route('**/rest/v1/**', route => route.abort());
  await page.goto(CASE);
  await expect(page.getByRole('heading', { name: 'Quality Engineering Lab.' })).toBeVisible();
  await expect(page.getByRole('link', { name: /Explore release v0.2.1/ })).toHaveAttribute(
    'href', 'https://github.com/gorpapyan/quality-engineering-lab/releases/tag/v0.2.1',
  );
  await expect(page.getByRole('link', { name: /228 Core checks passed/ })).toBeVisible();
  await expect(page.getByRole('link', { name: /8\/8 Controlled defects detected/ })).toBeVisible();
  await expect(page.getByText(/independent human calibration is pending/)).toBeVisible();
  await expect(page.getByRole('img', { name: /Framework layer diagram/ })).toBeVisible();
  await expect(page.getByRole('img', { name: /Evaluation evidence diagram/ })).toBeVisible();
  // Trigger lazy-loaded assets and verify the decoded local images.
  for (const image of await page.locator('main img').all()) {
    await image.evaluate(node => node.scrollIntoView());
    await expect.poll(() => image.evaluate(node => {
      const image = node as HTMLImageElement;
      return image.complete && image.naturalWidth > 0;
    })).toBe(true);
  }
});

for (const width of [320, 390, 1440]) {
  test(`case study does not overflow at viewport width ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(CASE);
    await expect(page.getByRole('heading', { name: 'Quality Engineering Lab.' })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await page.getByRole('link', { name: /Read the case study/ }).click();
    await expect(page).toHaveURL(/#case$/);
  });
}

test('a visitor can open the case study from the existing home page', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('preferred-language', 'en'));
  await page.route('**/rest/v1/**', route => route.fulfill({
    json: [],
    status: 200,
    headers: { 'access-control-allow-origin': '*' },
  }));
  await page.goto(BASE);
  await expect(page.getByRole('heading', { name: 'QA Automation Engineer' })).toBeVisible();
  const caseStudy = page.getByRole('link', { name: 'Explore the lab case study', exact: true }).first();
  await expect(caseStudy).toHaveAttribute('href', CASE);
  await caseStudy.click();
  await expect(page.getByRole('heading', { name: 'Quality Engineering Lab.' })).toBeVisible();
});

test('a failed translation request still offers the public case study', async ({ page }) => {
  await page.route('**/rest/v1/translations**', route => route.abort());
  await page.goto(BASE);
  const fallback = page.getByRole('link', { name: 'Explore Quality Engineering Lab' });
  await expect(fallback).toBeVisible();
  await fallback.click();
  await expect(page.getByRole('heading', { name: 'Quality Engineering Lab.' })).toBeVisible();
});
