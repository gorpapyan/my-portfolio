import { expect, test, type Page } from '@playwright/test';

const base = '/my-portfolio/';
const flags = ['language_selector', 'work_section', 'blog_section', 'featured_projects_section', 'latest_articles_section', 'case_studies_section'];

async function isolate(page: Page, emailStatus = 200) {
  const submitted = { email: 0, database: 0 };
  await page.route('https://api.github.com/**', route => route.fulfill({ json: { workflow_runs: [] } }));
  await page.route('**/rest/v1/**', route => {
    const request = route.request();
    const table = new URL(request.url()).pathname.split('/').pop();
    if (table === 'feature_flags') return route.fulfill({ json: flags.map(flag_key => ({ flag_key, enabled: true })) });
    if (table === 'contact_submissions' && request.method() === 'POST') {
      submitted.database += 1;
      return route.fulfill({ status: 201 });
    }
    return route.fulfill({ json: [] });
  });
  await page.route('https://api.emailjs.com/**', route => {
    submitted.email += 1;
    return route.fulfill({ status: emailStatus, contentType: 'text/plain', body: emailStatus === 200 ? 'OK' : 'Synthetic outage' });
  });
  return submitted;
}

for (const [language, html] of [['en', 'en'], ['am', 'hy'], ['ru', 'ru']]) {
  for (const width of [320, 390]) {
    test(`${html}: compact keyboard navigation and contact form reflow at ${width}px`, async ({ page, browserName }) => {
      await isolate(page);
      await page.setViewportSize({ width, height: 800 });
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(base);
      const menu = page.locator('button[aria-controls="site-nav"]');
      await menu.focus();
      await menu.press('Enter');
      await expect(menu).toHaveAttribute('aria-expanded', 'true');
      await page.locator('#site-nav select').selectOption(language);
      await expect(page.locator('html')).toHaveAttribute('lang', html);
      const contact = page.locator(`#site-nav a[href="${base}contact"]`);
      await contact.focus();
      await contact.press('Enter');
      await expect(page).toHaveURL(base + 'contact');
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      const name = page.locator('#from_name');
      await name.focus();
      await expect(name).toBeFocused();
      await expect(name).toHaveCSS('outline-style', 'solid');
      await page.keyboard.press('Tab');
      await expect(page.locator('#from_email')).toBeFocused();
      await page.keyboard.press('Tab');
      await expect(page.locator('#message')).toBeFocused();
      // Include buttons in the macOS WebKit tab sequence, as in fresh-lime.spec.ts.
      await page.keyboard.press(browserName === 'webkit' && process.platform === 'darwin' ? 'Alt+Tab' : 'Tab');
      await expect(page.locator('.contact-form button[type="submit"]')).toBeFocused();
    });
  }
}

test('contact validation associates the error, prevents a send, and then announces success', async ({ page }) => {
  const submitted = await isolate(page);
  await page.goto(base + 'contact');
  const form = page.locator('.contact-form');
  const name = form.getByRole('textbox', { name: 'Name' });
  const email = form.getByRole('textbox', { name: 'Email' });
  const message = form.getByRole('textbox', { name: 'Message' });
  const send = form.getByRole('button', { name: 'Send Message' });

  const boundaryContrast = await name.evaluate(input => {
    const card = input.closest('form')?.parentElement;
    if (!card) return 0;
    const luminance = (color: string) => {
      const rgb = (color.match(/[\d.]+/g) ?? []).slice(0, 3).map(Number);
      const [r, g, b] = rgb.map(channel => {
        const srgb = channel / 255;
        return srgb <= 0.04045 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const a = luminance(getComputedStyle(input).borderTopColor);
    const b = luminance(getComputedStyle(card).backgroundColor);
    return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
  });
  expect(boundaryContrast).toBeGreaterThanOrEqual(3);

  await expect(name).toHaveAttribute('required', '');
  await expect(email).toHaveAttribute('required', '');
  await expect(message).toHaveAttribute('required', '');
  await send.click();
  await expect(name).toBeFocused();
  expect(submitted).toEqual({ email: 0, database: 0 });

  await name.fill('Synthetic QA');
  await email.fill('synthetic@example.test');
  await message.fill('short');
  await send.click();
  await expect(message).toBeFocused();
  await expect(message).toHaveAttribute('aria-invalid', 'true');
  await expect(message).toHaveAccessibleDescription('Message must be at least 10 characters');
  await expect(form.getByRole('alert')).toContainText('Please check the form');
  expect(submitted).toEqual({ email: 0, database: 0 });

  await message.fill('This is an isolated Playwright fixture.');
  await send.click();
  await expect(form.getByRole('status')).toContainText('sent successfully');
  await expect(message).toHaveCount(0);
  await expect(form.locator('#message')).toHaveValue('');
  await expect.poll(() => submitted).toEqual({ email: 1, database: 1 });
});

test('contact provider rejection is announced and leaves the draft intact', async ({ page }) => {
  const submitted = await isolate(page, 422);
  await page.goto(base + 'contact');
  const form = page.locator('.contact-form');
  const draft = 'This is an isolated Playwright fixture.';
  await form.getByRole('textbox', { name: 'Name' }).fill('Synthetic QA');
  await form.getByRole('textbox', { name: 'Email' }).fill('synthetic@example.test');
  await form.getByRole('textbox', { name: 'Message' }).fill(draft);
  await form.getByRole('button', { name: 'Send Message' }).click();
  await expect(form.getByRole('alert')).toContainText('try again');
  await expect(form.getByRole('textbox', { name: 'Message' })).toHaveValue(draft);
  expect(submitted).toEqual({ email: 1, database: 0 });
});
