import { test, expect } from '@playwright/test';

test('About page renders DB-driven content', async ({ page }) => {
  await page.route('**/rest/v1/*', async route => {
    const url = route.request().url();
    const respond = async (body: unknown) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(body),
      });
    };

    if (new URL(url).pathname.endsWith('/about_professional_journey')) {
      return respond([{ id: 'j1', order_index: 1 }]);
    }
    if (url.includes('/about_professional_journey_translations')) {
      return respond([{ journey_id: 'j1', language: 'en', text: 'Shipped platforms' }]);
    }
    if (new URL(url).pathname.endsWith('/about_philosophy')) {
      return respond([{ id: 'p1', order_index: 1 }]);
    }
    if (url.includes('/about_philosophy_translations')) {
      return respond([{ philosophy_id: 'p1', language: 'en', text: 'Quality first' }]);
    }
    if (url.includes('/about_toolbox_items')) {
      return respond([{ id: 't1', order_index: 1 }]);
    }
    if (url.includes('/about_toolbox_translations')) {
      return respond([{ toolbox_item_id: 't1', language: 'en', label: 'TypeScript' }]);
    }
    if (url.includes('/about_key_results')) {
      return respond([{ id: 'k1', order_index: 1 }]);
    }
    if (url.includes('/about_key_result_translations')) {
      return respond([{ key_result_id: 'k1', language: 'en', summary: 'Reduced flakiness by 40%' }]);
    }
    if (url.includes('/about_languages')) {
      return respond([{ id: 'l1', order_index: 1 }]);
    }
    if (url.includes('/about_language_translations')) {
      return respond([{ about_language_id: 'l1', language: 'en', name: 'English', level: 'C1' }]);
    }

    return respond([]);
  });

  await page.goto('/my-portfolio/about');

  const keyResultsSection = page.locator('#key-results');
  await keyResultsSection.scrollIntoViewIfNeeded();

  await expect(page.getByText('Reduced flakiness by 40%')).toBeVisible();
  await expect(page.getByText('Shipped platforms')).toBeVisible();
  await expect(page.getByText('TypeScript', { exact: true })).toBeVisible();
});

test('About story, path, toolbox and contact link stay usable on a narrow localized page', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.addInitScript(() => localStorage.setItem('preferred-language', 'am'));
  await page.route('**/rest/v1/*', route => route.fulfill({ json: [] }));
  await page.goto('/my-portfolio/about');

  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Իմ մասնագիտական ուղին' })).toBeVisible();
  await expect(page.locator('.about-path > li')).toHaveCount(3);
  await expect(page.locator('.about-toolbox > li')).toHaveCount(4);
  const contact = page.getByRole('link', { name: 'Կապ հաստատել', exact: true });
  await expect(contact).toHaveAttribute('href', /\/contact\/?$/);
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  await contact.click();
  await expect(page).toHaveURL(/\/contact\/?$/);
});

async function aboutFixtures(page: import('@playwright/test').Page, showWork = true) {
  await page.route('**/rest/v1/**', route => route.fulfill({
    json: new URL(route.request().url()).pathname.endsWith('/feature_flags')
      ? [{ flag_key: 'work_section', enabled: showWork }, { flag_key: 'language_selector', enabled: true }]
      : [],
  }));
  await page.route('https://api.github.com/**', route => route.fulfill({ json: { workflow_runs: [] } }));
}

test('the role, checkout proof and CV are visible in the first mobile screen', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await aboutFixtures(page);
  await page.goto('/my-portfolio/about/');
  const main = page.getByRole('main');
  const hero = main.locator('.about-story');
  await expect(hero.getByText('QA Automation Engineer', { exact: true })).toBeInViewport();
  const demo = hero.getByRole('link', { name: 'See the checkout case' });
  await expect(demo).toBeInViewport();
  await expect(hero.getByRole('button', { name: 'Download CV' })).toBeInViewport();
  await expect(main.locator('.about-path')).toContainText('checkout simulation');
  await expect(main.locator('.about-ownership')).toContainText('commercial API test suite');
  await demo.click();
  await expect(page).toHaveURL(/\/work\/checkout\/?$/);
});

test('the public Lab replaces checkout proof when the Work section is disabled', async ({ page }) => {
  await aboutFixtures(page, false);
  await page.goto('/my-portfolio/about/');
  const main = page.getByRole('main');
  const proof = main.locator('.about-story-actions').getByRole('link');
  await expect(proof).toHaveAttribute('href', '/my-portfolio/lab');
  await expect(main.locator('a[href$="/work/checkout"]')).toHaveCount(0);
});

for (const reducedMotion of ['no-preference', 'reduce'] as const) {
  test(`career content stays readable with motion ${reducedMotion}`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 740 });
    await page.emulateMedia({ reducedMotion });
    await aboutFixtures(page);
    await page.goto('/my-portfolio/about/');
    const path = page.locator('.about-path');
    await expect(path.getByRole('heading')).toHaveCount(3);
    await expect(path.getByRole('heading').first()).toBeVisible();
    await expect(path).not.toHaveAttribute('data-drawn', 'true');
    await page.evaluate(() => document.querySelector('.about-path h3')?.scrollIntoView({ block: 'center' }));

    const style = () => path.evaluate(el => getComputedStyle(el, '::after').animationName);
    if (reducedMotion === 'reduce') {
      await expect.poll(style).toBe('none');
      await expect(path).not.toHaveAttribute('data-drawn', 'true');
    } else {
      await expect(path).toHaveAttribute('data-drawn', 'true');
      await expect.poll(style).toBe('about-draw-path');
      const timing = () => path.evaluate(el => Number(el.getAnimations({ subtree: true })
        .find(animation => 'animationName' in animation && animation.animationName === 'about-draw-path')
        ?.currentTime ?? -1));
      await expect.poll(timing).toBeCloseTo(320, 0);
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.evaluate(() => document.querySelector('.about-path h3')?.scrollIntoView({ block: 'center' }));
      await expect.poll(timing).toBeCloseTo(320, 0);
    }
    await expect(path.getByRole('link', { name: 'Explore the QA Engineering Lab' })).toBeVisible();
  });
}

test('career proof is available when scroll observation is unsupported', async ({ page }) => {
  await page.addInitScript(() => { Reflect.deleteProperty(window, 'IntersectionObserver'); });
  await aboutFixtures(page);
  await page.goto('/my-portfolio/about/');
  const path = page.locator('.about-path');
  await path.evaluate(el => el.scrollIntoView({ block: 'center' }));
  await expect(path.getByRole('heading')).toHaveCount(3);
  await expect(path).not.toHaveAttribute('data-drawn', 'true');
  await path.getByRole('link', { name: 'Explore the QA Engineering Lab' }).press('Enter');
  await expect(page).toHaveURL(/\/lab\/?$/);
});

test('a timeline already in view draws after the CMS flags settle', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 1120 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await aboutFixtures(page);
  let releaseFlags!: () => void;
  const flagsReady = new Promise<void>(resolve => { releaseFlags = resolve; });
  await page.route('**/rest/v1/feature_flags?*', async route => {
    await flagsReady;
    return route.fallback();
  });
  await page.goto('/my-portfolio/about/', { waitUntil: 'domcontentloaded' });
  const heading = page.locator('.about-path h3').first();
  try {
    await expect(heading).toBeInViewport();
    await expect(page.locator('.about-path')).not.toHaveAttribute('data-drawn', 'true');
  } finally {
    releaseFlags();
  }
  await expect(page.locator('.about-path')).toHaveAttribute('data-drawn', 'true');
});
