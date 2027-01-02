import { Link, useLocation, useNavigate, useNavigationType, useOutletContext, useSearchParams } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, ChevronDown } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { usePublicBlogPosts } from '../../lib/services/usePublicBlogPosts';
import type { PublicFeatureFlags } from '../../lib/services/usePublicFeatureFlags';
import { studies } from '../../content/studies';
import { useEffect, type MouseEvent } from 'react';
import { AsyncContent } from '../../components/shared/AsyncContent';
import { NoteLink } from './NoteLink';
import { noteView, noteViews, notesVisit, rememberNotes, type NotesOrigin } from './reading';
import '../../styles/reading.css';

const caseSlugs = ['stabilized-ui-e2e-saas', 'deterministic-e2e-service-virtualization', 'integration-tests-enrichment-service'];

export function PublishedNotes({ home = false, latest = true, cases = false }:
  { home?: boolean; latest?: boolean; cases?: boolean }) {
  const { language, t } = useLanguage();
  const { blogPosts, isLoading, error } = usePublicBlogPosts(language);
  const posts = home ? blogPosts.filter((post, i) =>
    (cases && caseSlugs.includes(post.slug)) || (latest && i < 3)) : blogPosts;
  if (isLoading || error || !posts.length) return null;
  return (
    <section className="band">
      <div className="section-title">
        <h2>{t('portfolio.published')}</h2>
        {home && <Link className="text-link" to="/blog">{t('viewAll')} <ArrowRight size={17} /></Link>}
      </div>
      {posts.map(post => (
        <Link className="note-row" key={post.id} to={'/blog/' + post.slug}>
          <div lang={post.language === 'am' ? 'hy' : post.language}>
            <h3>{post.title}</h3><p>{post.excerpt}</p>
            {post.language === 'en' && language !== 'en' && <small>English</small>}
          </div>
          <ArrowRight size={19} aria-hidden />
        </Link>
      ))}
    </section>
  );
}


export function BlogPage() {
  const flags = useOutletContext<PublicFeatureFlags>();
  const { t } = useLanguage();
  const [params, setParams] = useSearchParams();
  const view = noteView(params);
  return <div className="wrap page notes-page">
    <header className="reading-header">
      <h1>{t('portfolio.notes')}</h1>
      <p className="lede">{t('portfolio.notesIntro')}</p>
    </header>
    <div className="note-filters" role="group" aria-label={t('portfolio.reading.filter')}>
      {noteViews.map(option => <button className="btn btn-quiet" type="button" key={option}
        aria-pressed={view === option} onClick={() => {
          if (view === option) return;
          const next = new URLSearchParams(params);
          if (option === 'all') next.delete('view');
          else next.set('view', option);
          setParams(next);
        }}>{t('portfolio.reading.' + option)}</button>)}
    </div>
    {flags.isLoading || flags.error
      ? <>
        {view !== 'articles' && <FieldNotes />}
        {view !== 'field' && <AsyncContent isLoading={flags.isLoading} error={flags.error}
          errorMessage={t('portfolio.reading.unavailable')}>{null}</AsyncContent>}
      </>
      : <NotesStream />}
    <div className="reading-actions">
      {flags.isFeatureEnabled('work_section') && <Link className="text-link" to="/work">
        {t('portfolio.workTitle')} <ArrowRight size={16} aria-hidden />
      </Link>}
      <Link className="text-link" to="/lab">{t('portfolio.lab')} <ArrowRight size={16} aria-hidden /></Link>
    </div>
  </div>;
}

