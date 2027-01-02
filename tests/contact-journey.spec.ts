import { test, expect, type Locator, type Page } from '@playwright/test';

const path = '/my-portfolio/contact';
const message = 'Can we discuss the checkout automation plan?';

async function prepare(page: Page, language: string) {
  const calls = { email: [] as unknown[], records: [] as unknown[] };
  await page.addInitScript(lang => localStorage.setItem('preferred-language', lang), language);
  await page.route('**/rest/v1/**', route => {
    if (route.request().method() === 'POST') {
      calls.records.push(route.request().postDataJSON());
      return route.fulfill({ status: 503, json: { message: 'Fixture logging outage' } });
    }
    return route.fulfill({ json: [] });
  });
  return calls;
}

async function fill(page: Page) {
  await page.locator('#from_name').fill('  QA reader  ');
  await page.locator('#from_email').fill('reader@example.test');
  await page.locator('#message').fill(message);
}

async function expectVisibleValidationFocus(field: Locator) {
  await expect(field).toBeFocused();
  await expect.poll(() => field.evaluate(input => {
    const mast = document.querySelector('.mast')!.getBoundingClientRect();
    const box = input.getBoundingClientRect();
    const style = getComputedStyle(input);
    const ring = parseFloat(style.outlineWidth) + Math.max(parseFloat(style.outlineOffset), 0);
    const samples = [0.1, 0.5, 0.9].every(fraction =>
      document.elementFromPoint(box.left + box.width / 2, box.top + box.height * fraction) === input);
    return {
      outlineVisible: style.outlineStyle === 'solid' && parseFloat(style.outlineWidth) > 0,
      clearsHeader: box.top - ring >= mast.bottom,
      clearsViewport: box.bottom + ring <= innerHeight,
      samples,
      fieldTop: box.top, fieldBottom: box.bottom, headerBottom: mast.bottom,
    };
  })).toMatchObject({ outlineVisible: true, clearsHeader: true, clearsViewport: true, samples: true });
}

for (const language of ['en', 'am', 'ru']) {
  for (const [width, height] of [[1440, 940], [768, 1024], [390, 844], [360, 640], [320, 740]]) {
    test(`J4 Contact recovery at ${width}px in ${language}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.emulateMedia({ reducedMotion: 'reduce' });
      const calls = await prepare(page, language);
      let finish!: () => void;
      const hold = new Promise<void>(resolve => { finish = resolve; });
      await page.route('https://api.emailjs.com/**', async route => {
        calls.email.push(route.request().postDataJSON().template_params);
        const attempt = calls.email.length;
        if (attempt === 1) await hold;
        await route.fulfill(attempt === 1 ? { status: 422, body: 'Rejected fixture' }
          : attempt === 2 ? { status: 504, body: 'Gateway could not confirm' } : { status: 200, body: 'OK' });
      });
      await page.goto(path);
      const form = page.locator('.contact-form');
      const submit = form.locator('button[type=submit]');
      const draft = page.locator('#message');
      await submit.press('Enter');
      await expectVisibleValidationFocus(page.locator('#from_name'));
      await expect(form.locator('[aria-invalid=true]')).toHaveCount(3);
      await page.locator('#from_name').fill('QA reader');
      await submit.press('Enter');
      await expectVisibleValidationFocus(page.locator('#from_email'));
      await page.locator('#from_email').fill('reader@example.test');
      await submit.press('Enter');
      await expectVisibleValidationFocus(draft);
      expect(calls.email).toHaveLength(0);
      await fill(page);
      await page.reload();
      await expect(draft).toHaveValue(message);

      await submit.click();
      await expect(submit).toBeDisabled();
      await expect(draft).not.toBeEditable();
      await form.evaluate(el => (el as HTMLFormElement).requestSubmit());
      finish();
      await expect(form.locator('.notice-error')).toBeVisible();
      await expect(draft).toHaveValue(message);
      expect(calls.email).toHaveLength(1);
      expect(calls.records).toHaveLength(0);

      await submit.click();
      await expect(form.locator('.notice-warning')).toBeVisible();
      await expect(form.locator('a[href^="mailto:"]')).toBeVisible();
      await page.reload();
      await expect(draft).toHaveValue(message);
      await expect(form.locator('.notice-warning')).toBeVisible();
      await submit.click();
      const confirmation = form.locator('.contact-confirm');
      await expect(confirmation.locator('button').first()).toBeFocused();
      await confirmation.locator('button').first().click();
      await expect(submit).toBeFocused();
      expect(calls.email).toHaveLength(2);
      await submit.click();
      await confirmation.locator('button').last().click();
      await expect(form.locator('.notice-success')).toBeVisible();
      await expect(page.locator('#compose-title')).toBeFocused();
      await expect(draft).toHaveValue('');
      await expect.poll(() => calls.records.length).toBe(1);
      expect(calls.email).toHaveLength(3);
      expect(calls.email[2]).toEqual({ from_name: 'QA reader', from_email: 'reader@example.test', message });
      expect(calls.records[0]).toEqual({ from_name: 'QA reader', from_email: 'reader@example.test', message, status: 'new' });
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await expect(page.locator('main')).not.toContainText('[missing:');
      await form.getByRole('button').click();
      await expect(page.locator('#from_name')).toBeFocused();
      await page.reload();
      await expect(draft).toHaveValue('');
      await expect(form.locator('.notice-warning, .notice-success')).toHaveCount(0);
    });
  }
}

test('leaving during delivery keeps the send locked and a timeout preserves the draft', async ({ page }) => {
  await page.clock.install();
  const calls = await prepare(page, 'en');
  await page.route('https://api.emailjs.com/**', async route => {
    calls.email.push(route.request().postDataJSON());
    await page.waitForEvent('close');
  });
  await page.goto(path);
  await fill(page);
  const submit = page.locator('.contact-form button[type=submit]');
  await submit.click();
  await expect.poll(() => calls.email.length).toBe(1);
  await page.locator('#site-home').click();
  await page.goBack();
  await expect(submit).toBeDisabled();
  await page.clock.fastForward(16000);
  await expect(page.locator('.contact-form .notice-warning')).toBeVisible();
  await expect(page.locator('#message')).toHaveValue(message);
  expect(calls.records).toHaveLength(0);
  await page.getByRole('button', { name: 'Clear draft' }).click();
  await page.reload();
  await expect(page.locator('#message')).toHaveValue('');
});

test('blocked clipboard selects the direct email address for manual copying', async ({ page }) => {
  await prepare(page, 'en');
  await page.addInitScript(() => Object.defineProperty(navigator, 'clipboard', {
    value: { writeText: () => Promise.reject(new Error('Clipboard unavailable')) },
  }));
  await page.goto(path);
  await page.getByRole('button', { name: 'Copy email address' }).click();
  const address = page.locator('.contact-email a');
  await expect(page.getByRole('status').filter({ hasText: 'Copy the selected email address manually.' })).toBeVisible();
  await expect.poll(() => page.evaluate(() => window.getSelection()?.toString())).toBe((await address.getAttribute('href'))?.slice(7));
});
