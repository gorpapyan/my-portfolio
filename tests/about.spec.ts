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
