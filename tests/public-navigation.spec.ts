import { expect, test, type Locator, type Page } from '@playwright/test';

const base = '/my-portfolio/';
const menu = 'button[aria-controls="site-nav"]';
const keys = ['work_section', 'blog_section', 'language_selector', 'case_studies_section'];
const destinations = ['work', 'lab', 'blog', 'about', 'contact', ''];

async function fixtures(page: Page, disabled: string[] = []) {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.route('https://api.github.com/**', route => route.fulfill({ json: { workflow_runs: [] } }));
  await page.route('**/rest/v1/**', route => {
    const url = new URL(route.request().url());
    const table = url.pathname.split('/').pop();
    if (table === 'feature_flags') return route.fulfill({
      json: keys.map(flag_key => ({ flag_key, enabled: !disabled.includes(flag_key) })),
    });
    if (table === 'blog_posts') return route.fulfill({ json: [{
      id: '1', title: 'English example', slug: 'example', created_at: '2026-12-01',
      excerpt: 'English excerpt', content: 'English article body', published: true,
    }] });
    if (table === 'blog_post_translations' && url.searchParams.get('language') === 'eq.en') {
      return route.fulfill({ json: { language: 'en', blog_post_id: '1', title: 'English example' } });
    }
    return route.fulfill({ json: [] });
  });
}

async function fit(container: Locator) {
  const problems = await container.evaluate(node => {
    const controls = Array.from(node.querySelectorAll('a,button,select'));
    return controls.flatMap(control => {
      const rect = control.getBoundingClientRect();
      if (!rect.width || !rect.height) return [];
      return rect.width < 44 || rect.height < 44 || rect.left < -0.5 || rect.right > innerWidth + 0.5
        ? [control.outerHTML.slice(0, 100)] : [];
    });
  });
  expect(problems).toEqual([]);
}

for (const width of [1440, 768, 390, 320]) {
  test.describe(`public navigation at ${width}px`, () => {
    test.use({ viewport: { width, height: 844 }, hasTouch: true });

    for (const method of ['keyboard', 'touch']) {
      test(`${method} reaches every public destination`, async ({ page }) => {
        await fixtures(page);
        await page.goto(base);
        const activate = (control: Locator) => method === 'touch' ? control.tap() : control.press('Enter');
        for (const path of destinations) {
          const header = page.locator('header.mast');
          const href = `a[href="${base}${path}"]`;
          if (width <= 1100) {
            await activate(header.locator(menu));
            await expect(page.getByRole('dialog')).toBeVisible();
            await activate(page.locator('#site-nav').locator(href));
            await expect(page.getByRole('dialog')).toHaveCount(0);
          } else {
            await activate(header.locator(href));
          }
          await expect(page).toHaveURL(base + path);
          await expect(page.getByRole('main')).toBeFocused();
          await expect(page.locator('main h1').first()).toBeVisible();
          await expect(page.locator('footer.foot').locator(href)).toHaveAttribute('aria-current', 'page');
        }
      });
    }

    test('language persists on a deep link and footer returns to top', async ({ page }) => {
      await fixtures(page);
      const url = base + 'work/checkout?source=nav#example';
      await page.goto(url);
      const header = page.locator('header.mast');
      const toggle = header.locator(menu);
      if (width <= 620) await toggle.tap();
      const picker = width <= 620 ? page.locator('#site-nav select') : header.locator('.mast-tools > label select');
      await picker.selectOption('am');
      await expect(page.locator('html')).toHaveAttribute('lang', 'hy');
      await expect(page).toHaveURL(url);
      await page.reload();
      await expect(page.locator('html')).toHaveAttribute('lang', 'hy');
      await expect(page).toHaveURL(url);
      await expect(header).toHaveCSS('height', width > 1100 ? '76px' : width > 620 ? '68px' : '60px');
      await expect(header.locator('.mast-cta')).toBeInViewport();
      await fit(header);
      if (width <= 1100) {
        await toggle.press('Enter');
        const drawer = page.getByRole('dialog');
        await expect(drawer.getByRole('combobox')).toHaveValue('am');
        await expect(drawer.locator('a[aria-current]')).toHaveAttribute('href', base + 'work');
        await fit(drawer);
        await page.keyboard.press('Escape');
        await expect(toggle).toBeFocused();
      }
      if (width > 620) await expect(picker).toHaveValue('am');
      const footer = page.locator('footer.foot');
      await fit(footer);
      await expect(footer.locator('nav [aria-current]')).toHaveAttribute('href', base + 'work');
      const top = footer.getByRole('button', { name: 'Դեպի վեր' });
      await top.scrollIntoViewIfNeeded();
      await top.press('Enter');
      await expect(page.locator('#site-home')).toBeFocused();
      await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
      await expect(page).toHaveURL(url);
    });
  });
}

for (const disabled of [['work_section'], ['blog_section'], keys]) {
  test(`public navigation respects disabled ${disabled.join(', ')}`, async ({ page }) => {
    await fixtures(page, disabled);
    await page.goto(base + 'about');
    await expect(page.locator('main h1').first()).toBeVisible();
    for (const width of [1440, 768, 320]) {
      await page.setViewportSize({ width, height: 820 });
      if (width <= 1100) await page.locator(menu).click();
      for (const [key, path] of [['work_section', 'work'], ['blog_section', 'blog']]) {
        for (const scope of ['header.mast', 'footer.foot']) {
          await expect(page.locator(`${scope} a[href="${base}${path}"]`)).toHaveCount(disabled.includes(key) ? 0 : 1);
        }
      }
      if (disabled.includes('language_selector')) await expect(page.locator('header select')).toHaveCount(0);
      if (width <= 1100) await page.keyboard.press('Escape');
    }
  });
}

