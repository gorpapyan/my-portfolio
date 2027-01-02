import { expect, test, type Page } from '@playwright/test';
import { readFile } from 'node:fs/promises';

const base = process.env.RECOVERY_ROOT === '1' ? '/' : '/my-portfolio/';
const flags = ['work_section', 'blog_section', 'language_selector'];
const pathFor = (route: string) => base + route;
const recovery = (page: Page) => page.locator('.recovery-page');

async function mock(page: Page, locale: string) {
  const data = { disabled: [] as string[], configDown: false, articlesDown: false,
    reads: 0, config: 0, pause: undefined as Promise<void> | undefined };
  await page.addInitScript(lang => localStorage.setItem('preferred-language', lang), locale);
  await page.route('**/api.github.com/**', route => route.fulfill({ json: { workflow_runs: [] } }));
  await page.route('**/rest/v1/**', async route => {
    const table = new URL(route.request().url()).pathname.split('/').pop();
    if (table === 'feature_flags') {
      data.config++;
      if (data.pause) await data.pause;
      return route.fulfill(data.configDown ? { status: 503, json: { message: 'Fixture outage' } }
        : { json: flags.map(flag_key => ({ flag_key, enabled: !data.disabled.includes(flag_key) })) });
    }
    if (table === 'blog_posts') {
      data.reads++;
      return route.fulfill(data.articlesDown ? { status: 503, json: { message: 'Fixture outage' } }
        : { json: [{ id: '1', slug: 'sample', title: 'Fixture article', excerpt: 'Example', content: 'A note.',
          published: true, created_at: '2026-12-01' }] });
    }
    return route.fulfill({ json: [] });
  });
  return data;
}

async function assertState(page: Page, kind: string) {
  await expect(recovery(page)).toHaveAttribute('data-recovery', kind);
  const heading = recovery(page).getByRole('heading', { level: 1 });
  await expect(heading).toBeVisible();
  await expect.poll(() => page.title()).toContain((await heading.innerText()).trim());
  await expect(recovery(page)).not.toContainText('[missing:');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
}

for (const locale of ['en', 'am', 'ru']) {
  for (const [width, height] of [[1440, 940], [768, 1024], [390, 844], [320, 740]]) {
    test(`C05 recovery routes at ${width}px in ${locale}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.emulateMedia({ reducedMotion: 'reduce' });
      const data = await mock(page, locale);
      await page.goto(pathFor('lost-route'));
      await assertState(page, 'unknown');
      await expect(page.locator('html')).toHaveAttribute('lang', locale === 'am' ? 'hy' : locale);
      await recovery(page).locator('a[href="' + base + '"]').press('Enter');
      await expect(page).toHaveURL(new RegExp(base + '$'));

      await page.goto(pathFor('work/no-such-case'));
      await assertState(page, 'case');
      await recovery(page).locator(`a[href="${pathFor('work')}"]`).press('Enter');
      await expect(page).toHaveURL(new RegExp(pathFor('work') + '$'));
      await expect(page.locator('article.study')).toHaveCount(4);

      await page.goto(pathFor('blog/no-such-article'));
      await assertState(page, 'article');
      await recovery(page).locator(`a[href="${pathFor('blog')}"]`).press('Enter');
      await expect(page.locator('.notes-page')).toBeVisible();

      data.disabled = ['work_section'];
      await page.goto(pathFor('work/checkout'));
      await assertState(page, 'workDisabled');
      await expect(page.locator(`a[href^="${pathFor('work')}"]`)).toHaveCount(0);
      await recovery(page).locator(`a[href="${pathFor('lab')}"]`).press('Enter');
      await expect(page.locator('.qa-lab')).toBeVisible();

      data.disabled = ['blog_section'];
      const articleReads = data.reads;
      await page.goto(pathFor('blog/sample'));
      await assertState(page, 'notesDisabled');
      expect(data.reads).toBe(articleReads);
      await expect(page.locator(`a[href^="${pathFor('blog')}"]`)).toHaveCount(0);
      await expect(recovery(page).locator(`a[href="${pathFor('work')}"]`)).toBeVisible();

      data.disabled = ['work_section', 'blog_section'];
      await page.goto(pathFor('blog/sample'));
      await assertState(page, 'notesDisabled');
      await expect(recovery(page).locator(`a[href="${pathFor('lab')}"]`)).toBeVisible();
      expect(data.reads).toBe(articleReads);
    });
  }
}

test('waits for configuration before showing a disabled route or requesting article data', async ({ page }) => {
  const data = await mock(page, 'en');
  let release!: () => void;
  data.pause = new Promise<void>(resolve => { release = resolve; });
  data.disabled = ['blog_section'];
  await page.goto(pathFor('blog/sample'), { waitUntil: 'domcontentloaded' });
  await expect(page.locator('.recovery-loading [role=status]')).toBeVisible();
  expect(data.reads).toBe(0);
  await expect(page.locator('[data-recovery]')).toHaveCount(0);
  release();
  await assertState(page, 'notesDisabled');
  expect(data.reads).toBe(0);
});

test('configuration failure retries article availability and retains bundled Work', async ({ page }) => {
  const data = await mock(page, 'en');
  data.configDown = true;
  await page.goto(pathFor('blog/sample'));
  await assertState(page, 'notesCheckError');
  expect(data.reads).toBe(0);
  const attemptsBeforeRetry = data.config;
  data.configDown = false;
  await recovery(page).getByRole('button', { name: 'Try again' }).press('Enter');
  await expect(page.locator('h1')).toHaveText('Fixture article');
  expect(data.config).toBe(attemptsBeforeRetry + 1);
  expect(data.reads).toBeGreaterThan(0);

  data.configDown = true;
  await page.goto(pathFor('work'));
  await expect(page.locator('article.study')).toHaveCount(4);
  await expect(page.getByText('More projects are temporarily unavailable.')).toBeVisible();
  data.configDown = false;
  await page.getByRole('button', { name: 'Try again' }).press('Enter');
  await expect(page.getByText('More projects are temporarily unavailable.')).toHaveCount(0);
  await expect(page.locator('article.study')).toHaveCount(4);
});

test('article transport error offers retry, success and a direct Notes link', async ({ page }) => {
  const data = await mock(page, 'en');
  data.articlesDown = true;
  await page.goto(pathFor('blog/sample'));
  await assertState(page, 'articleError');
  await expect(recovery(page).locator(`a[href="${pathFor('blog')}"]`)).toBeVisible();
  const readsBeforeRetry = data.reads;
  data.articlesDown = false;
  await recovery(page).getByRole('button', { name: 'Try again' }).click();
  await expect(page.locator('h1')).toHaveText('Fixture article');
  expect(data.reads).toBe(readsBeforeRetry + 1);
});

test('GitHub Pages fallback restores the original path, query and fragment', async ({ page }) => {
  test.skip(base === '/', 'The deployment fallback belongs to /my-portfolio/.');
  await mock(page, 'en');
  const missing = pathFor('blog/missing-hosted');
  const fallback = await readFile(process.env.PW_PREVIEW === '1' ? 'dist/404.html' : 'public/404.html', 'utf8');
  await page.route(url => url.pathname === missing, route => route.fulfill({
    status: 404, contentType: 'text/html; charset=utf-8', body: fallback,
  }));
  const suffix = missing + '?view=all&source=old-link#evidence';
  await page.goto(suffix);
  await assertState(page, 'article');
  expect(new URL(page.url()).pathname + new URL(page.url()).search + new URL(page.url()).hash).toBe(suffix);
});
