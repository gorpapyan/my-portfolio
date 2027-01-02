import type { LocalizedBlogPost } from '../../lib/services/usePublicBlogPosts';
import type { studies } from '../../content/studies';

type StudyId = typeof studies[number]['id'];

export const noteViews = ['all', 'field', 'articles'] as const;
export type NoteView = typeof noteViews[number];

export function noteView(search: URLSearchParams): NoteView {
  const view = search.get('view');
  return view === 'field' || view === 'articles' ? view : 'all';
}

export const contentLang = (language: string) => language === 'am' ? 'hy' : language;

export function publicationDate(date: string, language: string) {
  const parsed = new Date(date);
  return Number.isNaN(parsed.getTime()) ? null : new Intl.DateTimeFormat(contentLang(language), {
    dateStyle: 'medium', timeZone: 'UTC',
  }).format(parsed);
}

const studyBySlug: Partial<Record<string, StudyId>> = {
  'checkout-retry': 'checkout',
  'would-your-test-catch-a-duplicate-order': 'checkout',
  'isolating-data-in-parallel-api-tests': 'isolation',
  'taming-flaky-tests-storagestate-timeouts-and-data-isolation': 'isolation',
};

export function relatedStudy(slug: string) {
  return Object.prototype.hasOwnProperty.call(studyBySlug, slug) ? studyBySlug[slug] : undefined;
}

export function relatedArticles(current: LocalizedBlogPost, posts: LocalizedBlogPost[]) {
  const study = relatedStudy(current.slug);
  const candidates = posts.filter(post => post.slug !== current.slug);
  return candidates.sort((a, b) => {
    const relevance = (post: LocalizedBlogPost) =>
      (study && relatedStudy(post.slug) === study ? 2 : 0) + (post.language === current.language ? 1 : 0);
    return relevance(b) - relevance(a);
  }).slice(0, 3);
}

export interface NotesOrigin {
  key: string;
  search: string;
  id: string;
  scroll: number;
  offset: number;
  expanded: string[];
}

// The last Notes visit also covers native Back, which restores the original history entry.
let lastVisit: NotesOrigin | undefined;

export function rememberNotes(key: string, search: string, element: HTMLElement) {
  lastVisit = {
    key, search, id: element.id, scroll: window.scrollY,
    offset: element.getBoundingClientRect().top,
    expanded: [...document.querySelectorAll('.field-notes details[open]')].map(item => item.id),
  };
  return lastVisit;
}

export function notesVisit(key: string, search: string) {
  return lastVisit?.key === key && lastVisit.search === search ? lastVisit : undefined;
}
