import type { BlogPostInsert } from '../../types/database.types';

export type ArticleDraft = { values: Partial<BlogPostInsert>; revision?: string };
export type ArticleList = { query: string; status: string; sort: string; page: number; size: number };

export function readArticleSession<T>(key: string): T | undefined {
  try {
    const saved = sessionStorage.getItem(key);
    return saved ? JSON.parse(saved) as T : undefined;
  } catch {
    return undefined;
  }
}

export function writeArticleSession(key: string, value?: ArticleDraft | ArticleList) {
  try {
    if (value === undefined) sessionStorage.removeItem(key);
    else sessionStorage.setItem(key, JSON.stringify(value));
  } catch {
    // The current editor remains usable if browser storage is unavailable.
  }
}