test('drawer keeps background inert, preserves scroll and closes on desktop resize', async ({ page }) => {
  await fixtures(page);
  await page.setViewportSize({ width: 768, height: 700 });
  await page.goto(base + 'work/checkout');
  await expect(page.locator('.case-checkout h1')).toBeVisible();
  await page.evaluate(() => window.scrollTo(0, 420));
  const toggle = page.locator(menu);
  const drawer = page.getByRole('dialog');
  await expect(toggle).toHaveAttribute('aria-haspopup', 'dialog');
  const id = await toggle.getAttribute('aria-controls');
  await expect(page.locator(`dialog#${id}`)).toHaveCount(1);
  await toggle.click();
  await expect(drawer).toHaveAttribute('id', id!);
  await expect(drawer.getByRole('button', { name: 'Close menu' })).toBeFocused();
  await page.locator('#site-home').evaluate(el => (el as HTMLAnchorElement).focus());
  await expect(page.locator('#site-home')).not.toBeFocused();
  await page.mouse.click(10, 250);
  await expect(toggle).toBeFocused();
  expect(await page.evaluate(() => window.scrollY)).toBe(420);
  await toggle.press('Enter');
  await page.setViewportSize({ width: 390, height: 700 });
  await expect(drawer).toBeVisible();
  await drawer.getByRole('button', { name: 'Close menu' }).click();
  await expect(toggle).toBeFocused();
  await toggle.press('Enter');
  await page.setViewportSize({ width: 1101, height: 700 });
  await expect(drawer).toHaveCount(0);
  await expect(page.locator('#site-home')).toBeFocused();
  await expect(page.locator('header nav a[aria-current]')).toHaveAttribute('href', base + 'work');
  expect(await page.evaluate(() => window.scrollY)).toBe(420);
});

test('English article fallback keeps the Russian interface and article destination', async ({ page }) => {
  await fixtures(page);
  await page.goto(base + 'blog/example');
  await page.locator('header select').selectOption('ru');
  await expect(page.locator('html')).toHaveAttribute('lang', 'ru');
  await expect(page.getByText('Эта статья доступна на английском языке.')).toBeVisible();
  await expect(page.locator('main article').first()).toHaveAttribute('lang', 'en');
  await expect(page.locator('header nav [aria-current]')).toHaveAttribute('href', base + 'blog');
  await expect(page).toHaveURL(base + 'blog/example');
});

test('Fresh Lime header fits every language on both sides of each breakpoint', async ({ page }) => {
  await fixtures(page);
  await page.goto(base + 'work');
  const header = page.locator('header.mast');
  for (const language of ['en', 'am', 'ru']) {
    await page.setViewportSize({ width: 1101, height: 800 });
    await header.locator('.mast-tools > label select').selectOption(language);
    for (const width of [1101, 1100, 621, 620, 360, 320]) {
      await page.setViewportSize({ width, height: 800 });
      await expect(header.locator(menu)).toHaveCount(width <= 1100 ? 1 : 0);
      await expect(header.locator('.mast-tools > label select')).toHaveCount(width <= 620 ? 0 : 1);
      await expect(header).toHaveCSS('height', width > 1100 ? '76px' : width > 620 ? '68px' : '60px');
      await fit(header);
      await fit(page.locator('footer.foot'));
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    }
  }
});

for (const width of [1440, 768, 390]) {
  test(`Tab order and visible focus through public navigation at ${width}px`, async ({ page, browserName }) => {
    await fixtures(page);
    await page.setViewportSize({ width, height: 740 });
    await page.goto(base + 'work/checkout');
    const tab = browserName === 'webkit' && process.platform === 'darwin' ? 'Alt+Tab' : 'Tab';
    const next = async (selector: string) => {
      await page.keyboard.press(tab);
      const control = page.locator(selector);
      await expect(control).toBeFocused();
      await expect(control).toBeInViewport();
      const ring = selector.endsWith('select') ? control.locator('..') : control;
      await expect(ring).toHaveCSS('outline-style', 'solid');
      await expect(ring).toHaveCSS('outline-width', '3px');
    };
    await expect(page.locator('#site-home')).toBeVisible();
    await next('.skip-link');
    await next('#site-home');
    if (width > 1100) {
      for (const path of ['work', 'lab', 'blog', 'about']) await next(`header nav a[href="${base}${path}"]`);
    }
    if (width > 620) await next('.mast-tools > label select');
    if (width > 1100) await next('.mast-tools > .resume button');
    await next('.mast-cta');
    if (width <= 1100) {
      await next(menu);
      await page.keyboard.press('Enter');
      await expect(page.getByRole('button', { name: 'Close menu' })).toBeFocused();
      for (const path of ['', 'work', 'lab', 'blog', 'about', 'contact']) {
        await next(`#site-nav a[href="${base}${path}"]`);
      }
      await next('#site-nav .resume button');
      await next('#site-nav select');
      await next('#site-nav a[href*="github.com"]');
      await next('#site-nav a[href*="linkedin.com"]');
      await page.keyboard.press('Escape');
      await expect(page.locator(menu)).toBeFocused();
    }
  });
}
