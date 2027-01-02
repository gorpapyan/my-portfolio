export const labRepo = 'https://github.com/gorpapyan/quality-engineering-lab';
const isolation = 'https://github.com/gorpapyan/playwright-ci-isolation-demo';
export const snapshot = labRepo + '/tree/60cce8e3696eb7d1f51273d90ceb2662e5212da0';
const files = snapshot.replace('/tree/', '/blob/');
const orders = files + '/tests/api/orders.spec.ts';

export const studies = [
  {
    id: 'checkout',
    scope: 'syntheticDemo',
    stack: 'Playwright · TypeScript · PostgreSQL',
    source: orders,
    evidence: labRepo + '/blob/def78a8d6a586c4a8778159129f0169013bc2231/docs/finding-verification.md#worked-example-checkout-replays-mask-duplicate-orders',
    command: "npm test -- --project=api --grep 'ORD-1 repeated order replay'",
  },
  {
    id: 'isolation',
    scope: 'demo',
    stack: 'Playwright · Node.js',
    source: isolation,
    evidence: isolation + '/blob/main/reports/results.json',
    command: 'npm run demo',
  },
  {
    id: 'events',
    scope: 'syntheticDemo',
    stack: 'Webhooks · REST API · SQL',
    source: orders,
    evidence: files + '/contracts/business-risks.json',
    command: "npm test -- --project=api --grep 'PAY-1 duplicate provider callback'",
  },
  {
    id: 'ai',
    scope: 'offlineDemo',
    stack: 'TypeScript · AI evals',
    source: files + '/evals/executable-plan.ts',
    evidence: labRepo + '/actions/runs/50286265468',
    command: 'npm run eval:study -- --repeat 2',
  },
] as const;

export type Study = typeof studies[number];
