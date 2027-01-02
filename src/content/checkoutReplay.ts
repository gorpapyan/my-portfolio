// A local simulation. The API response alone cannot reveal a duplicate write.
export function checkoutReplay(duplicate: boolean) {
  return { responses: [42, 42], stored: duplicate ? [42, 43] : [42] };
}

export interface Experiment {
  duplicate: boolean;
  api: boolean;
  sql: boolean;
  phase: 'ready' | 'edited' | 'done';
}

export const initialExperiment: Experiment = { duplicate: true, api: true, sql: false, phase: 'ready' };

// A passing assertion and a safe checkout are independent conclusions.
export function evaluateReplay({ duplicate, api, sql }: Experiment) {
  if (!api && !sql) return null;
  const { responses, stored } = checkoutReplay(duplicate);
  const sameId = responses[0] === responses[1];
  const singleOrder = stored.length === 1;
  const passed = (!api || sameId) && (!sql || singleOrder);
  return {
    responses, stored, sameId, singleOrder, passed,
    finding: singleOrder ? 'clean' : passed ? 'missed' : 'caught',
  };
}
