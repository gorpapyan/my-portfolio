import { expect, test, type Browser, type Page } from '@playwright/test';
import { expectPDF, publishedFixture } from './cv-fixture';
import { documentEditorCopy } from '../src/translations/documentEditor';
import { dashboardCopy } from '../src/translations/dashboard';

test.describe.configure({ mode: 'parallel' });

const base = '/my-portfolio/';
const articleList = base + 'admin/dashboard?section=blog';
const documentRoute = base + 'admin';
const date = '2026-12-10T00:00:00Z';
const remoteDate = '2026-12-11T00:00:00Z';
const key = process.env.PW_DOCUMENT_KEY;
const fixture = {
  aboutMe: { professionalJourney: ['QA evidence · Որակ'], philosophy: ['Keep drafts private'], toolbox: ['QA'] },
  keyResults: [{ summary: 'No duplicate writes', year: 2026, metrics: { duplicates: 0, 'release / SLO': '100%' } }],
  languages: [{ name: 'Հայերեն', level: 'Native' }],
  experience: [{ role: 'QA', company: 'Fixture company', start: '2020', end: '2024', bullets: ['Evidence'], tech: ['TS'] }],
  education: [{ school: 'Fixture school', degree: 'BS', details: ['Math'] }],
  skills: { core: ['Test design'], platforms: ['Web'], tooling: ['Playwright'], soft: ['Writing'] },
  links: { 'Evidence index': 'https://example.test/evidence' },
};
const flags = [
  { id: '1', flag_key: 'work_section', enabled: true, content_type: 'section' },
  { id: '2', flag_key: 'blog_section', enabled: true, content_type: 'section' },
];
const person = 'fixture-editor@example.test';

async function setLocale(page: Page, locale: string) {
  await page.addInitScript(value => localStorage.setItem('preferred-language', value), locale);
  await page.emulateMedia({ reducedMotion: 'reduce' });
}

async function mockEditor(page: Page, locale: string) {
  await setLocale(page, locale);
  const data = { attempts: 0, refreshes: 0, editorNumber: 1, drafts: Array.from({ length: 7 }, (_, index) => ({
    id: String(index + 1), title: 'Draft note ' + (index + 1), slug: 'draft-note-' + (index + 1),
    excerpt: 'Fixture excerpt', content: 'Fixture notes and testing evidence.', published: false,
    created_at: date, updated_at: date, read_time: '2 min read', image: null,
  })), writes: [] as { revision: string | null; applied: boolean }[] };
  await page.route('**/auth/v1/token**', route => {
    if (new URL(route.request().url()).searchParams.get('grant_type') === 'refresh_token') {
      data.refreshes++;
      return route.fulfill({ status: 400, json: { code: 'refresh_token_not_found', message: 'Fixture session expired' } });
    }
    data.attempts++;
    if (route.request().postDataJSON().password === 'incorrect-fixture') {
      return route.fulfill({ status: 400, json: { code: 'invalid_credentials', message: 'Fixture rejected' } });
    }
    return route.fulfill({ json: {
      access_token: 'fixture-only', refresh_token: 'fixture-refresh', expires_in: 3600, token_type: 'bearer',
      user: { id: '00000000-0000-4000-8000-00000000000' + data.editorNumber, email: person,
        role: 'authenticated', aud: 'authenticated', app_metadata: { portfolio_admin: true }, user_metadata: {} },
    } });
  });
  await page.route('**/rest/v1/**', route => {
    const request = route.request();
    const url = new URL(request.url());
    if (url.pathname.endsWith('/feature_flags')) return route.fulfill({ json: flags });
    if (!url.pathname.endsWith('/blog_posts')) return route.fulfill({ json: [] });
    if (request.method() === 'PATCH') {
      const row = data.drafts.find(post => 'eq.' + post.id === url.searchParams.get('id'));
      const revision = url.searchParams.get('updated_at');
      const applied = Boolean(row && revision === 'eq.' + row.updated_at);
      data.writes.push({ revision, applied });
      if (!row || !applied) return route.fulfill({ json: [] });
      Object.assign(row, request.postDataJSON(), { updated_at: remoteDate });
      return route.fulfill({ json: [{ id: row.id }] });
    }
    return route.fulfill({ json: url.searchParams.has('slug') ? [] : data.drafts });
  });
  return data;
}

