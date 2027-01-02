import { test, expect } from '@playwright/test';

test('keeps published credentials and shows one curated version of the work', async ({ page }) => {
  await aboutFixtures(page);
  const staleSections: string[] = [];
  page.on('request', request => {
    const path = new URL(request.url()).pathname;
    if (/\/rest\/v1\/(about_(professional_journey|toolbox|key_results|philosophy)|skills)/.test(path)) {
      staleSections.push(path);
    }
  });
  await page.route('**/rest/v1/experiences?*', route => route.fulfill({
    json: [{
      id: 'job-1', role: 'QA Engineer', company: 'Example Studio',
      period: '2022 – Present', description: 'Duplicated legacy summary',
      achievements: ['Unverified result: 35%'], order_index: 1,
    }],
  }));
  await page.route('**/rest/v1/education?*', route => route.fulfill({
    json: [{ id: 'degree-1', degree: 'Information Technology', school: 'Example University',
      year: '2024', description: 'Graduated May 2024', order_index: 1 }],
  }));
  await page.route('**/rest/v1/about_languages?*', route => route.fulfill({
    json: [{ id: 'language-1', order_index: 1 }],
  }));
  await page.route('**/rest/v1/about_language_translations?*', route => route.fulfill({
    json: [{ about_language_id: 'language-1', language: 'en', name: 'English', level: 'B2' }],
  }));
  await page.goto('/my-portfolio/about/');
  const experience = page.getByRole('region', { name: 'Experience' });
  await expect(experience.getByRole('heading', { name: 'QA Engineer · Example Studio' })).toBeVisible();
  await expect(experience).toContainText('2022 – Present');
  await expect(experience.locator('.about-contributions > li')).toHaveCount(3);
  await expect(experience).not.toContainText('Duplicated legacy summary');
  await expect(experience).not.toContainText('35%');
  const education = page.getByRole('region', { name: 'Education' });
  await expect(education.getByText('Example University')).toBeVisible();
  await expect(education.getByText('2024', { exact: true })).toBeVisible();
  await expect(education).not.toContainText('2024 Graduated');
  await expect(page.getByRole('region', { name: 'Languages' }).getByText('B2', { exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Key Results' })).toHaveCount(0);
  expect(staleSections).toEqual([]);
});

test('About story, path, toolbox and contact link stay usable on a narrow localized page', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.addInitScript(() => localStorage.setItem('preferred-language', 'am'));
  await page.route('**/rest/v1/*', route => route.fulfill({ json: [] }));
  await page.goto('/my-portfolio/about');

  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Ինչպես եմ թեստավորում' })).toBeVisible();
  await expect(page.locator('.about-path > li')).toHaveCount(4);
  await expect(page.locator('.about-toolbox > li')).toHaveCount(4);
  const contact = page.getByRole('link', { name: 'Կապ հաստատել QA դերի համար', exact: true });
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
    await expect(path.getByRole('heading')).toHaveCount(4);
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
    await expect(path.getByRole('link', { name: 'Try the checkout replay in the Lab' })).toBeVisible();
  });
}

test('career proof is available when scroll observation is unsupported', async ({ page }) => {
  await page.addInitScript(() => { Reflect.deleteProperty(window, 'IntersectionObserver'); });
  await aboutFixtures(page);
  await page.goto('/my-portfolio/about/');
  const path = page.locator('.about-path');
  await path.evaluate(el => el.scrollIntoView({ block: 'center' }));
  await expect(path.getByRole('heading')).toHaveCount(4);
  await expect(path).not.toHaveAttribute('data-drawn', 'true');
  await path.getByRole('link', { name: 'Try the checkout replay in the Lab' }).press('Enter');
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
    await heading.scrollIntoViewIfNeeded();
    await expect(heading).toBeInViewport();
    await expect(page.locator('.about-path')).not.toHaveAttribute('data-drawn', 'true');
  } finally {
    releaseFlags();
  }
  await expect(page.locator('.about-path')).toHaveAttribute('data-drawn', 'true');
});

for (const width of [320, 375, 768, 1024, 1440]) {
  test(`about panels and controls fit at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 850 });
    await aboutFixtures(page);
    await page.goto('/my-portfolio/about/');
    const main = page.getByRole('main');
    await expect(main.getByRole('link', { name: 'See the checkout case' })).toBeVisible();
    // Read all rectangles in one frame while data and fonts are settling.
    await expect.poll(() => page.evaluate(viewport => {
      const glass = document.querySelector('.about-glass');
      const shelf = glass?.getBoundingClientRect();
      const proof = glass?.querySelector('a')?.getBoundingClientRect();
      const cv = glass?.querySelector('button')?.getBoundingClientRect();
      if (!shelf || !proof || !cv) return null;
      return {
        fits: shelf.left >= 0 && shelf.right <= viewport && document.documentElement.scrollWidth <= viewport,
        targets: proof.height >= 44 && cv.height >= 44,
        sameRow: cv.left >= proof.right && Math.abs(cv.y + cv.height / 2 - proof.y - proof.height / 2) < 1,
      };
    }, width)).toEqual({ fits: true, targets: true, sameRow: true });
    await expect(main.getByRole('heading', { level: 2 })).toHaveText([
      'Experience', 'What I work with', 'How I test', 'Education', 'Languages', 'Let’s talk quality engineering',
    ]);
  });
}

test('glass controls retain keyboard focus as public data loads, including in forced colors', async ({ page, browserName }) => {
  await page.emulateMedia({ forcedColors: 'active', reducedMotion: 'reduce' });
  await aboutFixtures(page);
  let releaseFlags!: () => void;
  const flagsReady = new Promise<void>(resolve => { releaseFlags = resolve; });
  await page.route('**/rest/v1/feature_flags?*', async route => {
    await flagsReady;
    await route.fallback();
  });
  await page.route('**/rest/v1/experiences?*', route => route.fulfill({
    json: [{ id: 'job-1', role: 'QA Engineer', company: 'Example Studio', period: '2022', order_index: 1 }],
  }));
  await page.goto('/my-portfolio/about/', { waitUntil: 'domcontentloaded' });
  const glass = page.locator('.about-glass');
  const proof = glass.getByRole('link', { name: 'See the checkout case' });
  try {
    await expect(glass).toHaveCSS('backdrop-filter', 'none');
    await proof.focus();
    await expect(proof).toBeFocused();
  } finally {
    releaseFlags();
  }
  await expect(page.getByRole('heading', { name: 'QA Engineer · Example Studio' })).toBeVisible();
  await expect(proof).toBeFocused();
  await page.keyboard.press(browserName === 'webkit' && process.platform === 'darwin' ? 'Alt+Tab' : 'Tab');
  await expect(glass.getByRole('button', { name: 'Download CV' })).toBeFocused();
  await proof.press('Enter');
  await expect(page).toHaveURL(/\/work\/checkout\/?$/);
});
