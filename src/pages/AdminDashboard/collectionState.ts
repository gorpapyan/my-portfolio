import { useState } from 'react';

export const sizes = [3, 5, 10, 20];

export function usePagination<T>(items: readonly T[], defaultSize = 5, defaultPage = 1) {
  const [page, setPage] = useState(defaultPage);
  const [size, setSize] = useState(defaultSize);
  const pages = Math.max(1, Math.ceil(items.length / size));
  const current = Math.min(page, pages);
  const offset = (current - 1) * size;
  return {
    page: current, requestedPage: page, pages, size, total: items.length,
    first: items.length ? offset + 1 : 0,
    last: Math.min(offset + size, items.length),
    rows: items.slice(offset, offset + size), setPage,
    changeSize(value: number) {
      if (sizes.includes(value)) {
        setSize(value);
        setPage(1);
      }
    },
  };
}

export function matchesQuery(query: string, ...values: (string | null | undefined)[]) {
  return values.filter(Boolean).join(' ').toLocaleLowerCase().includes(query.trim().toLocaleLowerCase());
}

export function useSearchableRows<T>(items: readonly T[], text: (item: T) => string) {
  const [query, setQuery] = useState('');
  const filtered = items.filter(item => matchesQuery(query, text(item)));
  const page = usePagination(filtered);
  return { query, page, change(value: string) { setQuery(value); page.setPage(1); } };
}