async function signIn(page: Page, password = 'fixture-only') {
  await page.locator('#email').fill(person);
  await page.locator('#password').fill(password);
  await page.locator('form button[type=submit]').press('Enter');
}

async function expire(page: Page) {
  await page.clock.fastForward(3610000);
  await expect(page).toHaveURL(base + 'admin/login');
  await expect(page.locator('.admin-sign-in .notice-warning')).toBeVisible();
}

async function visitor(browser: Browser, page: Page, locale: string) {
  const context = await browser.newContext({ viewport: page.viewportSize()! });
  const guest = await context.newPage();
  await setLocale(guest, locale);
  return { context, guest, origin: new URL(page.url()).origin };
}

async function unlockDocument(page: Page) {
  await page.locator('#admin-key').fill(key!);
  await page.locator('#admin-key').press('Enter');
  await expect(page.locator('.document-editor')).toBeVisible();
}

async function openJSON(page: Page) {
  const picker = page.locator('.document-compact-actions select');
  if (await picker.isVisible()) await picker.selectOption('json');
  else await page.locator('.document-nav button').last().press('Enter');
  await expect(page.locator('#about-json')).toBeVisible();
}

async function importJSON(page: Page, value: string) {
  await page.locator('#document-import').setInputFiles({
    name: 'fixture.json', mimeType: 'application/json', buffer: Buffer.from(value),
  });
}

