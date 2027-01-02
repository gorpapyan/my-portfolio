import { expect, test } from '@playwright/test';
import tokens from '../src/styles/fresh-lime.json' with { type: 'json' };

const base = '/my-portfolio/';
const lime = 'rgb(187, 244, 81)';
const ink = 'rgb(11, 16, 6)';

test.beforeEach(async ({ page }) => {
  await page.route('**/rest/v1/**', route => route.fulfill({ json: [] }));
  await page.route('https://api.github.com/**', route => route.fulfill({ json: { workflow_runs: [] } }));
  await page.emulateMedia({ reducedMotion: 'reduce' });
});

for (const colorScheme of ['light', 'dark'] as const) {
  for (const route of ['', 'about', 'admin/login']) {
    test(`Fresh Lime on ${route || 'home'} under ${colorScheme} OS preference`, async ({ page }) => {
      await page.emulateMedia({ colorScheme });
      await page.goto(base + route);
      const heading = page.locator('h1').first();
      const login = route === 'admin/login';
      const primary = page.locator(login ? 'button[type=submit]' : 'main .action.primary').first();
      await expect(heading).toBeVisible();
      await expect(primary).toHaveCSS('background-color', lime);
      await expect(primary).toHaveCSS('color', ink);
      await expect(primary).toHaveCSS('border-radius', '12px');
      await expect(primary).toHaveCSS('min-height', '48px');
      await expect(primary).toHaveCSS('font-size', '16px');
      if (!login) {
        await expect(page.locator('.mast .resume .action')).toHaveCSS('min-height', '44px');
      }

      const colors = await heading.evaluate((element, keys) => {
        const style = getComputedStyle(element);
        return Object.fromEntries(keys.map(key => [
          key, style.getPropertyValue('--color-' + key).trim().toUpperCase(),
        ]));
      }, Object.keys(tokens.palette));
      expect(colors).toEqual(tokens.palette);
      await expect(page.locator('#root')).toHaveCSS('background-color', 'rgb(8, 9, 8)');
      await expect(page.locator('#root')).toHaveCSS('color-scheme', 'dark');
      expect(await page.locator('body').evaluate(el =>
        getComputedStyle(el).getPropertyValue('--fl-accent'))).toBe('');

      for (const width of [1440, 1101, 1100, 768, 621, 620, 390, 320]) {
        const index = width > 1100 ? 0 : width > 620 ? 1 : 2;
        const tier = tokens.tiers[index];
        await page.setViewportSize({ width, height: tier.reference[1] });
        const root = page.locator('#root');
        await expect(root).toHaveCSS('font-size', tokens.type.body.size[index] + 'px');
        const metrics = await root.evaluate(el => {
          const probe = document.createElement('div');
          probe.style.cssText = 'position:fixed;gap:var(--grid-gap);padding:var(--panel-pad)';
          el.append(probe);
          const css = getComputedStyle(probe);
          const values = [css.getPropertyValue('--grid-columns').trim(), css.gap, css.paddingTop,
            css.getPropertyValue('--motion-fast').trim()];
          probe.remove();
          return values;
        });
        expect(metrics).toEqual([String(tier.columns), tier.gap + 'px', tier.pad + 'px', '0ms']);
        if (login) {
          const email = page.locator('input[type=email]');
          await expect(email).toHaveCSS('min-height', '48px');
          await expect(email).toHaveCSS('border-radius', '8px');
          await expect(email).toHaveCSS('border-top-color', 'rgb(137, 141, 137)');
        } else {
          const size = route ? tokens.type.title : tokens.type.display;
          await expect(heading).toHaveCSS('font-size', size.size[index] + 'px');
          const content = page.locator(route ? '.about-page' : '.summit-inner');
          await expect(content).toHaveCSS('width', Math.min(1184, width - 2 * tier.edge) + 'px');
        }
        expect(await primary.evaluate(el => el.getBoundingClientRect().height)).toBeGreaterThanOrEqual(48);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
      }
    });
  }
}

test('keyboard focus uses a distinct ring and preserves system colors', async ({ page, browserName }) => {
  await page.goto(base);
  const link = page.locator('.skip-link');
  await expect(link).toBeAttached();
  // On macOS WebKit uses Option+Tab to include links in keyboard navigation.
  const key = browserName === 'webkit' && process.platform === 'darwin' ? 'Alt+Tab' : 'Tab';
  await page.keyboard.press(key);
  await expect(link).toBeFocused();
  await expect(link).toHaveCSS('outline-color', 'rgb(216, 231, 255)');
  await expect(link).toHaveCSS('outline-offset', '3px');
  await page.emulateMedia({ forcedColors: 'active' });
  await expect(link).toHaveCSS('outline-width', '3px');
  await expect(link).toHaveCSS('outline-style', 'solid');
  if (await page.evaluate(() => matchMedia('(forced-colors: active)').matches)) {
    await expect.poll(() => link.evaluate(el =>
      getComputedStyle(el).getPropertyValue('--focus-color').trim().toLowerCase())).toBe('highlight');
  }
});
