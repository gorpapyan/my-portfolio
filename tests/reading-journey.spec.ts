import { expect, test, type Page } from '@playwright/test';

const base = '/my-portfolio/';
const code = 'SELECT ' + 'long_column_name, '.repeat(18) + 'id FROM test_orders;';
const posts = Array.from({ length: 12 }, (_, i) => ({
  id: String(i + 1),
  slug: i === 6 ? 'checkout-retry' : 'article-' + (i + 1),
  title: 'Study note ' + (i + 1),
  excerpt: 'A practical note about checking saved orders after a retry.',
  content: '## Expected orders\n\nThe stored count is independent of the returned ID.\n\n```sql\n' + code +
    '\n```\n\n### Compare the results\n\nReview the database and API independently.',
  created_at: '2026-12-01T00:00:00Z', published: true, read_time: '4 min',
}));

async function mock(page: Page, language: string, work = true) {
  let mode: 'ready' | 'failed' | 'empty' = 'ready';
  await page.addInitScript(lang => localStorage.setItem('preferred-language', lang), language);
  await page.route('**/rest/v1/**', route => {
    const table = new URL(route.request().url()).pathname.split('/').pop();
    if (table === 'blog_posts') {
      return mode === 'failed' ? route.fulfill({ status: 503, json: { message: 'Fixture outage' } })
        : route.fulfill({ json: mode === 'empty' ? [] : posts });
    }
    if (table === 'feature_flags') return route.fulfill({ json: [
      { flag_key: 'blog_section', enabled: true }, { flag_key: 'work_section', enabled: work },
    ] });
    return route.fulfill({ json: [] });
  });
  return (value: typeof mode) => { mode = value; };
}

for (const language of ['en', 'am', 'ru']) {
  for (const [width, height] of [[1440, 940], [768, 1024], [390, 844], [320, 740]]) {
    test(`J3 reading journey at ${width}px in ${language}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await mock(page, language);
      await page.goto(base + 'blog');
      await expect(page.locator('.featured-note')).toHaveCount(1);
      const filters = page.locator('.note-filters button');
      await filters.nth(1).click();
      await expect(page).toHaveURL(/view=field$/);
      await expect(page.locator('.notes-articles')).toHaveCount(0);
      await page.locator('.field-notes summary').first().press('Enter');
      await expect(page.locator('.field-notes details').first()).toHaveAttribute('open', '');
      await filters.nth(2).click();
      await expect(page).toHaveURL(/view=articles$/);
      await expect(page.locator('.field-notes')).toHaveCount(0);
      const card = page.locator('#note-checkout-retry');
      await card.evaluate(element => element.scrollIntoView({ block: 'center' }));
      const top = await card.evaluate(node => node.getBoundingClientRect().top);
      await card.press('Enter');
      await expect(page.locator('h1')).toHaveText('Study note 7');
      await expect(page.locator('h1')).toHaveAttribute('lang', 'en');
      const article = page.locator('.article-page');
      const toc = article.locator('.article-toc');
      await expect(toc.locator('li')).toHaveCount(2);
      if (width < 1101) await toc.getByRole('button').click();
      await toc.getByRole('link', { name: 'Compare the results' }).press('Enter');
      await expect(article.locator('h3[id]')).toBeFocused();
      await expect(article.locator('pre[tabindex="0"]')).toHaveCount(1);
      expect(await article.locator('pre').evaluate(node => node.scrollWidth > node.clientWidth)).toBe(true);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await expect(article.locator('.article-evidence a[href$="/work/checkout"]')).toBeVisible();
      await article.getByRole('switch').click();
      await expect(article.getByRole('switch')).toHaveAttribute('aria-checked', 'false');

      const related = article.locator('.article-related a').first();
      await expect(related).not.toHaveAttribute('href', /checkout-retry$/);
      await related.click();
      await expect(page.locator('h1')).toHaveText('Study note 1');
      await article.locator('.article-end a').click();
      await expect(page).toHaveURL(/\/blog\?view=articles$/);
      await expect(card).toBeFocused();
      await expect.poll(() => card.evaluate(node => node.getBoundingClientRect().top)).toBeCloseTo(top, 0);
      await card.click();
      await expect(page.locator('h1')).toHaveText('Study note 7');
      await page.goBack();
      await expect(card).toBeFocused();
      await expect(filters.nth(2)).toHaveAttribute('aria-pressed', 'true');
      await expect(page.locator('main')).not.toContainText('[missing:');
    });
  }
}

test('article outage, retry, empty list, missing article and disabled Work', async ({ page }) => {
  const mode = await mock(page, 'en', false);
  mode('failed');
  await page.goto(base + 'blog');
  await expect(page.getByText('Articles could not load.', { exact: false })).toBeVisible();
  await expect(page.locator('.field-notes details')).toHaveCount(4);
  await expect(page.locator('main a[href^="/my-portfolio/work"]')).toHaveCount(0);
  mode('empty');
  await page.getByRole('button', { name: 'Try again', exact: true }).click();
  await expect(page.getByText('No published articles yet.')).toBeVisible();

  mode('failed');
  await page.goto(base + 'blog/checkout-retry');
  const retry = page.getByRole('button', { name: 'Try again', exact: true });
  await expect(retry).toBeVisible();
  mode('ready');
  await retry.click();
  await expect(page.locator('h1')).toHaveText('Study note 7');
  await expect(page.locator('main a[href^="/my-portfolio/work"]')).toHaveCount(0);
  await expect(page.locator('.article-evidence a[href$="/lab"]')).toBeVisible();
  await page.goto(base + 'blog/missing');
  await expect(page.locator('h1')).toContainText(/not found/i);
  await page.locator('main a[href$="/blog"]').click();
  await expect(page.locator('.notes-page')).toBeVisible();
});
