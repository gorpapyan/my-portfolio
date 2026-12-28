import{c as d,u as c,m as h,j as e,L as x,n as f,o as p,p as u,r as g}from"./index-C4HLVcWJ.js";const w=d("Play",[["polygon",{points:"5 3 19 12 5 21 5 3",key:"191637"}]]),m=`import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.route('**/rest/v1/**', route => route.fulfill({ json: [] }));
});

test('the Khustup model rotates and returns to its starting view', async ({ page }) => {
  await page.goto('/my-portfolio/');
  const model = page.locator('figure').filter({ hasText: 'Mount Khustup' });
  const canvas = model.locator('canvas');
  await expect(canvas).toBeVisible();
  const initial = await canvas.screenshot();
  await model.getByRole('button', { name: 'Rotate mountain right' }).press('Enter');
  await expect.poll(async () => (await canvas.screenshot()).equals(initial)).toBe(false);
  await model.getByRole('button', { name: 'Reset mountain view' }).click();
  await expect.poll(async () => (await canvas.screenshot()).equals(initial)).toBe(true);

  await canvas.dragTo(canvas, {
    sourcePosition: { x: 100, y: 100 },
    targetPosition: { x: 220, y: 100 },
  });
  await expect.poll(async () => (await canvas.screenshot()).equals(initial)).toBe(false);
});

test('a phone can show the mountain without WebGL', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.addInitScript(() => {
    Object.defineProperty(window, 'WebGL2RenderingContext', { value: undefined });
  });
  await page.goto('/my-portfolio/');
  const poster = page.getByRole('img', { name: /stylized model of Mount Khustup/ });
  await expect(poster).toBeVisible();
  await expect(poster).toHaveCSS('opacity', '1');
  await expect.poll(() => poster.evaluate(image => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  await expect(page.getByRole('button', { name: 'Rotate mountain right' })).toHaveCount(0);
});
`,b=`import { test, expect, type Page } from '@playwright/test';

const base = '/my-portfolio/';
const flags = ['language_selector', 'work_section', 'blog_section', 'featured_projects_section', 'latest_articles_section', 'case_studies_section'];

async function fixtures(page: Page, enabled = flags) {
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

for (const [language, html, role] of [
  ['en', 'en', 'QA Automation Engineer'], ['am', 'hy', 'Թեստավորման ավտոմատացման ինժեներ'], ['ru', 'ru', 'Инженер по автоматизации тестирования'],
]) {
  for (const width of [390, 1366]) {
    test(\`\${language} at \${width}px supports the main public journeys\`, async ({ page }) => {
      await fixtures(page);
      await page.setViewportSize({ width, height: 850 });
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(base);
      await page.locator('header select').selectOption(language);
      await expect(page.locator('html')).toHaveAttribute('lang', html);
      await expect(page.getByText(role, { exact: true })).toBeVisible();
      const checkLayout = async () => {
        await expect(page.locator('body')).not.toContainText('[missing:', { useInnerText: true });
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      };
      const navigate = async (path: string) => {
        if (width < 940) await page.locator('button[aria-controls="site-nav"]').click();
        await page.locator(\`nav a[href="\${base}\${path}"]\`).click();
        await expect(page.locator('main h1')).toBeVisible();
        await checkLayout();
      };
      await expect(page.getByText('Fixture project')).toBeVisible();
      await checkLayout();
      await page.locator('main a[href$="/work"]').first().click();
      await page.locator('a[href$="/work/checkout"]').click();
      await expect(page.locator('a[href$="/tests/api/orders.spec.ts"]')).toBeVisible();
      await checkLayout();
      await navigate('lab');
      await page.locator('button[aria-controls="check-results"]').click();
      await expect(page.locator('#check-results strong')).toHaveCount(4);
      await expect(page.locator('#check-results .failure')).toHaveCount(0);
      await checkLayout();
      await page.getByRole('checkbox').press('Space');
      await expect(page.locator('main strong.failure')).toBeVisible();
      await page.locator('summary').first().click();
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

test('CV fallback creates a nonempty PDF', async ({ page }) => {
  await fixtures(page);
  await page.goto(base);
  const file = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download CV' }).click();
  const download = await file;
  expect(download.suggestedFilename()).toBe('Gor_Papyan_CV.pdf');
  const stream = await download.createReadStream();
  const chunks = [];
  for await (const chunk of stream) chunks.push(chunk);
  const bytes = Buffer.concat(chunks);
  expect(bytes.subarray(0, 5).toString()).toBe('%PDF-');
  expect(bytes.length).toBeGreaterThan(1000);
});

test('disabled sections are hidden and deep links are gated', async ({ page }) => {
  await fixtures(page, []);
  await page.goto(base);
  await expect(page.locator('header select, nav a[href$="/blog"], nav a[href$="/work"]')).toHaveCount(0);
  await expect(page.getByText('Selected work')).toHaveCount(0);
  for (const path of ['work/ai', 'blog/fixture']) {
    await page.goto(base + path);
    await expect(page.getByText('This section is unavailable.')).toBeVisible();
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
  await expect(page.getByRole('status')).toContainText('Thank you');
  expect([sends, logged]).toEqual([1, 1]);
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
`;function k(){const{t}=c(),[o,n]=g.useState(!1),s=[42,42],i=o?[42,43]:[42];return e.jsxs("section",{className:"replay",children:[e.jsxs("div",{children:[e.jsx("div",{className:"kicker",children:t("portfolio.sim")}),e.jsx("h2",{children:t("portfolio.labTeaser")}),e.jsx("p",{children:t("portfolio.simInfo")}),e.jsxs("label",{children:[e.jsx("input",{type:"checkbox",checked:o,onChange:a=>n(a.target.checked)}),t("portfolio.try")]})]}),e.jsxs("div",{className:"checks","aria-live":"polite",children:[e.jsxs("div",{children:["POST /orders ",e.jsxs("span",{children:["#",s[0]]})]}),e.jsxs("div",{children:["POST /orders ",e.jsxs("span",{children:["#",s[1]]})]}),e.jsxs("div",{children:[t("portfolio.rows")," ",e.jsx("span",{children:i.map(a=>"#"+a).join(", ")})]}),e.jsxs("div",{children:["API · first.id === retry.id ",e.jsx("strong",{children:t("portfolio.pass")})]}),e.jsxs("div",{children:["SQL · COUNT(*) = 1 ",e.jsx("strong",{className:i.length===1?"":"failure",children:t(i.length===1?"portfolio.pass":"portfolio.fail")})]})]})]})}function y(){const{language:t,t:o}=c(),[n,s]=g.useState();function i(){const a=document.documentElement,r=document.querySelector("main#main-content"),l=document.querySelectorAll("h1");s({pageLang:a.lang===(t==="am"?"hy":t),pageHeading:l.length===1&&l[0].textContent?.trim()===o("portfolio.lab"),pageSkip:!!r?.matches('[tabindex="-1"]')&&!!document.querySelector('a[href="#main-content"]'),pageWidth:a.scrollWidth<=a.clientWidth})}return e.jsxs("div",{className:"page-checks",children:[e.jsxs("button",{type:"button",className:"action",onClick:i,"aria-controls":"check-results",children:[e.jsx(w,{size:16,"aria-hidden":"true"}),o("portfolio.runChecks")]}),e.jsx("div",{id:"check-results","aria-live":"polite","aria-atomic":"true",children:n&&e.jsx("div",{className:"checks",children:Object.entries(n).map(([a,r])=>e.jsxs("div",{children:[e.jsx("span",{children:o("portfolio."+a)}),e.jsx("strong",{className:r?"":"failure",children:o(r?"portfolio.pass":"portfolio.fail")})]},a))})})]})}function v(){const{t,language:o}=c(),{isFeatureEnabled:n}=h();return e.jsxs("div",{className:"wrap page",children:[e.jsx("h1",{children:t("portfolio.lab")}),e.jsx("p",{className:"lede",children:t("portfolio.labIntro")}),e.jsx(k,{}),n("work_section")&&e.jsxs(x,{className:"text-link",to:"/work/checkout",children:[t("portfolio.read")," ",e.jsx(f,{size:17})]}),e.jsxs("section",{className:"band",children:[e.jsx("h2",{children:t("portfolio.siteTests")}),e.jsx(y,{},o),e.jsx("p",{children:t("portfolio.suite")}),e.jsx("pre",{children:e.jsxs("code",{children:["npm run dev",`
`,"npm run test:ui -- tests/khustup.spec.ts tests/portfolio.spec.ts"]})}),[["portfolio.modelTests",m],["portfolio.labTests",b]].map(([s,i])=>e.jsxs("details",{children:[e.jsx("summary",{children:t(s)}),e.jsx("pre",{tabIndex:0,children:e.jsx("code",{children:i})})]},s))]}),e.jsxs("section",{className:"band",children:[e.jsx("div",{className:"kicker",children:"Quality Engineering Lab"}),e.jsx("h2",{children:t("portfolio.snapshot")}),e.jsx("p",{children:t("portfolio.results")}),e.jsxs("div",{className:"actions",children:[e.jsxs("a",{className:"action",href:u+"/actions/runs/50286265475",children:[t("portfolio.snapshotLink")," ",e.jsx(p,{size:17})]}),e.jsxs("a",{className:"text-link",href:u,children:[t("portfolio.source")," ",e.jsx(p,{size:17})]})]})]})]})}export{v as LabPage};
