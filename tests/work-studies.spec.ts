import { expect, test, type Page } from '@playwright/test';
import { studies } from '../src/content/studies';

const base = '/my-portfolio/';
const project = { description: 'Regression coverage', tags: ['Playwright'], github_url: 'https://example.test/repository' };
const projects = [1, 2].map(id => ({ ...project, id, title: 'Suite ' + id }));

async function open(page: Page, lang: string, width: number, height: number, home = false) {
  await page.setViewportSize({ width, height });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.addInitScript(language => localStorage.setItem('preferred-language', language), lang);
  await page.route('**/rest/v1/**', route => {
    const table = new URL(route.request().url()).pathname.split('/').pop();
    return route.fulfill({ json: table === 'feature_flags'
      ? ['language_selector', 'work_section', 'case_studies_section'].map(flag_key => ({ flag_key, enabled: true }))
      : table === 'projects' ? projects : [] });
  });
  await page.goto(base + (home ? '' : 'work'));
  await expect(page.locator('html')).toHaveAttribute('lang', lang === 'am' ? 'hy' : lang);
  await expect(page.locator(home ? '.intro' : '.studies')).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
}

async function checkLayout(page: Page) {
  await expect(page.locator('main')).not.toContainText('[missing:', { useInnerText: true });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
}

for (const lang of ['en', 'ru', 'am']) {
  for (const [width, height] of [[1440, 940], [768, 1024], [390, 844], [320, 740]]) {
    test(`Work and four studies at ${width}px in ${lang}`, async ({ page }) => {
      await open(page, lang, width, height);
      await expect(page.locator('.study')).toHaveCount(4);
      await checkLayout(page);
      for (const [index, study] of studies.entries()) {
        const inspect = page.locator('#inspect-' + study.id);
        const link = page.locator('#open-' + study.id);
        await inspect.press('Enter');
        const proof = page.locator('.case-dialog');
        await expect(proof).toBeVisible();
        await expect(proof.locator('a')).toHaveAttribute('href', study.evidence);
        const table = await proof.locator('table').innerText();
        await checkLayout(page);
        await page.keyboard.press('Escape');
        await expect(inspect).toBeFocused();
        await link.evaluate(el => el.scrollIntoView({ block: 'center' }));
        await link.focus();
        const y = await page.evaluate(() => window.scrollY);
        await link.press('Enter');
        await expect(page).toHaveURL(base + 'work/' + study.id);
        await expect(page.locator('.case-story h2')).toHaveCount(5);
        await expect(page.locator('.case-hero dd').first()).not.toBeEmpty();
        await expect(page.locator('article a[href$="/lab"]')).toHaveCount(index === 0 ? 1 : 0);
        await expect(page.locator('.next-case')).toHaveAttribute('href', base + 'work/' + studies[(index + 1) % 4].id);
        await page.locator('.case-hero button').press('Enter');
        await expect(page.locator('#case-evidence')).toBeFocused();
        await expect(page.locator('#case-evidence')).toBeInViewport();
        await expect(page.locator('.case-table')).toHaveText(table, { useInnerText: true });
        await expect(page.locator('.case-table + a')).toHaveAttribute('href', study.evidence);
        await expect(page.locator('.case-story a').nth(1)).toHaveAttribute('href', study.source);
        await expect(page.locator('pre')).toHaveText(study.command);
        await page.locator('main summary').press('Space');
        await expect(page.locator('main details p')).toBeVisible();
        await checkLayout(page);
        if (index % 2) await page.goBack();
        else await page.locator('.case-nav a').first().press('Enter');
        await expect(link).toBeFocused();
        await expect.poll(() => page.evaluate(() => window.scrollY)).toBeCloseTo(y, 0);
      }
    });
  }
  test(`Home actions fit narrow and landscape screens in ${lang}`, async ({ page }) => {
    await open(page, lang, 390, 844, true);
    for (const [width, height] of [[390, 844], [320, 640], [844, 390]]) {
      await page.setViewportSize({ width, height });
      await expect(page.locator('.intro .primary'), `Primary action at ${width}×${height} in ${lang}`).toBeInViewport({ ratio: 1 });
      if (lang !== 'en' && width <= 390) {
        const box = await page.locator('.intro a[href$="/lab"]').boundingBox();
        expect(box!.width).toBeGreaterThan(width * 0.8);
      }
    }
  });
}

test('project outage, retry, empty state and independent disclosures', async ({ page }) => {
  await open(page, 'en', 390, 844);
  await expect(page.locator('.work-projects details')).toHaveCount(2);
  let failed = true;
  await page.route('**/rest/v1/projects*', route => failed
    ? route.fulfill({ status: 400, json: { message: 'fixture outage' } })
    : route.fulfill({ json: [] }));
  await page.reload();
  await expect(page.locator('main [role=alert]')).toContainText('temporarily unavailable');
  await expect(page.locator('.study')).toHaveCount(4);
  failed = false;
  await page.locator('main .band button').click();
  await expect(page.locator('main')).toContainText('No additional projects');
  await page.unroute('**/rest/v1/projects*');
  await page.reload();
  const summaries = page.locator('.work-projects summary');
  await summaries.first().press('Enter');
  await summaries.last().press('Space');
  await expect(page.locator('.work-projects details[open]')).toHaveCount(2);
  await summaries.first().click();
  await expect(page.locator('.work-projects details[open] a')).toHaveAttribute('href', project.github_url);
});

test('copy confirms success, blocked clipboard selects text and next study clears feedback', async ({ page }) => {
  await open(page, 'en', 390, 844);
  await page.locator('#open-ai').click();
  const button = page.locator('.case-command button');
  await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', { value: {
    writeText: async (value: string) => { document.body.dataset.copied = value; },
  }, configurable: true }));
  await button.click();
  await expect(page.locator('body')).toHaveAttribute('data-copied', studies[3].command);
  await expect(page.locator('.case-story [role=status]')).toHaveText('Copied');
  await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', { value: undefined }));
  await button.click();
  await expect(page.locator('.case-story [role=status]')).toContainText('manually');
  expect(await page.evaluate(() => window.getSelection()?.toString())).toBe(studies[3].command);
  await page.locator('.next-case').click();
  await expect(page.locator('code').first()).toContainText('ORD-1');
  await expect(page.locator('.case-story [role=status]')).toBeEmpty();
});
