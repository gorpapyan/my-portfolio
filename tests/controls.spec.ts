import { expect, test, type Page, type Locator } from '@playwright/test';

const base = '/my-portfolio/';
const name = 'Testing checkout retries';
const article = {
  id: '1', title: name, slug: 'checkout-retries', published: true, read_time: '4 min',
  excerpt: 'Why a successful response can hide a duplicate order.', created_at: '2026-12-01',
};
const flags = ['language_selector', 'work_section', 'blog_section'].map((flag_key, i) => ({
  id: String(i + 1), flag_key, enabled: true, description: flag_key.replace('_', ' '),
  content_type: i === 2 ? 'blog_post' : 'section',
}));

async function fixtures(page: Page) {
  const calls = { auth: 0, deletes: 0, logged: 0 };
  await page.route('https://api.github.com/**', route => route.fulfill({ json: { workflow_runs: [] } }));
  await page.route('https://api.emailjs.com/**', route => route.abort());
  await page.route('**/auth/v1/**', route => {
    if (!route.request().url().includes('/token')) return route.abort();
    calls.auth++;
    return route.fulfill({ json: {
      access_token: 'fixture-only', refresh_token: 'local-only', expires_in: 3600, token_type: 'bearer',
      user: { id: '00000000-0000-4000-8000-000000000001', role: 'authenticated', aud: 'authenticated',
        email: 'editor@example.test', app_metadata: { portfolio_admin: true }, user_metadata: {} },
    } });
  });
  await page.route('**/rest/v1/**', route => {
    const request = route.request();
    const table = new URL(request.url()).pathname.split('/').pop();
    if (table === 'blog_posts' && request.method() === 'DELETE') {
      calls.deletes++;
      expect(new URL(request.url()).searchParams.get('id')).toBe('eq.1');
      return calls.deletes === 1 ? route.fulfill({ status: 400, json: { message: 'fixture' } })
        : route.fulfill({ status: 204 });
    }
    if (table === 'contact_submissions' && request.method() === 'POST') {
      calls.logged++;
      return route.fulfill({ status: 201 });
    }
    if (table === 'blog_posts') return route.fulfill({ json: calls.deletes >= 2 ? [] : [article] });
    if (table === 'feature_flags' && request.method() === 'PATCH') {
      expect(new URL(request.url()).searchParams.get('id')).toBe('eq.2');
      return route.fulfill({ json: { ...flags[1], ...request.postDataJSON() } });
    }
    if (table === 'feature_flags') return route.fulfill({ json: flags });
    if (table === 'translations') return route.fulfill({ json: [
      { key: 'admin.dashboard.section.featureFlags', language: 'en', value: 'Feature flags' },
    ] });
    return route.fulfill({ json: [] });
  });
  return calls;
}

async function target(control: Locator, minimum = 44) {
  await expect(control).toBeVisible();
  const box = await control.boundingBox();
  expect(box?.height).toBeGreaterThanOrEqual(minimum);
  expect(box?.width).toBeGreaterThanOrEqual(44);
}

async function reflow(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
}

