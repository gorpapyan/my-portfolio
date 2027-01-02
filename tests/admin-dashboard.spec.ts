import { expect, test, type Page } from '@playwright/test';

const base = '/my-portfolio/';
const date = '2026-12-10T00:00:00Z';
const post = (id: number) => ({
  id: String(id), slug: 'article-' + id, title: 'Article ' + id,
  excerpt: 'A fixture article about testing and release evidence.',
  content: '## Testing notes\n\nAn example of test evidence and the checks we can reproduce locally.',
  published: id % 2 === 0, created_at: date, updated_at: date, read_time: '2 min read', image: null,
});

async function fixtures(page: Page, locale = 'en') {
  const state = { articles: Array.from({ length: 8 }, (_, i) => post(i + 1)),
    projects: [{ id: 'p1', title: 'Fixture project', description: 'Example project', featured: true, tags: ['QA'],
      created_at: date, updated_at: date, order_index: 1 }],
    writes: [] as { table: string; method: string; revision: string | null }[],
    outage: false, refuseDelete: false };
  await page.addInitScript(lang => localStorage.setItem('preferred-language', lang), locale);
  await page.route('**/auth/v1/token**', route => route.fulfill({ json: {
    access_token: 'fixture-only', refresh_token: 'local-only', expires_in: 3600, token_type: 'bearer',
    user: { id: '00000000-0000-4000-8000-000000000001', aud: 'authenticated', role: 'authenticated',
      email: 'editor@example.test', app_metadata: { portfolio_admin: true }, user_metadata: {} },
  } }));
  const flags = [
    { id: '1', flag_key: 'work_section', enabled: true, description: 'Show Work', content_type: 'section' },
    { id: '2', flag_key: 'blog_section', enabled: true, description: 'Show Notes', content_type: 'section' },
  ];
  await page.route('**/rest/v1/**', route => {
    const request = route.request();
    const url = new URL(request.url());
    const q = url.searchParams;
    const table = url.pathname.split('/').pop()!;
    const method = request.method();
    if (method !== 'GET') state.writes.push({ table, method, revision: q.get('updated_at') });
    if (table === 'blog_posts') {
      if (method === 'PATCH') {
        const item = state.articles.find(row => 'eq.' + row.id === q.get('id'));
        if (!item || (q.has('updated_at') && 'eq.' + item.updated_at !== q.get('updated_at'))) return route.fulfill({ json: [] });
        Object.assign(item, request.postDataJSON());
        return route.fulfill({ json: [{ id: item.id }] });
      }
      if (state.outage) return route.fulfill({ status: 503, json: { message: 'Fixture timeout' } });
      if (q.has('slug') && q.get('select') === 'id') return route.fulfill({ json: [] });
      return route.fulfill({ json: state.articles.filter(row => q.get('published') !== 'eq.true' || row.published) });
    }
    if (table === 'projects') {
      if (method === 'DELETE') {
        if (state.refuseDelete) return route.fulfill({ status: 409, json: { message: 'Fixture rejection' } });
        state.projects = state.projects.filter(item => 'eq.' + item.id !== q.get('id'));
        return route.fulfill({ status: 204 });
      }
      return route.fulfill({ json: state.projects });
    }
    if (table === 'feature_flags') return route.fulfill({ json: flags });
    return route.fulfill({ json: [] });
  });
  return state;
}

async function login(page: Page) {
  await page.goto(base + 'admin/login');
  await page.locator('#email').fill('editor@example.test');
  await page.locator('#password').fill('fixture-only');
  await page.locator('button[type=submit]').press('Enter');
  await expect(page).toHaveURL(base + 'admin/dashboard');
}

async function choose(page: Page, id: string) {
  await expect(page.locator('.admin-workspace')).toBeVisible();
  const menu = page.locator('.admin-menu-button');
  const scope = await menu.isVisible() ? page.locator('#admin-drawer') : page.locator('.admin-sidebar');
  if (await menu.isVisible() && !(await scope.isVisible())) await menu.press('Enter');
  const link = scope.locator(`a[href$="?section=${id}"]`);
  await expect(link).toBeVisible();
  await link.press('Enter');
}

