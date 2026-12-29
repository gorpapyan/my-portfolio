import{c as j,u as h,j as e,O as b,P as y,p as v,s as N,t as T,Q as R,S as L,w as k,r as d,X as S,b as P,i as E,L as H,U as M}from"./index-miJqQtty.js";const q=j("Minus",[["path",{d:"M5 12h14",key:"1ays0h"}]]);const A=j("Play",[["polygon",{points:"5 3 19 12 5 21 5 3",key:"191637"}]]);const V=j("RefreshCw",[["path",{d:"M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8",key:"v9h5vc"}],["path",{d:"M21 3v5h-5",key:"1q7to0"}],["path",{d:"M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16",key:"3uifl3"}],["path",{d:"M8 16H3v5",key:"1cv678"}]]);const F=j("Timer",[["line",{x1:"10",x2:"14",y1:"2",y2:"2",key:"14vaq8"}],["line",{x1:"12",x2:"15",y1:"14",y2:"11",key:"17fdiu"}],["circle",{cx:"12",cy:"14",r:"8",key:"1e1u0o"}]]),B=[{id:52272850826,number:127,date:"2026-12-28",sha:"def78a8d6a586c4a8778159129f0169013bc2231",tests:51,first:51,api:29,contracts:5,journeys:2,ui:15,retries:0,flaky:0},{id:51762100751,number:124,date:"2026-12-25",sha:"def78a8d6a586c4a8778159129f0169013bc2231",tests:51,first:51,api:29,contracts:5,journeys:2,ui:15,retries:0,flaky:0},{id:51552538212,number:123,date:"2026-12-24",sha:"def78a8d6a586c4a8778159129f0169013bc2231",tests:51,first:51,api:29,contracts:5,journeys:2,ui:15,retries:0,flaky:0},{id:51316231757,number:122,date:"2026-12-23",sha:"def78a8d6a586c4a8778159129f0169013bc2231",tests:51,first:51,api:29,contracts:5,journeys:2,ui:15,retries:0,flaky:0},{id:51295594016,number:119,date:"2026-12-23",sha:"0a182afe03c8ffe8fc26a53edc2c72245ec40234",tests:51,first:51,api:29,contracts:5,journeys:2,ui:15,retries:0,flaky:0}];function I(){const{t}=h(),s=B[0],o=[["API",s.api],["UI",s.ui],[t("portfolio.contracts"),s.contracts],[t("portfolio.journeys"),s.journeys]];return e.jsxs("section",{className:"lab-sample","aria-labelledby":"sample-heading",children:[e.jsxs("div",{className:"kicker",children:[t("portfolio.sample")," · ",s.date]}),e.jsxs("h2",{id:"sample-heading",children:[t("portfolio.integrationTests")," · #",s.number]}),e.jsx("dl",{children:o.map(([a,n])=>e.jsxs("div",{children:[e.jsx("dt",{children:a}),e.jsx("dd",{children:n}),e.jsx("span",{"aria-hidden":!0,style:{width:n/s.tests*100+"%"}})]},a))}),e.jsxs("table",{children:[e.jsx("caption",{children:t("portfolio.reliability")}),e.jsx("thead",{children:e.jsxs("tr",{children:[e.jsx("th",{scope:"col",children:t("portfolio.run")}),e.jsx("th",{scope:"col",children:t("portfolio.firstPass")}),e.jsx("th",{scope:"col",children:t("portfolio.retries")}),e.jsx("th",{scope:"col",children:t("portfolio.flaky")})]})}),e.jsx("tbody",{children:B.map(a=>e.jsxs("tr",{children:[e.jsxs("th",{scope:"row",children:[e.jsxs("a",{className:"text-link",href:y+"/actions/runs/"+a.id,children:["#",a.number,e.jsx(b,{size:14,"aria-hidden":!0})]}),e.jsx("time",{dateTime:a.date,children:a.date})]}),e.jsxs("td",{children:[a.first," / ",a.tests]}),e.jsx("td",{children:a.retries}),e.jsx("td",{children:a.flaky})]},a.id))})]}),e.jsx("p",{children:t("portfolio.flakyInfo")})]})}const z=v({workflow_runs:N(v({id:k().int().positive(),run_number:k().int().positive(),run_attempt:k().int().positive(),created_at:L(),head_branch:R("main"),status:T(),conclusion:T().nullable()})).max(10)});function O(t){const{workflow_runs:s}=z.parse(t),o=s.map(i=>{const c=i.status!=="completed"?"pending":i.conclusion==="success"?"passed":["failure","timed_out","startup_failure","action_required"].includes(i.conclusion??"")?"failed":"excluded";return{id:i.id,number:i.run_number,attempt:i.run_attempt,date:i.created_at,url:y+"/actions/runs/"+i.id,outcome:c}}),a=o.filter(i=>i.outcome==="passed").length,n=a+o.filter(i=>i.outcome==="failed").length,r=n?Math.round(100*a/n):null;return{runs:o,total:n,passed:a,rate:r}}const _=new Map;async function D(t,s,o=!1){const a=_.get(t);if(!o&&a&&Date.now()-a.at<5*6e4)return a;const r=await fetch("https://api.github.com/repos/gorpapyan/quality-engineering-lab/actions/workflows/"+t+".yml/runs?branch=main&per_page=10",{signal:s,credentials:"omit",referrerPolicy:"no-referrer",cache:"no-store"});if(!r.ok)throw new Error("Workflow history unavailable");const c={summary:O(await r.json()),at:Date.now()};return s.aborted||_.set(t,c),c}const W={passed:P,failed:S,excluded:q,pending:F},$=["quality","agent-evals"];function G({workflow:t}){const{language:s,t:o}=h(),[a,n]=d.useState(),[r,i]=d.useState("loading"),[c,p]=d.useState(0);d.useEffect(()=>{let l=!0;const x=new AbortController,w=window.setTimeout(()=>x.abort(),7e3);return i("loading"),D(t,x.signal,c>0).then(C=>{l&&(n(C),i("ready"))}).catch(()=>{l&&i("unavailable")}).finally(()=>window.clearTimeout(w)),()=>{l=!1,window.clearTimeout(w),x.abort()}},[t,c]);const g=o("portfolio."+t),f=new Intl.DateTimeFormat(s==="am"?"hy":s,{month:"short",day:"numeric",hour:"2-digit",minute:"2-digit"}),u=a?.summary,m=u?.runs[0];return e.jsxs("article",{className:"history","aria-label":g,"aria-busy":r==="loading",children:[e.jsxs("div",{className:"section-title",children:[e.jsx("h3",{children:e.jsxs("a",{className:"text-link",href:y+"/actions/workflows/"+t+".yml?query=branch%3Amain",children:[g,e.jsx(b,{size:16,"aria-hidden":!0})]})}),e.jsx("button",{type:"button",className:"refresh",onClick:()=>p(l=>l+1),"aria-label":o("portfolio.refresh")+" · "+g,disabled:r==="loading",children:e.jsx(V,{size:17,"aria-hidden":!0})})]}),e.jsxs("div",{role:"status",children:[r==="loading"&&e.jsx("p",{children:o("loading")}),r==="unavailable"&&e.jsx("p",{children:o(a?"portfolio.stale":"portfolio.noHistory")}),r==="ready"&&!m&&e.jsx("p",{children:o("portfolio.noRuns")})]}),u&&m&&a&&e.jsxs(e.Fragment,{children:[e.jsxs("div",{className:"run-rate",children:[e.jsx("strong",{children:u.rate===null?"—":u.rate+"%"}),e.jsx("span",{children:u.total?u.passed+" / "+u.total+" "+o("portfolio.runsPassed"):o("portfolio.noRuns")})]}),e.jsx("ol",{className:"run-strip",children:[...u.runs].reverse().map(l=>{const x=W[l.outcome],w="#"+l.number+" · "+o("portfolio."+l.outcome)+" · "+f.format(new Date(l.date))+" · "+o("portfolio.attempt")+" "+l.attempt;return e.jsx("li",{children:e.jsx("a",{className:l.outcome,href:l.url,title:w,"aria-label":w,children:e.jsx(x,{size:16,"aria-hidden":!0})})},l.id)})}),e.jsxs("div",{className:"last-run",children:[e.jsxs("a",{className:"text-link",href:m.url,children:["#",m.number," · ",o("portfolio."+m.outcome)]}),e.jsxs("time",{dateTime:new Date(a.at).toISOString(),children:[o("portfolio.checked")," ",f.format(a.at)]})]})]})]})}function U(){const{t}=h();return e.jsxs("section",{className:"run-dashboard","aria-labelledby":"ci-title",children:[e.jsx("div",{className:"kicker",children:"GitHub Actions · main"}),e.jsx("h2",{id:"ci-title",children:t("portfolio.history")}),e.jsx("p",{children:t("portfolio.historyInfo")}),e.jsx("div",{className:"histories",children:$.map(s=>e.jsx(G,{workflow:s},s))})]})}const K=`import { expect, test } from '@playwright/test';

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
`,Q=`import { test, expect, type Page } from '@playwright/test';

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
    test(\`\${language} at \${width}px supports the main public journeys\`, async ({ page }) => {
      await fixtures(page);
      await page.setViewportSize({ width, height: 850 });
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(base);
      await page.locator('button[aria-controls="site-nav"]').click();
      await page.locator('header select').selectOption(language);
      await page.keyboard.press('Escape');
      await expect(page.locator('html')).toHaveAttribute('lang', html);
      await expect(page.getByText(role, { exact: true })).toBeVisible();
      const checkLayout = async () => {
        await expect(page.locator('body')).not.toContainText('[missing:', { useInnerText: true });
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      };
      const navigate = async (path: string) => {
        await page.locator('button[aria-controls="site-nav"]').click();
        await page.locator(\`nav a[href="\${base}\${path}"]\`).click();
        await expect(page.locator('main h1')).toBeVisible();
        await checkLayout();
      };
      await expect(page.getByText('Fixture project')).toBeVisible();
      await checkLayout();
      await page.getByRole('link', { name: checkoutCta }).click();
      await expect(page).toHaveURL(/\\/work\\/checkout$/);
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
  await page.locator('button[aria-controls="site-nav"]').click();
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
  await expect(page.locator('.intro a[href$="/work/checkout"]')).toHaveCount(0);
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
`;function X(){const{t}=h(),[s,o]=d.useState(!1),a=[42,42],n=s?[42,43]:[42];return e.jsxs("section",{className:"replay",children:[e.jsxs("div",{children:[e.jsx("div",{className:"kicker",children:t("portfolio.sim")}),e.jsx("h2",{children:t("portfolio.labTeaser")}),e.jsx("p",{children:t("portfolio.simInfo")}),e.jsxs("label",{children:[e.jsx("input",{type:"checkbox",checked:s,onChange:r=>o(r.target.checked)}),t("portfolio.try")]})]}),e.jsxs("div",{className:"checks","aria-live":"polite",children:[e.jsxs("div",{children:["POST /orders ",e.jsxs("span",{children:["#",a[0]]})]}),e.jsxs("div",{children:["POST /orders ",e.jsxs("span",{children:["#",a[1]]})]}),e.jsxs("div",{children:[t("portfolio.rows")," ",e.jsx("span",{children:n.map(r=>"#"+r).join(", ")})]}),e.jsxs("div",{children:["API · first.id === retry.id ",e.jsx("strong",{children:t("portfolio.pass")})]}),e.jsxs("div",{children:["SQL · COUNT(*) = 1 ",e.jsx("strong",{className:n.length===1?"":"failure",children:t(n.length===1?"portfolio.pass":"portfolio.fail")})]})]})]})}function Z(){const{language:t,t:s}=h(),[o,a]=d.useState(),[n,r]=d.useState();function i(){const c=performance.getEntriesByType("navigation")[0];c&&c.loadEventEnd>0&&r(Math.round(c.loadEventEnd));const p=document.documentElement,g=document.querySelector("main#main-content"),f=document.querySelectorAll("h1");a({pageLang:p.lang===(t==="am"?"hy":t),pageHeading:f.length===1&&f[0].textContent?.trim()===s("portfolio.lab"),pageSkip:!!g?.matches('[tabindex="-1"]')&&!!document.querySelector('a[href="#main-content"]'),pageWidth:p.scrollWidth<=p.clientWidth})}return e.jsxs("div",{className:"page-checks",children:[e.jsxs("button",{type:"button",className:"action",onClick:i,"aria-controls":"check-results",children:[e.jsx(A,{size:16,"aria-hidden":"true"}),s("portfolio.runChecks")]}),e.jsxs("div",{id:"check-results","aria-live":"polite","aria-atomic":"true",children:[n!==void 0&&e.jsxs("p",{children:[s("portfolio.loadTime")," · ",n," ms"]}),o&&e.jsx("div",{className:"checks",children:Object.entries(o).map(([c,p])=>e.jsxs("div",{children:[e.jsx("span",{children:s("portfolio."+c)}),e.jsx("strong",{className:p?"":"failure",children:s(p?"portfolio.pass":"portfolio.fail")})]},c))})]})]})}function Y(){const{t,language:s}=h(),{isFeatureEnabled:o}=E();return e.jsxs("div",{className:"wrap page",children:[e.jsx("h1",{children:t("portfolio.lab")}),e.jsx("p",{className:"lede",children:t("portfolio.labOverview")}),e.jsx(X,{}),o("work_section")&&e.jsxs(H,{className:"text-link",to:"/work/checkout",children:[t("portfolio.read")," ",e.jsx(M,{size:17})]}),e.jsx(I,{}),e.jsxs("section",{className:"band",children:[e.jsx("div",{className:"kicker",children:"Quality Engineering Lab"}),e.jsx("h2",{children:t("portfolio.snapshot")}),e.jsx("p",{children:t("portfolio.results")}),e.jsxs("div",{className:"actions",children:[e.jsxs("a",{className:"action",href:y+"/actions/runs/50286265475",children:[t("portfolio.snapshotLink")," ",e.jsx(b,{size:17})]}),e.jsxs("a",{className:"text-link",href:y,children:[t("portfolio.source")," ",e.jsx(b,{size:17})]})]})]}),e.jsx(U,{}),e.jsxs("section",{className:"band",children:[e.jsx("h2",{children:t("portfolio.siteTests")}),e.jsx(Z,{},s),e.jsx("p",{children:t("portfolio.suite")}),e.jsx("pre",{children:e.jsxs("code",{children:["npm run dev",`
`,"npm run test:ui -- tests/khustup.spec.ts tests/portfolio.spec.ts"]})}),[["portfolio.modelTests",K],["portfolio.labTests",Q]].map(([a,n])=>e.jsxs("details",{children:[e.jsx("summary",{children:t(a)}),e.jsx("pre",{tabIndex:0,children:e.jsx("code",{children:n})})]},a))]})]})}export{Y as LabPage};