function FieldNotes({ expanded }: { expanded?: string[] }) {
  const { t } = useLanguage();
  const { isFeatureEnabled } = useOutletContext<PublicFeatureFlags>();
  return <section className="field-notes reading-section" aria-labelledby="field-notes-title">
    <h2 id="field-notes-title">{t('portfolio.reading.field')}</h2>
    {studies.map(({ id, source }) => <details id={'field-' + id} key={id} open={expanded?.includes('field-' + id)}>
      <summary>
        <span><small className="kicker">{t('portfolio.' + id + '.topic')}</small>
          <strong>{t('portfolio.note.' + id)}</strong></span>
        <ChevronDown size={18} aria-hidden />
      </summary>
      <div className="field-answer">
        <p>{t('portfolio.' + id + '.decision')}</p>
        <p>{t('portfolio.' + id + '.lesson')}</p>
        <div className="reading-actions">
          {isFeatureEnabled('work_section') && <Link className="text-link" to={'/work/' + id}>
            {t('portfolio.reading.case')} <ArrowRight size={16} aria-hidden />
          </Link>}
          <a className="text-link" href={source}>{t('portfolio.source')} <ArrowUpRight size={16} aria-hidden /></a>
        </div>
      </div>
    </details>)}
  </section>;
}

function NotesStream() {
  const { t, language } = useLanguage();
  const { blogPosts, isLoading, error, refreshBlogPosts } = usePublicBlogPosts(language);
  const { key, search, state } = useLocation();
  const [params] = useSearchParams();
  const view = noteView(params);
  const navigate = useNavigate();
  const navigation = useNavigationType();
  const explicit = (state as { notesReturn?: NotesOrigin } | null)?.notesReturn;
  const origin = explicit?.search === search ? explicit
    : navigation === 'POP' ? notesVisit(key, search) : undefined;

  useEffect(() => {
    if (!origin || isLoading) return;
    let cancelled = false;
    let frame = 0;
    void document.fonts.ready.then(() => {
      if (cancelled) return;
      frame = requestAnimationFrame(() => {
        const link = document.getElementById(origin.id);
        const mast = document.querySelector('.mast')?.getBoundingClientRect().height ?? 0;
        if (link) {
          link.focus({ preventScroll: true });
          window.scrollTo(0, window.scrollY + link.getBoundingClientRect().top - Math.max(mast + 8, origin.offset));
        } else {
          document.querySelector<HTMLElement>('.note-filters [aria-pressed="true"]')?.focus({ preventScroll: true });
          window.scrollTo(0, origin.scroll);
        }
      });
    });
    return () => { cancelled = true; cancelAnimationFrame(frame); };
  }, [origin, isLoading, language]);

  function open(event: MouseEvent<HTMLAnchorElement>, slug: string) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const notesOrigin = rememberNotes(key, search, event.currentTarget);
    navigate('/blog/' + slug, { state: { notesOrigin } });
  }

  const [featured, ...more] = blogPosts;
  const available = !isLoading && !error;
  return <>
    {view === 'all' && available && featured && <NoteLink featured post={featured}
      id={'note-' + featured.slug} onClick={event => open(event, featured.slug)} />}
    {view !== 'articles' && <FieldNotes expanded={origin?.expanded} />}
    {view !== 'field' && <section className="reading-section notes-articles" aria-labelledby="notes-articles-title">
      <h2 id="notes-articles-title">{t(view === 'all' && available && featured && more.length
        ? 'portfolio.reading.more' : 'portfolio.reading.articles')}</h2>
      <AsyncContent isLoading={isLoading} error={error} errorMessage={t('portfolio.reading.unavailable')}
        onRetry={() => void refreshBlogPosts()}>
        {blogPosts.length ? (view === 'all' ? more : blogPosts).map(post => <NoteLink key={post.slug} post={post}
          id={'note-' + post.slug} onClick={event => open(event, post.slug)} />)
          : <p role="status">{t('portfolio.reading.empty')}</p>}
        {view === 'all' && blogPosts.length === 1 && <Link className="text-link" to="?view=articles">
          {t('portfolio.reading.allArticles')} <ArrowRight size={16} aria-hidden />
        </Link>}
      </AsyncContent>
    </section>}
  </>;
}
