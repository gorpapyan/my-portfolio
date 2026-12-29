import { expect, test } from '@playwright/test';

const routes = [
  { path: 'lab', chunk: 'LabPage-', heading: 'QA Lab' },
  { path: 'contact', chunk: 'ContactRoute-', heading: 'Get in touch' },
];

for (const { path, chunk, heading } of routes) {
  test(`a cold ${path} link does not shift the footer while its route loads`, async ({ page }) => {
    test.skip(process.env.PW_PREVIEW !== '1', 'Requires hashed production route chunks');
    await page.setViewportSize({ width: 320, height: 760 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.addInitScript(() => {
      let score = 0;
      if (PerformanceObserver.supportedEntryTypes.includes('layout-shift')) {
        new PerformanceObserver(list => {
          for (const entry of list.getEntries() as (PerformanceEntry & { value: number; hadRecentInput: boolean })[]) {
            if (!entry.hadRecentInput) score += entry.value;
          }
        }).observe({ type: 'layout-shift', buffered: true });
      }
      Object.defineProperty(window, 'portfolioLayoutShift', { get: () => score });
    });
    await page.route('**/rest/v1/**', route => route.fulfill({ json: [] }));
    await page.route('https://api.github.com/**', route => route.fulfill({ json: { workflow_runs: [] } }));
    let begin!: () => void;
    let release!: () => void;
    const requested = new Promise<void>(resolve => { begin = resolve; });
    const pending = new Promise<void>(resolve => { release = resolve; });
    await page.route(url => url.pathname.includes('/assets/' + chunk), async route => {
      begin();
      await pending;
      await route.continue();
    });
    const nav = page.goto('/my-portfolio/' + path + '/', { waitUntil: 'domcontentloaded' });
    try {
      await requested;
      await nav;
      await expect(page.locator('footer.foot')).toHaveCount(0);
    } finally {
      release();
    }
    await expect(page.getByRole('heading', { name: heading, exact: true })).toBeVisible();
    await expect(page.locator('footer.foot')).toHaveCount(1);
    await page.evaluate(() => document.fonts.ready);
    await page.evaluate(() => new Promise<void>(resolve =>
      requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
    const shift = await page.evaluate(() => (window as Window & { portfolioLayoutShift: number }).portfolioLayoutShift);
    expect(shift).toBeLessThan(0.1);
  });
}
