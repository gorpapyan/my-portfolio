import type { ReactNode } from 'react';
import { sizes, type usePagination } from './collectionState';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '../../components/shared/Button';
import { SearchField } from '../../components/shared/Field';
import { useLanguage } from '../../context/LanguageContext';

export function Pagination({ page, pages, size, total, first, last, setPage, changeSize }: ReturnType<typeof usePagination>) {
  const { t, language } = useLanguage();
  const number = new Intl.NumberFormat(language === 'am' ? 'hy' : language);
  return <nav className="admin-pagination" aria-label={t('portfolio.dashboard.pagination')}>
    <label>{t('portfolio.dashboard.rows')} <select className="admin-select" value={size}
      onChange={event => changeSize(Number(event.target.value))}>
      {sizes.map(value => <option key={value} value={value}>{number.format(value)}</option>)}
    </select></label>
    <span role="status">{number.format(first)}–{number.format(last)} / {number.format(total)}</span>
    <div>
      <Button variant="secondary" aria-label={t('portfolio.dashboard.previous')} aria-disabled={page === 1}
        onClick={() => { if (page > 1) setPage(page - 1); }}><ChevronLeft aria-hidden /></Button>
      <Button variant="secondary" aria-label={t('portfolio.dashboard.next')} aria-disabled={page === pages}
        onClick={() => { if (page < pages) setPage(page + 1); }}><ChevronRight aria-hidden /></Button>
    </div>
  </nav>;
}

export function CollectionTools({ query, change, count, children }: {
  query: string; change: (value: string) => void; count: number; children?: ReactNode;
}) {
  const { t } = useLanguage();
  return <div className="admin-collection-tools">
    <SearchField label={t('portfolio.dashboard.search')} value={query} onChange={change} count={count} />
    {children}
  </div>;
}

export function NoMatches({ clear }: { clear?: () => void }) {
  const { t } = useLanguage();
  return <div className="admin-empty"><p role="status">{t(clear ? 'portfolio.dashboard.noMatches' : 'portfolio.dashboard.empty')}</p>
    {clear && <Button variant="secondary" onClick={clear}>{t('portfolio.dashboard.reset')}</Button>}
  </div>;
}
