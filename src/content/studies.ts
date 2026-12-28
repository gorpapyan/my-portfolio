export const labRepo = 'https://github.com/gorpapyan/quality-engineering-lab';
const isolation = 'https://github.com/gorpapyan/playwright-ci-isolation-demo';
export const snapshot = labRepo + '/tree/60cce8e3696eb7d1f51273d90ceb2662e5212da0';
const files = snapshot.replace('/tree/', '/blob/');
const orders = files + '/tests/api/orders.spec.ts';

export const studies = [
  {
    id: 'checkout',
    stack: 'Playwright · TypeScript · PostgreSQL',
    source: orders,
    evidence: files + '/docs/interview-walkthrough.md',
    command: "npm test -- --project=api --grep 'ORD-1 repeated order replay'",
  },
  {
    id: 'isolation',
    stack: 'Playwright · Node.js',
    source: isolation,
    evidence: isolation + '/blob/main/reports/results.json',
    command: 'npm run demo',
  },
  {
    id: 'events',
    stack: 'Webhooks · REST API · SQL',
    source: orders,
    evidence: files + '/contracts/business-risks.json',
    command: "npm test -- --project=api --grep 'PAY-1 duplicate provider callback'",
  },
  {
    id: 'ai',
    stack: 'TypeScript · AI evals',
    source: files + '/evals/executable-plan.ts',
    evidence: labRepo + '/actions/runs/50286265468',
    command: 'npm run eval:study -- --repeat 2',
  },
] as const;
