import { expect, test } from '@playwright/test';

test('first paint exposes the bundled recruiter links before public configuration resolves', async ({ page }) => {
  let releaseFlags!: () => void;
  const delayedFlags = new Promise<void>(resolve => { releaseFlags = resolve; });
  await page.route('**/rest/v1/**', async route => {
    if (new URL(route.request().url()).pathname.endsWith('/feature_flags')) {
      await delayedFlags;
      return route.fulfill({
        json: ['work_section', 'blog_section', 'language_selector', 'case_studies_section']
          .map(flag_key => ({ flag_key, enabled: true })),
      });
    }
    return route.fulfill({ json: [] });
  });
  await page.route('https://api.github.com/**', route => route.fulfill({ json: { workflow_runs: [] } }));
  await page.goto('/my-portfolio/', { waitUntil: 'domcontentloaded' });
  const work = page.getByRole('navigation').getByRole('link', { name: 'Work', exact: true });
  const lab = page.getByRole('navigation').getByRole('link', { name: 'QA Lab', exact: true });
  try {
    await page.locator('button[aria-controls="site-nav"]').click();
    await expect(work).toBeVisible();
    await expect(page.getByRole('combobox', { name: 'Language' })).toBeVisible();
  } finally {
    releaseFlags();
  }
  await expect(work).toBeVisible();
  await lab.focus();
  await lab.press('Enter');
  await expect(page.getByRole('main')).toBeFocused();
  await expect(page.getByRole('heading', { name: 'QA Lab', exact: true })).toBeVisible();
});
