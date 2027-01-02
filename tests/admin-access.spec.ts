import { expect, test, type Page } from '@playwright/test';

const base = '/my-portfolio/';
const identity = 'editor@example.test';
const password = 'fixture-only';
const titles = {
  en: { signIn: 'Sign in', restricted: 'Access restricted' },
  am: { signIn: 'Մուտք գործել', restricted: 'Մուտքը սահմանափակված է' },
  ru: { signIn: 'Войти', restricted: 'Доступ ограничен' },
};

async function fixtures(page: Page, locale: keyof typeof titles) {
  const model = { attempts: 0, requests: [] as string[], body: null as unknown,
    phase: 'rejected' as 'rejected' | 'unavailable' | 'reader' | 'editor', hold: undefined as Promise<void> | undefined };
  await page.addInitScript(lang => localStorage.setItem('preferred-language', lang), locale);
  await page.route('**/rest/v1/**', route => {
    model.requests.push(new URL(route.request().url()).pathname.split('/').pop()!);
    return route.fulfill({ json: [] });
  });
  await page.route('**/auth/v1/**', async route => {
    const url = new URL(route.request().url());
    if (url.pathname.endsWith('/logout')) return route.fulfill({ status: 204 });
    if (url.searchParams.get('grant_type') === 'refresh_token') {
      return route.fulfill({ status: 400, json: { code: 'refresh_token_not_found', message: 'Fixture session expired' } });
    }
    if (url.searchParams.get('grant_type') !== 'password') return route.abort();
    model.attempts++;
    model.body = route.request().postDataJSON();
    await model.hold;
    if (model.phase === 'unavailable') return route.fulfill({ status: 503, json: { msg: 'Fixture provider detail' } });
    if (model.phase === 'rejected') return route.fulfill({ status: 400, json: { code: 'invalid_credentials', msg: 'Fixture provider detail' } });
    return route.fulfill({ json: {
      access_token: 'fixture-only', refresh_token: 'fixture-refresh', expires_in: 3600, token_type: 'bearer',
      user: { id: '00000000-0000-4000-8000-000000000001', role: 'authenticated', aud: 'authenticated',
        email: identity, app_metadata: { portfolio_admin: model.phase === 'editor' }, user_metadata: {} },
    } });
  });
  return model;
}

for (const locale of ['en', 'am', 'ru'] as const) {
  for (const [width, height] of [[1440, 940], [768, 1024], [621, 760], [390, 844], [320, 740]]) {
    test(`D01 sign-in and guarded dashboard at ${width}px in ${locale}`, async ({ page }) => {
      const model = await fixtures(page, locale);
      await page.setViewportSize({ width, height });
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(base + 'admin/dashboard');
      await expect(page).toHaveURL(base + 'admin/login');
      const frame = page.locator('.admin-access');
      const heading = frame.locator('h1');
      const form = frame.locator('form');
      const email = form.locator('#email');
      const secret = form.locator('#password');
      const submit = form.locator('button[type=submit]');
      await expect(heading).toHaveText(titles[locale].signIn);
      await expect(page.locator('html')).toHaveAttribute('lang', locale === 'am' ? 'hy' : locale);
      expect(model.requests.every(table => table === 'translations')).toBe(true);
      await submit.press('Enter');
      await expect(email).toBeFocused();
      await expect(email).toHaveAttribute('aria-invalid', 'true');
      await expect(secret).toHaveAttribute('aria-invalid', 'true');
      expect(model.attempts).toBe(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await email.fill('reader@');
      await secret.fill(password);
      await submit.press('Enter');
      await expect(email).toBeFocused();
      expect(model.attempts).toBe(0);
      await email.fill(identity);

      const toggle = form.locator('button[aria-controls=password]');
      await toggle.press('Enter');
      await expect(secret).toHaveAttribute('type', 'text');
      await toggle.press('Enter');
      await expect(secret).toHaveAttribute('type', 'password');
      await secret.dispatchEvent('keydown', { key: 'A', modifierCapsLock: true });
      await expect(form.locator('.admin-caps-lock')).not.toBeEmpty();
      await submit.press('Enter');
      await expect(form.locator('.notice-error')).toBeVisible();
      await expect(form.getByRole('alert')).not.toContainText('Fixture provider detail');
      await expect(email).toHaveValue(identity);
      await expect(secret).toHaveAttribute('type', 'password');

      model.phase = 'unavailable';
      let release!: () => void;
      model.hold = new Promise<void>(resolve => { release = resolve; });
      await submit.press('Enter');
      await expect(submit).toBeDisabled();
      await expect(form.locator('.notice-loading')).toBeVisible();
      await form.evaluate(node => (node as HTMLFormElement).requestSubmit());
      await expect.poll(() => model.attempts).toBe(2);
      release();
      model.hold = undefined;
      await expect(form.locator('.notice-warning')).toBeVisible();
      await expect(form.getByRole('alert')).not.toContainText('Fixture provider detail');

      model.phase = 'reader';
      await submit.press('Enter');
      await expect(heading).toHaveText(titles[locale].restricted);
      await expect(heading).toBeFocused();
      await expect(page).toHaveURL(base + 'admin/login');
      expect(model.requests.every(table => table === 'translations')).toBe(true);
      await frame.locator('main button').press('Enter');
      await expect(email).toBeFocused();
      await expect(secret).toHaveValue('');
      model.phase = 'editor';
      await email.fill(identity);
      await secret.fill(password);
      await submit.press('Enter');
      await expect(page).toHaveURL(base + 'admin/dashboard');
      await expect.poll(() => model.requests.includes('blog_posts')).toBe(true);
      expect(model.attempts).toBe(4);
      expect(model.body).toMatchObject({ email: identity, password });
      await page.goto(base + 'admin/login');
      await expect(page).toHaveURL(base + 'admin/dashboard');
    });
  }
}

test('the editor deep link resumes its separately guarded route after login', async ({ page }) => {
  const model = await fixtures(page, 'en');
  model.phase = 'editor';
  await page.goto(base + 'admin');
  await expect(page).toHaveURL(base + 'admin/login');
  await expect(page.locator('#admin-key')).toHaveCount(0);
  await page.locator('#email').fill(identity);
  await page.locator('#password').fill(password);
  await page.locator('button[type=submit]').press('Enter');
  await expect(page).toHaveURL(base + 'admin');
  await expect(page.locator('#admin-key')).toBeVisible();
});

test('expired session leaves protected content and supports re-entry', async ({ page }) => {
  await page.clock.install();
  const model = await fixtures(page, 'en');
  model.phase = 'editor';
  await page.goto(base + 'admin/login');
  async function signIn() {
    await page.locator('#email').fill(identity);
    await page.locator('#password').fill(password);
    await page.locator('button[type=submit]').press('Enter');
    await expect(page).toHaveURL(base + 'admin/dashboard');
    await expect.poll(() => model.requests.includes('blog_posts')).toBe(true);
  }
  await signIn();
  await page.clock.fastForward(3610000);
  await expect(page).toHaveURL(base + 'admin/login');
  await expect(page.locator('.admin-sign-in .notice-warning')).toContainText('Your session ended.');
  await signIn();
  expect(model.attempts).toBe(2);
});
