import { test, expect } from '@playwright/test';

test('an unavailable CMS leaves case studies, notes, profile and languages usable', async ({ page }) => {
  const tables = new Set<string>();
  await page.route('**/rest/v1/**', route => {
    tables.add(new URL(route.request().url()).pathname.split('/').pop()!);
    return route.fulfill({ status: 503, body: 'Service unavailable' });
  });
  await page.goto('/my-portfolio/');
  await expect(page.locator('main .study[href$="/work/checkout"]')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Engineering Notes' })).toBeVisible();
  await expect(page.locator('main')).not.toContainText('could not be loaded');
  await page.locator('button[aria-controls="site-nav"]').click();
  await page.getByRole('navigation').getByRole('link', { name: 'Work', exact: true }).click();
  await expect(page.locator('.study')).toHaveCount(4);
  await page.locator('button[aria-controls="site-nav"]').click();
  await page.locator('nav a[href$="/blog"]').click();
  await expect(page.locator('details')).toHaveCount(4);
  await page.locator('button[aria-controls="site-nav"]').click();
  await page.locator('nav a[href$="/about"]').click();
  await expect(page.locator('#experience')).toContainText('Zealous Tech');
  await page.locator('button[aria-controls="site-nav"]').click();
  await page.locator('header select').selectOption('am');
  await expect(page.locator('html')).toHaveAttribute('lang', 'hy');
  await expect(page.locator('main')).not.toContainText('[missing:');
  expect([...tables].sort()).toEqual(['feature_flags', 'translations']);
});

test('an individual project request failure keeps the featured case studies visible', async ({ page }) => {
  await page.route('**/rest/v1/**', route => {
    const path = new URL(route.request().url()).pathname;
    if (path.endsWith('/projects')) return route.fulfill({ status: 503, body: 'Unavailable' });
    return route.fulfill({ json: path.endsWith('/feature_flags')
      ? ['work_section', 'featured_projects_section'].map(flag_key => ({ flag_key, enabled: true })) : [] });
  });
  const projects = page.waitForResponse(r => new URL(r.url()).pathname.endsWith('/projects'));
  await page.goto('/my-portfolio/');
  expect((await projects).status()).toBe(503);
  await expect(page.locator('.study')).toHaveCount(1);
  await expect(page.locator('main')).not.toContainText('could not be loaded');
});
