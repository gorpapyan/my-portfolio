import { describe, expect, it } from 'vitest';
import { documentChanges, documentText, validateDocument } from './documentModel';

const raw = JSON.stringify({
  header: { titleKey: 'about.title', subtitleKey: 'about.subtitle' },
  aboutMe: { professionalJourney: ['Որակ', 'Testing'], philosophy: ['Practice'], toolbox: ['Tools'] },
  keyResults: [{ summary: 'No failures', metrics: { errors: 0, 'SLO / QA': '99%' }, year: 2026 }],
  languages: [{ name: 'Հայերեն', level: 'Native' }],
  experience: [{ company: 'Fixture', role: 'QA', start: '2020', end: '2024', summary: 'Worked', location: 'US', bullets: ['One'], tech: ['TS'] }],
  education: [{ school: 'School', degree: 'BS', start: '2018', end: '2020', details: ['Math'] }],
  skills: { core: ['Testing'], tooling: ['TS'], platforms: ['Web'], soft: ['Writing'] },
  links: Object.fromEntries([['custom / label', 'https://example.test'], ['__proto__', 'https://example.test/public']]),
});

function normalized(text: string) {
  const check = validateDocument(text);
  if (!check.ok) throw new Error(JSON.stringify(check.issues));
  return check.data;
}

describe('About data document model', () => {
  it('round-trips all supported field types, Unicode, free-form labels and zero', () => {
    const original = JSON.parse(raw);
    const document = normalized(raw);
    expect(JSON.parse(documentText(document))).toEqual(original);
    expect(normalized(documentText(document))).toEqual(document);
  });

  it('reports syntax, schema and unsupported paths separately', () => {
    expect(validateDocument('{')).toEqual({ ok: false, issues: [{ path: '', kind: 'parse' }] });
    const candidate = JSON.parse(raw);
    candidate.experience[0].role = 123;
    candidate.education[0]['other/key'] = 'unknown';
    candidate.identity = { name: 'Outside About data' };
    const check = validateDocument(JSON.stringify(candidate));
    expect(check).toEqual({ ok: false, issues: expect.arrayContaining([
      { path: '/experience/0/role', kind: 'schema' },
      { path: '/education/0/other~1key', kind: 'unknown' },
      { path: '/identity', kind: 'unknown' },
    ]) });
  });

  it('tracks value changes and list order without treating object-key order as edits', () => {
    const before = normalized(raw);
    const reordered = { ...before, links: Object.fromEntries(Object.entries(before.links).reverse()) };
    expect(documentChanges(before, reordered)).toEqual([]);
    const updated = { ...before, aboutMe: { ...before.aboutMe,
      professionalJourney: [...before.aboutMe.professionalJourney].reverse() },
      experience: [{ ...before.experience[0], role: 'QE' }] };
    expect(documentChanges(before, updated)).toEqual([
      { path: '/aboutMe/professionalJourney/0', before: 'Որակ', after: 'Testing' },
      { path: '/aboutMe/professionalJourney/1', before: 'Testing', after: 'Որակ' },
      { path: '/experience/0/role', before: 'QA', after: 'QE' },
    ]);
  });
});
