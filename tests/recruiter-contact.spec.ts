import { expect, test } from '@playwright/test';

const languages = [
  { locale: 'en', html: 'en', invite: 'Hiring for a QA Automation Engineer or SDET role?' },
  { locale: 'am', html: 'hy', invite: 'Փնտրո՞ւմ եք QA ավտոմատացման ինժեներ կամ SDET։' },
  { locale: 'ru', html: 'ru', invite: 'Ищете инженера по автоматизации тестирования или SDET?' },
];

for (const { locale, html, invite } of languages) {
  test(`${html}: recruiters can find contact links by keyboard on a narrow screen`, async ({ page, browserName }) => {
    await page.setViewportSize({ width: 320, height: 760 });
    await page.addInitScript(value => localStorage.setItem('preferred-language', value), locale);
    await page.route('**/rest/v1/**', route => route.fulfill({ json: [] }));
    await page.route('https://api.emailjs.com/**', route => route.abort());
    await page.goto('/my-portfolio/contact');
    await expect(page.locator('html')).toHaveAttribute('lang', html);
    await expect(page.locator('main .lede')).toContainText(invite);

    const main = page.getByRole('main');
    const email = main.getByRole('link', { name: /gorpapyan2@gmail\.com/ });
    const linkedin = main.getByRole('link', { name: /LinkedIn/ });
    await expect(email).toHaveAttribute('href', 'mailto:gorpapyan2@gmail.com');
    await expect(linkedin).toHaveAttribute('href', 'https://www.linkedin.com/in/gorpapyan/');
    await expect(email).toBeVisible();
    await expect(linkedin).toBeVisible();
    await email.focus();
    const tab = browserName === 'webkit' && process.platform === 'darwin' ? 'Alt+Tab' : 'Tab';
    await page.keyboard.press(tab);
    await expect(main.locator('.contact-email button')).toBeFocused();
    await page.keyboard.press(tab);
    await expect(linkedin).toBeFocused();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    await expect(main.getByRole('textbox')).toHaveCount(3);
  });
}
