import { expect, test, type Page } from '@playwright/test';

const base = '/my-portfolio/';
const trace = '#lab-trace';
const run = 'button[aria-controls="lab-trace"]';
const fixtures = ['success', 'failure', 'cancelled', null].map((conclusion, index) => ({
  id: 700 - index, run_number: 700 - index, head_branch: 'main',
  run_attempt: index === 1 ? 2 : 1, created_at: '2026-12-26T12:00:00Z',
  status: conclusion ? 'completed' : 'in_progress', conclusion,
}));

async function prepare(page: Page, lang: string, width: number, height: number, work = true) {
  await page.setViewportSize({ width, height });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.addInitScript(code => localStorage.setItem('preferred-language', code), lang);
  await page.route('**/rest/v1/**', route => route.fulfill({ json:
    new URL(route.request().url()).pathname.endsWith('feature_flags')
      ? ['work_section', 'case_studies_section', 'language_selector'].map(flag_key =>
        ({ flag_key, enabled: work || flag_key !== 'work_section' })) : [] }));
  await page.route('https://api.github.com/**', route => route.fulfill({ json: { workflow_runs: fixtures } }));
}

async function fits(page: Page) {
  await expect(page.locator('main')).not.toContainText('[missing:', { useInnerText: true });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
}

for (const lang of ['en', 'am', 'ru']) {
  for (const [width, height] of [[1440, 940], [768, 1024], [390, 844], [320, 740]]) {
    test(`J2 checkout round trip at ${width}px in ${lang}`, async ({ page }) => {
      const writes: string[] = [];
      page.on('request', r => { if (r.method() === 'POST') writes.push(r.url()); });
      await prepare(page, lang, width, height);
      await page.goto(base + 'work');
      await expect(page.locator('html')).toHaveAttribute('lang', lang === 'am' ? 'hy' : lang);
      const card = page.locator('#open-checkout');
      await card.waitFor();
      await page.evaluate(() => document.fonts.ready);
      await card.evaluate(el => el.scrollIntoView({ block: 'center' }));
      const position = await page.evaluate(() => scrollY);
      await card.press('Enter');
      const replay = page.locator('.case-hero a[href$="/lab"]');
      await replay.press('Enter');
      await expect(page.locator('.replay')).toBeVisible();
      const sql = page.locator('[name=sql]');
      const start = page.locator(run);
      const result = page.locator(trace);
      await expect(page.locator('[value=duplicate]')).toBeChecked();
      await expect(page.locator('[name=api]')).toBeChecked();
      await expect(sql).not.toBeChecked();
      await start.press('Enter');
      await expect(result).toHaveAttribute('data-finding', 'missed');
      await expect(result.locator('.trace-heading .success')).toBeVisible();
      await expect(result.locator('.trace-steps b')).toHaveText(['#42', '#42', '#42, #43']);
      await fits(page);

      await sql.press('Space');
      await expect(result.locator('.trace-steps b')).toHaveText(['POST', 'POST', 'COUNT']);
      await start.click();
      await expect(result).toHaveAttribute('data-finding', 'caught');
      await expect(result.locator('strong.failure')).toHaveCount(1);
      await expect(result.locator('.trace-finding')).toBeInViewport();
      await page.locator('.lab-links a').press('Enter');
      await expect(page).toHaveURL(base + 'work/checkout');
      await expect(replay).toBeFocused();
      await expect(page.locator('.lab-return')).toContainText('API · SQL');
      await replay.press('Enter');
      await expect(result).toHaveAttribute('data-finding', 'caught');

      await page.locator('[value=normal]').check();
      await start.click();
      await expect(result).toHaveAttribute('data-finding', 'clean');
      await expect(result.locator('.trace-steps b').last()).toHaveText('#42');
      await expect(result.locator('strong.success')).toHaveCount(2);
      await page.locator('.lab-nav a[href="#recorded"]').click();
      await expect(page.locator('#recorded')).toBeFocused();
      await page.locator('#recorded select').selectOption({ label: '#119' });
      await expect(page.locator('.sample-meta code')).toHaveText('0a182af');
      await expect(page.locator('.sample-meta a')).toHaveAttribute('href', /runs\/51295594016$/);
      await page.locator('.fault-report summary').press('Enter');
      await expect(page.locator('.fault-report a').first()).toHaveAttribute('href', /runs\/50286265475$/);
      await page.locator('button[aria-controls=check-results]').click();
      await expect(page.locator('#check-results strong.success')).toHaveCount(4);
      await fits(page);
      await page.goBack();
      await expect(page.locator('.lab-return')).toContainText('API · SQL');
      await replay.press('Enter');
      await expect(page.locator('[value=normal]')).toBeChecked();
      await expect(result).toHaveAttribute('data-finding', 'clean');
      await page.locator('.lab-links a').click();
      await page.locator('.case-nav a').first().click();
      await expect(card).toBeFocused();
      await expect.poll(() => page.evaluate(() => scrollY)).toBeCloseTo(position, 0);
      expect(writes).toEqual([]);
    });
  }
}

