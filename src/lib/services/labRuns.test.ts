import { describe, expect, it } from 'vitest';
import { summarizeRuns } from './labRuns';

function run(id: number, conclusion: string | null) {
  return {
    id, run_number: id, run_attempt: 1, head_branch: 'main', created_at: '2026-12-10T00:00:00Z',
    status: conclusion ? 'completed' : 'in_progress', conclusion,
  };
}

describe('Quality Engineering Lab workflow history', () => {
  it('counts successful and failed workflows once and excludes cancelled or pending runs', () => {
    const data = summarizeRuns({ workflow_runs: [
      { ...run(5, 'success'), run_attempt: 2 }, run(4, 'timed_out'), run(3, 'failure'), run(2, 'cancelled'), run(1, null),
    ] });
    expect(data).toMatchObject({ total: 3, passed: 1, rate: 33 });
    expect(data.runs.map(r => r.outcome)).toEqual(['passed', 'failed', 'failed', 'excluded', 'pending']);
  });

  it('distinguishes a zero pass rate from unavailable results', () => {
    expect(summarizeRuns({ workflow_runs: [run(1, 'failure')] }).rate).toBe(0);
    expect(summarizeRuns({ workflow_runs: [run(1, 'skipped')] }).rate).toBeNull();
    expect(summarizeRuns({ workflow_runs: [] }).rate).toBeNull();
  });

  it('rejects invalid records and constructs links only from numeric run IDs', () => {
    expect(() => summarizeRuns({ workflow_runs: [run(-1, 'success')] })).toThrow();
    const { runs } = summarizeRuns({ workflow_runs: [{ ...run(1, 'success'), html_url: 'https://example.org' }] });
    expect(runs[0].url).toBe('https://github.com/gorpapyan/quality-engineering-lab/actions/runs/1');
  });
});
