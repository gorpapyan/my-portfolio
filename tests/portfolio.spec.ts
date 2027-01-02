import { test, expect, type Page } from '@playwright/test';

const base = '/my-portfolio/';
const flags = ['language_selector', 'work_section', 'blog_section', 'featured_projects_section', 'latest_articles_section', 'case_studies_section'];

async function fixtures(page: Page, enabled = flags) {
  await page.route('https://api.github.com/**', route => route.fulfill({ json: { workflow_runs: [] } }));
  await page.route('**/rest/v1/**', route => {
    const table = new URL(route.request().url()).pathname.split('/').pop();
    if (table === 'feature_flags') return route.fulfill({ json: flags.map(flag_key => ({ flag_key, enabled: enabled.includes(flag_key) })) });
    if (table === 'projects') return route.fulfill({ json: [{ id: '1', title: 'Fixture project', description: 'Test fixture', tags: [], featured: true }] });
    if (table === 'blog_posts') return route.fulfill({ json: [{
      id: '1', slug: 'fixture', title: 'Fixture article', excerpt: 'Example', content: 'An example article.', published: true, created_at: '2026-12-01',
    }] });
    return route.fulfill({ json: [] });
  });
  await page.route('**/Gor_Papyan_CV.pdf*', route => route.abort());
  await page.route('**/api.emailjs.com/**', route => route.abort());
}

for (const [language, html, role, checkoutCta] of [
  ['en', 'en', 'QA Automation Engineer', 'See the checkout retry case'],
  ['am', 'hy', 'Թեստավորման ավտոմատացման ինժեներ', 'Դիտել պատվերի կրկնափորձի վերլուծությունը'],
  ['ru', 'ru', 'Инженер по автоматизации тестирования', 'Разбор повторного оформления заказа'],
]) {
  for (const width of [320, 375, 768, 1024, 1440]) {
    test(`${language} at ${width}px supports the main public journeys`, async ({ page }) => {
      await fixtures(page);
      await page.setViewportSize({ width, height: 850 });
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(base);
      if (width <= 1100) await page.locator('button[aria-controls="site-nav"]').click();
      await page.locator(width <= 1100 ? '#site-nav select' : 'header select').selectOption(language);
      await page.keyboard.press('Escape');
      await expect(page.locator('html')).toHaveAttribute('lang', html);
      await expect(page.getByText(role, { exact: true })).toBeVisible();
      const checkLayout = async () => {
        await expect(page.locator('body')).not.toContainText('[missing:', { useInnerText: true });
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      };
      const navigate = async (path: string) => {
        if (width <= 1100) await page.locator('button[aria-controls="site-nav"]').click();
        const scope = width <= 1100 ? '#site-nav' : 'header';
        await page.locator(`${scope} a[href="${base}${path}"]`).click();
        await expect(page.locator('main h1')).toBeVisible();
        await checkLayout();
      };
      await expect(page.getByText('Fixture project')).toBeVisible();
      await checkLayout();
      await page.getByRole('link', { name: checkoutCta }).click();
      await expect(page).toHaveURL(/\/work\/checkout$/);
      await expect(page.locator('a[href$="/tests/api/orders.spec.ts"]')).toBeVisible();
      await checkLayout();
      await page.locator('article a[href$="/lab"]').click();
      await expect(page.locator('main section').first()).toHaveClass('replay');
      await expect(page.locator('main h1')).toBeVisible();
      await checkLayout();
      await page.locator('button[aria-controls="check-results"]').click();
      await expect(page.locator('#check-results strong')).toHaveCount(4);
      await expect(page.locator('#check-results .failure')).toHaveCount(0);
      await checkLayout();
      await page.locator('.replay input[name="sql"]').press('Space');
      await page.locator('button[aria-controls="lab-trace"]').click();
      await expect(page.locator('main strong.failure')).toBeVisible();
      await page.locator('#inspect summary').last().click();
      await expect(page.locator('details[open] code')).toContainText('Khustup');
      await navigate('blog');
      await page.getByText('Fixture article').click();
      await expect(page.getByRole('heading', { name: 'Fixture article' })).toBeVisible();
      await checkLayout();
      await navigate('about');
      await expect(page.locator('#experience')).toContainText('Zealous Tech');
      await navigate('contact');
      await expect(page.locator('main a[href^="mailto:"]')).toHaveAttribute('href', 'mailto:gorpapyan2@gmail.com');
      await expect(page.getByRole('textbox')).toHaveCount(3);
    });
  }
}

