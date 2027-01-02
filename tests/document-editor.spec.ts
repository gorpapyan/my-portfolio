import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { AboutDataSchema } from '../src/data/cv.schema';
import { documentEditorCopy as copy } from '../src/translations/documentEditor';

const key = process.env.PW_DOCUMENT_KEY;
const base = '/my-portfolio/';
const editing = base + 'admin';
const bundled = AboutDataSchema.parse(JSON.parse(readFileSync(new URL('../src/content/about.data.json', import.meta.url), 'utf8')));
const fixture = AboutDataSchema.parse({
  header: { titleKey: 'fixture.title', subtitleKey: 'fixture.subtitle' },
  aboutMe: { professionalJourney: ['QA · Որակ'], philosophy: ['Test safely'], toolbox: ['Tools'] },
  experience: [
    { company: 'Fixture', role: 'QA', start: '2023', end: '2024', summary: 'Fixture record', location: 'Remote', bullets: ['Evidence'], tech: ['TS'] },
    { company: 'Fixture two', role: 'QE', start: '2021', end: '2023' },
  ],
  education: [{ school: 'Fixture school', degree: 'BS', start: '2017', end: '2021', details: ['Math'] }],
  languages: [{ name: 'Հայերեն', level: 'Native' }],
  skills: { core: ['Testing'], tooling: ['Automation'], platforms: ['Web'], soft: ['Writing'] },
  keyResults: [{ summary: 'Retries', year: 2026, metrics: { duplicates: 0, 'external / label': 'confirmed' } }],
  links: { 'additional link': 'https://example.test/profile' },
});

async function login(page: Page, locale: 'en' | 'am' | 'ru') {
  await page.addInitScript(value => localStorage.setItem('preferred-language', value), locale);
  await page.route('**/rest/v1/**', route => route.fulfill({ json: [] }));
  await page.route('**/auth/v1/token**', route => route.fulfill({ json: {
    access_token: 'fixture-only', refresh_token: 'fixture-refresh', expires_in: 3600, token_type: 'bearer',
    user: { id: '00000000-0000-4000-8000-000000000003', aud: 'authenticated', role: 'authenticated',
      email: 'document-editor@example.test', app_metadata: { portfolio_admin: true }, user_metadata: {} },
  } }));
  await page.goto(editing);
  await expect(page).toHaveURL(base + 'admin/login');
  await page.locator('#email').fill('document-editor@example.test');
  await page.locator('#password').fill('fixture-only');
  await page.locator('form button[type=submit]').press('Enter');
  await expect(page).toHaveURL(editing);
  await expect(page.locator('#admin-key')).toBeVisible();
}

async function unlock(page: Page, value = key!) {
  await page.locator('#admin-key').fill(value);
  await page.locator('#admin-key').press('Enter');
}

async function section(page: Page, id: string, label: string) {
  const compact = page.locator('.document-compact-actions select');
  if (await compact.isVisible()) await compact.selectOption(id);
  else await page.locator('.document-nav').getByRole('button', { name: label, exact: true }).press('Enter');
}

async function chooseFile(page: Page, value: unknown, name = 'fixture.json') {
  await page.locator('#document-import').setInputFiles({
    name, mimeType: 'application/json', buffer: Buffer.from(typeof value === 'string' ? value : JSON.stringify(value)),
  });
}

