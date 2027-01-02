import { expect, test } from '@playwright/test';

const runCount = 10;
const firstRun = 101;
const tapSize = 44;
const runs = Array.from({ length: runCount }, (_, index) => ({
  id: firstRun + runCount - 1 - index,
  run_number: firstRun + runCount - 1 - index,
  head_branch: 'main',
  run_attempt: 1,
  status: 'completed',
  conclusion: 'success',
  created_at: new Date(Date.UTC(2026, 11, runCount - index)).toISOString(),
}));

for (const width of [320, 375, 768, 1024, 1440]) {
  test(`workflow cards retain full chronological tap targets at ${width}px`, async ({ page, browserName }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.route('**/rest/v1/**', route => route.fulfill({ json: [] }));
    await page.route('https://api.github.com/**', route => route.fulfill({ json: { workflow_runs: runs } }));
    await page.goto('/my-portfolio/lab');
    const strips = page.locator('.history .run-strip');
    await expect(strips).toHaveCount(2);
    for (const strip of await strips.all()) {
      const links = strip.getByRole('link');
      await expect(links).toHaveCount(runCount);
      const layout = await links.evaluateAll(nodes => nodes.map(node => {
        const box = node.getBoundingClientRect();
        return { left: box.left, right: box.right, y: box.y, width: box.width, height: box.height };
      }));
      const stripBox = await strip.boundingBox();
      expect(stripBox).not.toBeNull();
      for (const [index, box] of layout.entries()) {
        expect(box.width).toBeGreaterThanOrEqual(tapSize);
        expect(box.height).toBeGreaterThanOrEqual(tapSize);
        expect(box.left).toBeGreaterThanOrEqual(stripBox!.x - 0.5);
        expect(box.right).toBeLessThanOrEqual(stripBox!.x + stripBox!.width + 0.5);
        const previous = layout[index - 1];
        if (previous) {
          expect(box.y).toBeGreaterThanOrEqual(previous.y);
          if (box.y === previous.y) expect(box.left).toBeGreaterThanOrEqual(previous.right);
        }
        await expect(links.nth(index)).toHaveAccessibleName(new RegExp(`^#${firstRun + index} ·`));
      }
      if (width === 1440) expect(new Set(layout.map(box => box.y)).size).toBe(1);
      await links.first().focus();
      await page.keyboard.press(browserName === 'webkit' && process.platform === 'darwin' ? 'Alt+Tab' : 'Tab');
      await expect(links.nth(1)).toBeFocused();
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  });
}