for (const width of [1440, 768, 390, 320]) {
  test.describe(`shared controls at ${width}px`, () => {
    test.use({ viewport: { width, height: width === 768 ? 1024 : width === 1440 ? 940 : 844 }, reducedMotion: 'reduce' });

    test('contact validates, disables while sending and retries once', async ({ page, browserName }) => {
      const calls = await fixtures(page);
      let release!: () => void;
      const pending = new Promise<void>(resolve => { release = resolve; });
      let sent = 0;
      await page.route('https://api.emailjs.com/**', async route => {
        sent++;
        await pending;
        await route.fulfill({ status: sent === 1 ? 422 : 200, body: sent === 1 ? 'Unavailable' : 'OK' });
      });
      await page.goto(base + 'contact');
      const form = page.locator('.contact-form');
      const send = form.locator('button[type=submit]');
      const message = form.getByLabel('Message');
      await target(send, 48);
      await target(form.getByLabel('Email'), 48);
      await target(message, 120);
      await expect(send).toHaveCSS('background-color', 'rgb(187, 244, 81)');
      await send.hover();
      await expect(send).toHaveCSS('background-color', 'rgb(210, 255, 133)');
      await page.mouse.down();
      await expect(send).toHaveCSS('background-color', 'rgb(159, 211, 55)');
      await page.mouse.up();
      await expect(form.getByLabel('Name')).toBeFocused();
      await expect(form.getByLabel('Name')).toHaveAccessibleDescription('Name is required');
      await expect(form.getByLabel('Email')).toHaveAccessibleDescription('Invalid email address');
      await expect(message).toHaveAccessibleDescription('Message must be at least 10 characters');
      await reflow(page);
      expect(sent).toBe(0);
      await form.getByLabel('Name').fill('Sample reader');
      await form.getByLabel('Email').fill('reader@example.test');
      const draft = 'Could we discuss the checkout test plan?';
      await message.fill(draft);
      await page.keyboard.press(browserName === 'webkit' && process.platform === 'darwin' ? 'Alt+Tab' : 'Tab');
      await expect(send).toBeFocused();
      await expect(send).toHaveCSS('outline-width', '3px');
      await send.press('Enter');
      await expect(send).toBeDisabled();
      await expect(send).toHaveAttribute('aria-busy', 'true');
      await expect(form.getByRole('status')).toContainText('Sending');
      await expect(message).not.toBeEditable();
      await form.evaluate(el => (el as HTMLFormElement).requestSubmit());
      release();
      await expect(form.getByRole('alert')).toContainText('try again');
      await expect(message).toHaveValue(draft);
      expect(sent).toBe(1);
      expect(calls.logged).toBe(0);
      await form.getByRole('button', { name: 'Try again' }).click();
      await expect(form.getByRole('status')).toContainText('sent successfully');
      await expect(message).toHaveValue('');
      expect(sent).toBe(2);
      await expect.poll(() => calls.logged).toBe(1);
    });

    test('login, named confirmation, safe dismissal, failed deletion, search and filter', async ({ page }) => {
      const calls = await fixtures(page);
      await page.goto(base + 'admin/login');
      const submit = page.locator('button[type=submit]');
      await submit.click();
      await expect(page.locator('#email')).toBeFocused();
      const password = page.locator('#password');
      await expect(password).toHaveAccessibleDescription('Enter your password');
      const toggle = page.getByRole('button', { name: 'Show password' });
      await target(toggle);
      await toggle.click();
      await expect(password).toHaveAttribute('type', 'text');
      await page.getByRole('button', { name: 'Hide password' }).click();
      await expect(password).toHaveAttribute('type', 'password');
      expect(calls.auth).toBe(0);
      await reflow(page);
      await page.locator('#email').fill('editor@example.test');
      await password.fill('local-fixture');
      await submit.click();
      if (width <= 1100) await page.getByRole('button', { name: 'Admin sections' }).click();
      await page.getByRole('link', { name: 'Articles', exact: true }).click();
      const trigger = page.getByRole('button', { name: 'Delete ' + name });
      await target(trigger);
      await trigger.focus();
      await trigger.press('Enter');
      const dialog = page.getByRole('dialog', { name: /Delete.*Testing checkout retries/ });
      const cancel = dialog.getByRole('button', { name: 'Cancel' });
      await expect(cancel).toBeFocused();
      await expect(dialog).toHaveAccessibleDescription(/permanently remove/);
      await reflow(page);
      const box = (await dialog.boundingBox())!;
      if (width <= 620) expect(box.y + box.height).toBeCloseTo(844, 0);
      else expect(box.width).toBe(520);
      await page.keyboard.press('Escape');
      await expect(trigger).toBeFocused();
      await trigger.press('Enter');
      await cancel.click();
      await expect(trigger).toBeFocused();
      expect(calls.deletes).toBe(0);
      await trigger.press('Enter');
      const confirm = dialog.getByRole('button', { name: 'Delete ' + name });
      await confirm.click();
      await expect(dialog.getByRole('alert')).toContainText('confirm deletion');
      expect(calls.deletes).toBe(1);
      await confirm.click();
      await expect(dialog).toHaveCount(0);
      await expect(page.getByText(`Deleted “${name}”`)).toBeVisible();
      await expect(trigger).toHaveCount(0);
      expect(calls.deletes).toBe(2);
      if (width <= 1100) await page.getByRole('button', { name: 'Admin sections' }).click();
      await page.getByRole('link', { name: 'Feature flags', exact: true }).click();
      const search = page.getByRole('searchbox', { name: 'Search feature flags' });
      await target(search);
      const filter = page.getByRole('combobox', { name: 'Filter by type' });
      await filter.selectOption('section');
      await search.fill('work');
      await expect(page.getByRole('status').filter({ hasText: 'Results 1' })).toHaveCount(1);
      await reflow(page);
      const toggleFlag = page.getByRole('switch', { name: 'work_section' });
      await target(toggleFlag);
      await expect(toggleFlag).toHaveAttribute('aria-checked', 'true');
      const deleteFlag = page.getByRole('button', { name: 'Delete work_section' });
      await target(deleteFlag);
      const boxFlag = (await deleteFlag.boundingBox())!;
      expect(boxFlag.x + boxFlag.width).toBeLessThanOrEqual(width);
      await toggleFlag.press('Space');
      const visibility = page.getByRole('dialog', { name: /visibility change.*work_section/i });
      await visibility.getByRole('button', { name: /Apply visibility change/ }).click();
      await expect(visibility).toHaveCount(0);
      await expect(toggleFlag).toHaveAttribute('aria-checked', 'false');
      await expect(toggleFlag).toBeEnabled();
      await deleteFlag.press('Enter');
      await expect(page.getByRole('dialog', { name: /work_section/ })).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(deleteFlag).toBeFocused();
      const clear = page.getByRole('button', { name: 'Clear search' });
      await target(clear);
      await clear.click();
      await expect(search).toBeFocused();
      await expect(filter).toHaveValue('section');
      await expect(page.getByRole('switch')).toHaveCount(2);
      await search.fill('none');
      await search.press('Escape');
      await expect(search).toHaveValue('');
      await expect(search).toBeFocused();
    });
  });
}