for (const lang of ['en', 'am', 'ru']) {
  for (const width of [1440, 768, 390, 320]) {
    test(`D02 collection controls at ${width}px in ${lang}`, async ({ page }) => {
      const state = await fixtures(page, lang);
      await page.setViewportSize({ width, height: 840 });
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await login(page);
      await expect(page.locator('.admin-metric')).toHaveCount(3);
      await choose(page, 'blog');
      const records = page.locator('.admin-record');
      const search = page.locator('.admin-collection-tools input[type=search]');
      const status = page.locator('.admin-collection-tools select').first();
      const pager = page.locator('.admin-pagination');
      await expect(records).toHaveCount(5);
      await pager.locator('select').selectOption('3');
      await expect(records).toHaveCount(3);
      await pager.locator('button').last().press('Enter');
      await expect(records.first()).toContainText('Article 4');
      await status.selectOption('draft');
      await expect(records).toHaveCount(3);
      await expect(records.first()).toContainText('Article 1');
      await search.fill('article-7');
      await expect(records).toHaveCount(1);
      await expect(records).toContainText('Article 7');
      await search.fill('no such fixture');
      await expect(records).toHaveCount(0);
      await page.locator('.admin-empty button').click();
      await expect(search).toHaveValue('');
      await expect(records).toHaveCount(3);
      await expect(page.locator('.admin-workspace')).not.toContainText('[missing:');
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      expect(state.writes).toEqual([]);
    });
  }
}

test('stale article recovery retains edits and confirms leaving the editor', async ({ page }) => {
  const state = await fixtures(page);
  await login(page);
  await choose(page, 'blog');
  await page.getByRole('button', { name: 'Edit Article 1', exact: true }).click();
  const title = page.locator('#admin-article-title');
  await title.fill('Fixture draft changed locally');
  state.articles[0].updated_at = '2026-12-11T00:00:00Z';
  await page.locator('main form button[type=submit]').click();
  await expect(page.getByRole('alert').filter({ hasText: 'This article changed' })).toBeVisible();
  await expect(title).toHaveValue('Fixture draft changed locally');
  expect(state.writes).toEqual([{ table: 'blog_posts', method: 'PATCH', revision: 'eq.' + date }]);
  expect(state.articles[0].title).toBe('Article 1');
  await choose(page, 'projects');
  const dialog = page.getByRole('dialog', { name: 'Leave editor?' });
  await expect(dialog.getByRole('button', { name: 'Cancel' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(title).toHaveValue('Fixture draft changed locally');
  await choose(page, 'projects');
  await dialog.getByRole('button', { name: 'Leave editor' }).click();
  await expect(page).toHaveURL(base + 'admin/dashboard?section=projects');
  await expect(page.getByText('Fixture project', { exact: true })).toBeVisible();
});

test('project deletion supports cancel, failed retry and confirmed removal', async ({ page }) => {
  const state = await fixtures(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await login(page);
  await choose(page, 'projects');
  const button = page.getByRole('button', { name: 'Delete Fixture project' });
  await button.press('Enter');
  const dialog = page.getByRole('dialog', { name: /Fixture project/ });
  await expect(dialog.getByRole('button', { name: 'Cancel' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(button).toBeFocused();
  expect(state.writes).toHaveLength(0);
  state.refuseDelete = true;
  await button.press('Enter');
  await dialog.getByRole('button', { name: 'Delete Fixture project' }).click();
  await expect(dialog.getByRole('alert')).toContainText('confirm deletion');
  await expect(page.locator('button[aria-label="Edit Fixture project"]')).toHaveCount(1);
  state.refuseDelete = false;
  await dialog.getByRole('button', { name: 'Delete Fixture project' }).click();
  await expect(dialog).toHaveCount(0);
  await expect(page.getByText('Deleted “Fixture project”')).toBeVisible();
  expect(state.writes).toHaveLength(2);
});

test('an article list outage retries and public Notes still excludes drafts', async ({ page }) => {
  const state = await fixtures(page);
  state.outage = true;
  await login(page);
  await choose(page, 'blog');
  await expect(page.getByRole('alert').filter({ hasText: 'Couldn’t load content.' })).toBeVisible();
  state.outage = false;
  await page.locator('main').getByRole('button', { name: 'Try again' }).click();
  await expect(page.locator('.admin-record').first()).toContainText('Article 1');
  await page.goto(base + 'blog?view=articles');
  await expect(page.locator('#note-article-2')).toBeVisible();
  await expect(page.locator('#note-article-1')).toHaveCount(0);
  expect(state.writes).toEqual([]);
});

test('publication changes require explicit confirmation', async ({ page }) => {
  const state = await fixtures(page);
  await login(page);
  await choose(page, 'blog');
  await page.getByRole('button', { name: 'Edit Article 1', exact: true }).click();
  await page.locator('#published').check();
  const save = page.locator('main form button[type=submit]');
  const confirmation = page.getByRole('dialog', { name: /^Publish/ });
  await save.click();
  await expect(confirmation.getByRole('button', { name: 'Cancel' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(confirmation).toHaveCount(0);
  expect(state.writes).toEqual([]);
  await save.click();
  await confirmation.getByRole('button', { name: 'Publish Article 1' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Article saved.' })).toBeVisible();
  expect(state.articles[0].published).toBe(true);
  expect(state.writes).toHaveLength(1);
});
