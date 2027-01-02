import { z } from 'zod';
import { labRepo } from '../../content/studies';

const runsResponse = z.object({
  workflow_runs: z.array(z.object({
    id: z.number().int().positive(),
    run_number: z.number().int().positive(),
    run_attempt: z.number().int().positive(),
    created_at: z.iso.datetime(),
    head_branch: z.literal('main'),
    status: z.string(),
    conclusion: z.string().nullable(),
  })).max(10),
});

export type Workflow = 'quality' | 'agent-evals';

export function summarizeRuns(payload: unknown) {
  const { workflow_runs } = runsResponse.parse(payload);
  const runs = workflow_runs.map(run => {
    const outcome = run.status !== 'completed' ? 'pending' :
      run.conclusion === 'success' ? 'passed' :
      ['failure', 'timed_out', 'startup_failure', 'action_required'].includes(run.conclusion ?? '') ? 'failed' : 'excluded';
    return {
      id: run.id, number: run.run_number, attempt: run.run_attempt,
      date: run.created_at, url: labRepo + '/actions/runs/' + run.id, outcome,
    } as const;
  });
  const passed = runs.filter(run => run.outcome === 'passed').length;
  const total = passed + runs.filter(run => run.outcome === 'failed').length;
  const rate = total ? Math.round(100 * passed / total) : null;
  return { runs, total, passed, rate };
}

export type RunSummary = ReturnType<typeof summarizeRuns>;

const cache = new Map<Workflow, { at: number; summary: RunSummary }>();

export const workflowLifetime = 5 * 60_000;

export function cachedRuns(workflow: Workflow) {
  return cache.get(workflow);
}

export async function loadRuns(workflow: Workflow, signal: AbortSignal, refresh = false) {
  const existing = cache.get(workflow);
  if (!refresh && existing && Date.now() - existing.at < workflowLifetime) return existing;
  const api = 'https://api.github.com/repos/gorpapyan/quality-engineering-lab/actions/workflows/';
  const response = await fetch(api + workflow + '.yml/runs?branch=main&per_page=10', {
    signal,
    credentials: 'omit',
    referrerPolicy: 'no-referrer',
    cache: 'no-store',
  });
  if (!response.ok) throw new Error('Workflow history unavailable');
  const summary = summarizeRuns(await response.json());
  const entry = { summary, at: Date.now() };
  if (!signal.aborted) cache.set(workflow, entry);
  return entry;
}
