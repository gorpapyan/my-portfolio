import { describe, expect, it } from 'vitest';
import { evaluateReplay, initialExperiment } from './checkoutReplay';

describe('checkout evidence', () => {
  it('never scores an empty selection', () => {
    expect(evaluateReplay({ ...initialExperiment, api: false })).toBeNull();
  });

  for (const [api, sql] of [[true, false], [true, true], [false, true]]) {
    it(`distinguishes detection from a passing assertion (API ${api}, SQL ${sql})`, () => {
      const config = { ...initialExperiment, api, sql };
      expect(evaluateReplay(config)).toMatchObject({
        responses: [42, 42], stored: [42, 43], passed: !sql, finding: sql ? 'caught' : 'missed',
      });
      expect(evaluateReplay({ ...config, duplicate: false })).toMatchObject({
        responses: [42, 42], stored: [42], passed: true, finding: 'clean',
      });
    });
  }
});
