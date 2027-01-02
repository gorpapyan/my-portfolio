import { describe, expect, it } from 'vitest';
import { compactApproved, cvEditions } from './cvEditions';

describe('compact CV approval', () => {
  const hosted = cvEditions.hosted.sha256;
  const compact = cvEditions.compact.sha256;

  it('offers the approved pair unless explicitly withheld', () => {
    expect(compactApproved(hosted, compact)).toBe(true);
    expect(compactApproved(hosted, compact, compact)).toBe(true);
    expect(compactApproved(hosted, compact, '')).toBe(false);
    expect(compactApproved(hosted, compact, 'disabled')).toBe(false);
  });

  it('requires a new review when either file changes, even with a matching setting', () => {
    const replacement = '0'.repeat(64);
    expect(compactApproved(replacement, compact, compact)).toBe(false);
    expect(compactApproved(hosted, replacement, replacement)).toBe(false);
  });
});