test('no checks, SQL only, reset during simulation and hidden Work', async ({ page }) => {
  await prepare(page, 'en', 390, 844, false);
  await page.goto(base + 'lab');
  await expect(page.locator('main a[href^="/my-portfolio/work"]')).toHaveCount(0);
  await page.locator('[name=api]').uncheck();
  await expect(page.locator(run)).toBeDisabled();
  await expect(page.locator(trace)).toContainText('Select at least one assertion');
  await page.locator('[name=sql]').check();
  await page.locator(run).click();
  await expect(page.locator(trace)).toHaveAttribute('data-finding', 'caught');
  await expect(page.locator('.trace-check').first()).toContainText('Skipped');
  await page.clock.install();
  await page.clock.pauseAt(new Date(Date.now() + 1500));
  await page.locator(run).press('Enter');
  await expect(page.locator(run)).toBeDisabled();
  await page.getByRole('button', { name: 'Reset', exact: true }).press('Enter');
  await page.clock.fastForward(1000);
  await expect(page.locator('[name=api]')).toBeChecked();
  await expect(page.locator('[name=sql]')).not.toBeChecked();
  await expect(page.locator('.trace-steps b')).toHaveText(['POST', 'POST', 'COUNT']);
});

test('workflow age, failed refresh, recovery and local results are independent', async ({ page }) => {
  await page.clock.install();
  await prepare(page, 'en', 768, 1024);
  await page.goto(base + 'lab');
  const card = page.locator('.history').first();
  await expect(card.locator('.run-rate')).toContainText('50%');
  await card.locator('.run-strip .failed').focus();
  await expect(card.locator('.last-run')).toContainText('Attempt 2');
  await expect(card.locator('.run-strip .pending')).toHaveCount(1);
  await expect(card.locator('.run-strip .excluded')).toHaveCount(1);
  await page.clock.fastForward(301000);
  await expect(card.getByRole('status')).toContainText('five minutes');
  let fail = true;
  await page.route('https://api.github.com/**', route => fail
    ? route.fulfill({ status: 503, json: {} })
    : route.fulfill({ json: { workflow_runs: [] } }));
  await card.locator('.refresh').click();
  await expect(card.getByRole('status')).toContainText('Refresh failed');
  await expect(card.locator('.run-rate')).toContainText('50%');
  await expect(page.locator('.lab-sample tbody tr')).toHaveCount(5);
  fail = false;
  await card.locator('.refresh').click();
  await expect(card.getByRole('status')).toContainText('No runs on main');
  await expect(card.locator('.run-rate')).toHaveCount(0);
  await expect(page.locator('.history').last().locator('.run-rate')).toContainText('50%');
  await page.locator('button[aria-controls=check-results]').click();
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator('#check-results')).toContainText('Width changed');
});