test.describe('approved editor in a fixture-key build', () => {
  test.skip(!key, 'Run against a local build configured with the synthetic PW_DOCUMENT_KEY.');
  for (const [locale, column] of [['en', 0], ['ru', 1], ['am', 2]] as const) {
    for (const [width, height] of [[1440, 940], [768, 1024], [390, 844], [320, 740]]) {
      test(`D03 edit and preview at ${width}px in ${locale}`, async ({ page }) => {
        const text = (id: string) => copy[id][column];
        const writes: string[] = [];
        await page.route('http://127.0.0.1:5656/**', async route => {
          writes.push(route.request().method());
          await route.abort();
        });
        await page.setViewportSize({ width, height });
        await login(page, locale);
        await unlock(page, 'incorrect-preview-key');
        await expect(page.locator('#admin-key')).toBeFocused();
        await expect(page.locator('#admin-key')).toHaveAttribute('aria-invalid', 'true');
        await unlock(page);
        await expect(page.getByRole('heading', { name: text('title') })).toBeVisible();
        await section(page, 'profile', text('profile'));
        await page.getByLabel(text('professionalJourney')).fill('QA · Որակ · release evidence');
        if (width < 1104) await page.locator('.document-compact-actions button').press('Enter');
        const preview = page.locator('#document-preview');
        await expect(preview).toContainText('QA · Որակ · release evidence');
        await preview.getByLabel(text('zoom')).selectOption('125');
        await preview.getByLabel(text('preview')).selectOption('baseline');
        await expect(preview).not.toContainText('QA · Որակ · release evidence');
        if (width < 1104) await page.locator('.document-compact-actions button').press('Enter');
        await section(page, 'json', text('json'));
        await expect(page.locator('#about-json')).toHaveValue(/QA · Որակ · release evidence/);
        await expect(page.getByRole('button', { name: text('save') })).toHaveCount(0);
        await expect(page.getByRole('button', { name: text('rebuild') })).toHaveCount(0);
        await expect(page.locator('.document-editor')).not.toContainText('[missing:');
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
        expect(writes).toEqual([]);
      });
    }
  }

  test('invalid imports keep exact JSON and cancel restores the initiating button', async ({ page }) => {
    await login(page, 'en');
    await unlock(page);
    await section(page, 'json', 'Advanced JSON');
    const raw = page.locator('#about-json');
    const original = '\n' + (await raw.inputValue()) + '\n\n';
    await raw.fill(original);
    await chooseFile(page, '{');
    await expect(page.getByText('Fix the JSON syntax.')).toBeVisible();
    await expect(raw).toHaveValue(original);
    await chooseFile(page, { ...fixture, identity: { name: 'Unsupported' } });
    await expect(page.getByText('/identity', { exact: true })).toBeVisible();
    await expect(raw).toHaveValue(original);
    await page.getByRole('button', { name: 'Import JSON', exact: true }).focus();
    await chooseFile(page, fixture);
    const dialog = page.getByRole('dialog', { name: 'Replace working copy?' });
    await expect(dialog.getByRole('button', { name: 'Cancel' })).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('button', { name: 'Import JSON', exact: true })).toBeFocused();
    await expect(raw).toHaveValue(original);
    await chooseFile(page, fixture);
    await dialog.getByRole('button', { name: 'Replace working copy' }).click();
    const [download] = await Promise.all([
      page.waitForEvent('download'), page.getByRole('button', { name: 'Export JSON', exact: true }).click(),
    ]);
    expect(download.suggestedFilename()).toBe('about.data.json');
    const stream = await download.createReadStream();
    if (!stream) throw new Error('Missing export');
    const chunks: Buffer[] = [];
    for await (const chunk of stream) chunks.push(Buffer.from(chunk));
    const bytes = Buffer.concat(chunks);
    expect(JSON.parse(bytes.toString())).toEqual(fixture);
    await page.locator('#document-import').setInputFiles({
      name: 'exported.json', mimeType: 'application/json', buffer: bytes,
    });
    await expect(dialog).toContainText('No content changes.');
    await dialog.getByRole('button', { name: 'Replace working copy' }).click();
    expect(JSON.parse(await raw.inputValue())).toEqual(fixture);
  });

  test('same-size edits, reordering, leave confirmation and draft recovery', async ({ page }) => {
    await login(page, 'en');
    await unlock(page);
    await chooseFile(page, fixture);
    await page.getByRole('dialog').getByRole('button', { name: 'Replace working copy' }).click();
    await section(page, 'experience', 'Experience');
    await page.getByRole('button', { name: 'Move down · QA', exact: true }).click();
    await expect(page.getByLabel('Role', { exact: true }).first()).toHaveValue('QE');
    await page.getByLabel('Role', { exact: true }).first().fill('QC');
    await page.getByRole('button', { name: 'Review changes' }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog.getByText('/experience/0/role', { exact: true })).toBeVisible();
    await expect(dialog.getByText('"QC"', { exact: true })).toBeVisible();
    await page.keyboard.press('Escape');
    await section(page, 'json', 'Advanced JSON');
    const raw = ' ' + await page.locator('#about-json').inputValue() + '\n\n';
    await page.locator('#about-json').fill(raw);
    await page.getByRole('link', { name: 'Admin Dashboard' }).press('Enter');
    await expect(dialog).toHaveAccessibleName('Leave editor?');
    await page.keyboard.press('Escape');
    await expect(page.locator('#about-json')).toHaveValue(raw);
    await page.getByRole('link', { name: 'Admin Dashboard' }).press('Enter');
    await dialog.getByRole('button', { name: 'Leave editor' }).click();
    await expect(page).toHaveURL(base + 'admin/dashboard');
    await page.goto(editing);
    await unlock(page);
    await page.getByRole('button', { name: 'Restore working copy' }).press('Enter');
    await expect(page.locator('#about-json')).toHaveValue(raw);
    await page.getByRole('button', { name: 'Reset working copy' }).press('Enter');
    await page.keyboard.press('Escape');
    await expect(page.locator('#about-json')).toHaveValue(raw);
  });
});

test('development helper failures preserve the draft and retry saves before building', async ({ page }) => {
  test.skip(!key || process.env.PW_DOCUMENT_DEV !== '1', 'Requires the local development fixture server.');
  let saved = bundled;
  let fail = true;
  const writes: string[] = [];
  await page.route('http://127.0.0.1:5656/**', async route => {
    const method = route.request().method();
    if (method === 'GET') return route.fulfill({ json: saved });
    writes.push(method);
    if (method === 'PUT') {
      if (fail) return route.fulfill({ status: 503 });
      saved = route.request().postDataJSON().data;
    } else expect(route.request().postDataJSON()).toEqual(saved);
    return route.fulfill({ status: 204 });
  });
  await login(page, 'en');
  await unlock(page);
  await expect(page.getByRole('button', { name: 'Generate local Markdown' })).toBeEnabled();
  await section(page, 'json', 'Advanced JSON');
  const raw = JSON.stringify(fixture) + '\n';
  await page.locator('#about-json').fill(raw);
  await expect(page.getByRole('button', { name: 'Generate local Markdown' })).toBeDisabled();
  await page.getByRole('button', { name: 'Save local source' }).click();
  await expect(page.getByText('The action could not be confirmed.', { exact: false })).toBeVisible();
  await expect(page.locator('#about-json')).toHaveValue(raw);
  fail = false;
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(page.getByText('Local source saved.', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Generate local Markdown' }).click();
  await expect(page.getByText('Generated local docs/CV.md from the saved source.', { exact: true })).toBeVisible();
  expect(saved).toEqual(fixture);
  expect(writes).toEqual(['PUT', 'PUT', 'POST']);
});