test('the QA Lab detects a broken skip link and recovers on rerun', async ({ page }) => {
  await fixtures(page);
  await page.goto(base + 'lab');
  const run = page.getByRole('button', { name: 'Test this page' });
  const skip = page.locator('a.skip-link');
  await skip.evaluate(link => link.setAttribute('href', '#missing'));
  await run.click();
  await expect(page.locator('#check-results .failure')).toHaveText('Fail');
  await skip.evaluate(link => link.setAttribute('href', '#main-content'));
  await run.click();
  await expect(page.locator('#check-results .failure')).toHaveCount(0);
  await expect(page.locator('#check-results strong')).toHaveText(['Pass', 'Pass', 'Pass', 'Pass']);
});

test('CV fallback requires a separate choice after the hosted request fails', async ({ page }) => {
  await fixtures(page);
  let downloads = 0;
  page.on('download', () => downloads++);
  await page.goto(base);
  const cv = page.getByRole('banner').getByRole('button', { name: 'Download CV' });
  await cv.press('Enter');
  const dialog = page.getByRole('dialog', { name: 'CV unavailable' });
  await expect(dialog.getByRole('alert')).toContainText('published CV is unavailable');
  await dialog.getByRole('button', { name: 'Cancel' }).press('Enter');
  await expect(cv).toBeFocused();
  expect(downloads).toBe(0);
});

test('disabled sections are hidden and deep links are gated', async ({ page }) => {
  await fixtures(page, []);
  await page.goto(base);
  await expect(page.locator('header select, nav a[href$="/blog"], nav a[href$="/work"]')).toHaveCount(0);
  await expect(page.getByText('Selected work')).toHaveCount(0);
  await expect(page.locator('.intro a[href$="/work/checkout"]')).toHaveCount(0);
  for (const [path, title] of [['work/ai', 'Work is unavailable'], ['blog/fixture', 'Notes are unavailable']]) {
    await page.goto(base + path);
    await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible();
  }
});

test('a valid message is acknowledged with both external writes mocked', async ({ page }) => {
  await fixtures(page);
  let sends = 0;
  let logged = 0;
  await page.route('**/*', route => {
    const request = route.request();
    if (request.method() !== 'POST') return route.fallback();
    const url = new URL(request.url());
    if (url.hostname === 'api.emailjs.com') {
      sends++;
      return route.fulfill({ body: 'OK' });
    }
    if (url.pathname.endsWith('/contact_submissions')) {
      logged++;
      return route.fulfill({ status: 201, json: [] });
    }
    return route.abort();
  });
  await page.goto(base + 'contact');
  await page.getByLabel('Name', { exact: true }).fill('Example visitor');
  await page.getByLabel('Email', { exact: true }).fill('sample@example.test');
  await page.getByLabel('Message', { exact: true }).fill('A local contact form test.');
  await page.getByRole('button', { name: 'Send Message' }).click();
  await expect(page.locator('.contact-form').getByRole('status')).toContainText('Thank you');
  await expect.poll(() => [sends, logged]).toEqual([1, 1]);
});

test('all studies expose their own public evidence', async ({ page }) => {
  await fixtures(page);
  for (const id of ['checkout', 'events', 'isolation', 'ai']) {
    await page.goto(base + 'work/' + id);
    const links = page.locator('article a[href^="https://github.com/gorpapyan/"]');
    await expect(links.nth(1)).toBeVisible();
    await expect(page.locator('article pre')).toContainText('npm');
  }
});
