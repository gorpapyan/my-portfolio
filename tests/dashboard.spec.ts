import { test, expect } from '@playwright/test';

test('the Lab reports workflow outcomes and keeps prior results on a refresh failure', async ({ page }) => {
  await page.route('**/rest/v1/**', route => route.fulfill({ json: [] }));
  let unavailable = false;
  await page.route('https://api.github.com/**', route => {
    const url = new URL(route.request().url());
    if (unavailable || url.pathname.endsWith('/agent-evals.yml/runs')) {
      return route.fulfill({ status: 403, json: { message: 'Rate limited' } });
    }
    if (url.searchParams.get('branch') !== 'main') return route.abort();
    const workflow_runs = ['success', 'failure', 'cancelled'].map((conclusion, i) => ({
      id: 30 - i, run_number: 30 - i, head_branch: 'main', run_attempt: 1,
      status: 'completed', conclusion, created_at: '2026-12-05T12:00:00Z',
    }));
    return route.fulfill({ json: { workflow_runs } });
  });
  await page.goto('/my-portfolio/lab');
  const quality = page.getByRole('article', { name: 'Quality engineering', exact: true });
  await expect(quality.getByText('50%')).toBeVisible();
  await expect(quality.getByText('1 / 2 runs passed')).toBeVisible();
  await expect(quality.getByRole('link', { name: /#30 · Passed ·/ })).toHaveAttribute('href',
    'https://github.com/gorpapyan/quality-engineering-lab/actions/runs/30');
  await expect(page.getByText('History unavailable. Open GitHub or retry.')).toBeVisible();
  const reports = page.getByRole('table');
  await expect(reports.getByRole('row')).toHaveCount(6);
  await expect(reports.getByRole('link', { name: '#127' })).toHaveAttribute('href',
    'https://github.com/gorpapyan/quality-engineering-lab/actions/runs/52272850826');
  unavailable = true;
  await quality.getByRole('button', { name: /Refresh/ }).click();
  await expect(quality.getByRole('status')).toContainText('Showing the previous results');
  await expect(quality.getByText('50%')).toBeVisible();
});