const devices = [[1440, 940], [768, 1024], [390, 844]] as const;
for (const [lang, language] of [['en', 0], ['am', 2], ['ru', 1]] as const) {
  const doc = (id: string) => documentEditorCopy[id][language];
  const dash = (id: string) => dashboardCopy[id][language];
  for (const [width, height] of devices) {
    test(`J5 ${lang} ${width}×${height} restores a draft with its original revision and returns to the filtered page`, async ({ page, browser }) => {
      await page.setViewportSize({ width, height });
      await page.clock.install();
      const model = await mockEditor(page, lang);
      await page.goto(articleList);
      await expect(page).toHaveURL(base + 'admin/login');
      await signIn(page, 'incorrect-fixture');
      await expect(page.locator('.admin-sign-in .notice-error')).toBeVisible();
      await expect(page.locator('.admin-record')).toHaveCount(0);
      await signIn(page);
      await expect(page).toHaveURL(articleList);

      const list = page.locator('.admin-record');
      const search = page.locator('.admin-collection-tools input[type=search]');
      const filter = page.locator('.admin-collection-tools select').first();
      const pager = page.locator('.admin-pagination');
      await search.fill('draft note');
      await filter.selectOption('draft');
      const sorting = page.locator('.admin-collection-tools select').last();
      await sorting.selectOption('title');
      await pager.locator('select').selectOption('3');
      await pager.getByRole('button', { name: dash('next') }).press('Enter');
      await expect(list.first()).toContainText('Draft note 4');
      await list.first().locator('.admin-row-actions button').first().press('Enter');
      const title = page.locator('#admin-article-title');
      await title.fill('Private recovered edit 4');

      await expire(page);
      expect(model.refreshes).toBeGreaterThan(0);
      expect(model.writes).toEqual([]);
      await expect(title).toHaveCount(0);
      model.drafts[3].updated_at = remoteDate;
      model.drafts[3].title = 'Draft note 4 revised elsewhere';
      await signIn(page);
      await expect(page).toHaveURL(articleList);
      await expect(search).toHaveValue('draft note');
      await expect(filter).toHaveValue('draft');
      await expect(sorting).toHaveValue('title');
      await expect(pager.locator('select')).toHaveValue('3');
      await expect(list.first()).toContainText('Draft note 4 revised elsewhere');
      await list.first().locator('.admin-row-actions button').first().press('Enter');
      await expect(title).toHaveValue('Draft note 4 revised elsewhere');
      await page.getByRole('button', { name: doc('restore'), exact: true }).press('Enter');
      await expect(title).toHaveValue('Private recovered edit 4');
      await page.locator('main form button[type=submit]').click();
      const conflict = page.getByRole('alert').filter({ hasText: dash('conflict') });
      await expect(conflict).toBeFocused();
      await expect(conflict).toBeInViewport({ ratio: 1 });
      await expect(title).toHaveValue('Private recovered edit 4');
      expect(model.writes).toEqual([{ revision: 'eq.' + date, applied: false }]);
      expect(model.drafts[3].title).toBe('Draft note 4 revised elsewhere');
      const cancel = page.locator('main form button').filter({ hasText: /^(Cancel|Отмена|Չեղարկել)$/ }).last();
      await cancel.click();
      await page.getByRole('dialog').getByRole('button', { name: dash('discard'), exact: true }).click();
      await expect(list.first()).toContainText('Draft note 4 revised elsewhere');
      await expect(search).toHaveValue('draft note');
      await expect(filter).toHaveValue('draft');
      await list.first().locator('.admin-row-actions button').first().press('Enter');
      await expect(page.getByRole('button', { name: doc('restore'), exact: true })).toHaveCount(0);
      await title.fill('Draft note 4 saved after review');
      await page.locator('main form button[type=submit]').click();
      await expect(list.first()).toContainText('Draft note 4 saved after review');
      expect(model.writes).toEqual([
        { revision: 'eq.' + date, applied: false },
        { revision: 'eq.' + remoteDate, applied: true },
      ]);
      expect(model.drafts[3].published).toBe(false);

      const { guest, context, origin } = await visitor(browser, page, lang);
      try {
        await guest.route('**/rest/v1/**', route => {
          const url = new URL(route.request().url());
          if (url.pathname.endsWith('/feature_flags')) return route.fulfill({ json: flags });
          if (!url.pathname.endsWith('/blog_posts')) return route.fulfill({ json: [] });
          expect(url.searchParams.get('published')).toBe('eq.true');
          const published = { ...model.drafts[0], slug: 'visitor-note', title: 'Published visitor note', published: true };
          const visible = [...model.drafts, published].filter(post => post.published);
          const slug = url.searchParams.get('slug');
          return route.fulfill({ json: slug ? visible.filter(post => 'eq.' + post.slug === slug) : visible });
        });
        await guest.goto(origin + base + 'blog?view=articles');
        await expect(guest.locator('#note-visitor-note')).toBeVisible();
        await expect(guest.locator('#note-draft-note-4')).toHaveCount(0);
        await expect(guest.locator('main')).not.toContainText('Private recovered edit 4');
        await expect(guest.locator('main')).not.toContainText('Draft note 4 saved after review');
        await guest.goto(origin + base + 'blog/draft-note-4');
        await expect(guest.locator('[data-recovery="article"]')).toBeVisible();
      } finally {
        await context.close();
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    });

    test(`J6 ${lang} ${width}×${height} restores a CV draft and round-trips JSON while the public PDF stays isolated`, async ({ page, browser }) => {
      test.skip(!key, 'Run with the fixture-key production build.');
      await page.setViewportSize({ width, height });
      await page.clock.install();
      const model = await mockEditor(page, lang);
      const published = await publishedFixture();
      const { guest, context, origin } = await (async () => {
        await page.goto(documentRoute);
        return visitor(browser, page, lang);
      })();
      const persistenceCalls: string[] = [];
      await page.route('**/storage/v1/**', route => {
        persistenceCalls.push(route.request().method() + ' ' + new URL(route.request().url()).pathname);
        return route.abort();
      });
      await page.route('http://127.0.0.1:5656/**', route => {
        persistenceCalls.push(route.request().method() + ' local helper');
        return route.abort();
      });
      let downloads = 0;
      await guest.route('**/rest/v1/**', route => route.fulfill({ json: [] }));
      await guest.route('**/Gor_Papyan_CV.pdf*', route => {
        downloads++;
        return route.fulfill({ contentType: 'application/pdf', body: published });
      });
      async function downloadPublic() {
        await guest.goto(origin + base + 'about');
        const event = guest.waitForEvent('download');
        await guest.locator('.about-story .resume button').press('Enter');
        await expectPDF(await event, 'hosted');
      }
      try {
        await downloadPublic();
        await signIn(page);
        await expect(page).toHaveURL(documentRoute);
        await unlockDocument(page);
        await openJSON(page);
        const editor = page.locator('#about-json');
        const initial = await editor.inputValue();
        await importJSON(page, '{');
        await expect(page.getByText(doc('parse'), { exact: true })).toBeVisible();
        await expect(editor).toHaveValue(initial);

        await importJSON(page, JSON.stringify(fixture));
        const confirm = page.getByRole('dialog');
        await expect(confirm.getByText(doc('importReview'), { exact: true })).toBeVisible();
        await confirm.getByRole('button', { name: doc('replace'), exact: true }).click();
        const privateText = JSON.stringify({ ...fixture, aboutMe: { ...fixture.aboutMe,
          professionalJourney: ['Draft CV only · Որակ'] } }) + '\n\n';
        await editor.fill(privateText);
        await expire(page);
        expect(model.refreshes).toBeGreaterThan(0);
        await expect(editor).toHaveCount(0);
        await signIn(page);
        await expect(page).toHaveURL(documentRoute);
        await unlockDocument(page);
        await page.getByRole('button', { name: doc('restore'), exact: true }).click();
        await expect(editor).toHaveValue(privateText);
        const exported = page.waitForEvent('download');
        await page.getByRole('button', { name: doc('export'), exact: true }).click();
        const stream = await (await exported).createReadStream();
        if (!stream) throw new Error('JSON download missing');
        const chunks: Buffer[] = [];
        for await (const chunk of stream) chunks.push(Buffer.from(chunk));
        const json = Buffer.concat(chunks).toString('utf8');
        expect(JSON.parse(json)).toEqual(JSON.parse(privateText));
        await importJSON(page, json);
        await expect(confirm.getByText(doc('noChanges'), { exact: true })).toBeVisible();
        await page.keyboard.press('Escape');
        await expect(editor).toHaveValue(privateText);

        await downloadPublic();
        expect(downloads).toBe(2);
        expect(persistenceCalls).toEqual([]);
        expect(model.writes).toEqual([]);
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      } finally {
        await context.close();
      }
    });
  }
}

test('J5 deep-link filters and recovery stay with the active editor and tab', async ({ page, browser }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.clock.install();
  const model = await mockEditor(page, 'en');
  const deepLink = articleList + '&query=draft+note';
  await page.goto(deepLink);
  await signIn(page);
  await expect(page).toHaveURL(deepLink);
  const search = page.locator('.admin-collection-tools input[type=search]');
  await search.fill('note 1');
  const first = page.locator('.admin-record').first();
  const title = page.locator('#admin-article-title');
  const restore = page.getByRole('button', { name: 'Restore working copy' });
  async function openFirst(target: Page) {
    await target.locator('.admin-record').first().locator('.admin-row-actions button').first().click();
  }
  await openFirst(page);
  await title.fill('Only the first editor may restore this');
  await expire(page);

  model.editorNumber = 2;
  await signIn(page);
  await expect(search).toHaveValue('draft note');
  await openFirst(page);
  await expect(title).toHaveValue('Draft note 1');
  await expect(restore).toHaveCount(0);
  await expire(page);

  model.editorNumber = 1;
  await signIn(page);
  await expect(search).toHaveValue('note 1');
  await openFirst(page);
  await restore.click();
  await expect(title).toHaveValue('Only the first editor may restore this');
  await page.getByRole('button', { name: 'Cancel', exact: true }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Leave editor' }).click();
  await expect(first).toBeVisible();
  await openFirst(page);
  await expect(title).toHaveValue('Draft note 1');
  await expect(restore).toHaveCount(0);
  await title.fill('Ends with this tab');

  const { guest, context, origin } = await visitor(browser, page, 'en');
  try {
    await page.close();
    await mockEditor(guest, 'en');
    await guest.goto(origin + articleList);
    await signIn(guest);
    await openFirst(guest);
    await expect(guest.locator('#admin-article-title')).toHaveValue('Draft note 1');
    await expect(guest.getByRole('button', { name: 'Restore working copy' })).toHaveCount(0);
  } finally {
    await context.close();
  }
});
