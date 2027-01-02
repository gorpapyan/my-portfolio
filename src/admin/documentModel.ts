import { AboutDataSchema, type AboutData } from '../data/cv.schema';

export type DocumentIssue = { path: string; kind: 'parse' | 'schema' | 'unknown' };
export type DocumentCheck = { ok: true; data: AboutData } | { ok: false; issues: DocumentIssue[] };

export function validateDocument(raw: string): DocumentCheck {
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return { ok: false, issues: [{ path: '', kind: 'parse' }] };
  }
  const result = AboutDataSchema.safeParse(value);
  if (result.success) return { ok: true, data: result.data };
  return { ok: false, issues: result.error.issues.flatMap<DocumentIssue>(issue =>
    issue.code === 'unrecognized_keys'
      ? issue.keys.map(key => ({ path: pointer([...issue.path, key]), kind: 'unknown' }))
      : [{ path: pointer(issue.path), kind: 'schema' }]) };
}

function pointer(parts: readonly PropertyKey[]) {
  return '/' + parts.map(part => String(part).replace(/~/g, '~0').replace(/\//g, '~1')).join('/');
}

export function documentText(data: AboutData) {
  return JSON.stringify(data, null, 2);
}

type Change = { path: string; before: unknown; after: unknown };

function record(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

export function documentChanges(before: AboutData, after: AboutData): Change[] {
  const changes: Change[] = [];
  function visit(left: unknown, right: unknown, path: string[]) {
    if (left === right) return;
    if (Array.isArray(left) && Array.isArray(right)) {
      for (let index = 0; index < Math.max(left.length, right.length); index++) {
        visit(left[index], right[index], [...path, String(index)]);
      }
    } else if (record(left) && record(right)) {
      for (const key of [...new Set([...Object.keys(left), ...Object.keys(right)])].sort()) {
        visit(Object.prototype.hasOwnProperty.call(left, key) ? left[key] : undefined,
          Object.prototype.hasOwnProperty.call(right, key) ? right[key] : undefined, [...path, key]);
      }
    } else changes.push({ path: pointer(path), before: left, after: right });
  }
  visit(before, after, []);
  return changes;
}

export type DocumentGroupName = 'experience' | 'education' | 'languages' | 'keyResults';
export type DocumentSection = 'profile' | 'links' | DocumentGroupName | 'skills' | 'json';
export const documentSections: readonly DocumentSection[] = [
  'profile', 'links', 'experience', 'keyResults', 'skills', 'education', 'languages', 'json',
];