test('shared controls retain the draft when delivery is uncertain', async ({ page }) => {
  const calls = await fixtures(page);
  await page.goto(base + 'contact');
  await page.locator('#from_name').fill('Reader');
  await page.locator('#from_email').fill('reader@example.test');
  await page.locator('#message').fill('Is this message delivered?');
  await page.locator('.contact-form button[type=submit]').click();
  await expect(page.locator('.contact-form [role=alert]')).toContainText('duplicate');
  await expect(page.locator('#message')).toHaveValue('Is this message delivered?');
  await expect(page.getByRole('button', { name: 'Send again' })).toBeEnabled();
  expect(calls.logged).toBe(0);
});

for (const language of ['am', 'ru']) {
  test(`shared controls reflow with ${language} validation at breakpoint edges`, async ({ page }) => {
    await fixtures(page);
    await page.addInitScript(lang => localStorage.setItem('preferred-language', lang), language);
    for (const route of ['contact', 'admin/login']) {
      await page.goto(base + route);
      await page.locator('form button[type=submit]').click();
      await expect(page.locator('form [aria-invalid=true]').first()).toBeFocused();
      await expect(page.locator('form .control-error').first()).not.toContainText('[missing:');
      for (const width of [320, 360, 620, 621, 1100, 1101]) {
        await page.setViewportSize({ width, height: 844 });
        await reflow(page);
        await target(page.locator('form button[type=submit]'), 48);
        expect(await page.locator('form').evaluate(form =>
          Array.from(form.querySelectorAll('button, .control-error')).every(el => el.scrollWidth <= el.clientWidth + 1)
        )).toBe(true);
      }
    }
  });
}

test('shared controls keep provider details out of the login error and allow another attempt', async ({ page }) => {
  await fixtures(page);
  await page.route('**/auth/v1/token**', route => route.fulfill({
    status: 400, json: { error: 'invalid_grant', error_description: 'Synthetic internal reason' },
  }));
  await page.goto(base + 'admin/login');
  await page.locator('#email').fill('editor@example.test');
  await page.locator('#password').fill('local-fixture');
  const submit = page.locator('button[type=submit]');
  await submit.click();
  const alert = page.locator('form [role=alert]');
  await expect(alert).toContainText('Unable to sign in');
  await expect(alert).not.toContainText('internal reason');
  await expect(submit).toBeEnabled();
  await expect(page.locator('#email')).toHaveValue('editor@example.test');
});
