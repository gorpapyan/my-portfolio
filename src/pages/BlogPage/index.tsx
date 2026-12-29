import { Link, useOutletContext } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { usePublicBlogPosts } from '../../lib/services/usePublicBlogPosts';
import type { PublicFeatureFlags } from '../../lib/services/usePublicFeatureFlags';
import { studies } from '../../content/studies';

const caseSlugs = ['stabilized-ui-e2e-saas', 'deterministic-e2e-service-virtualization', 'integration-tests-enrichment-service'];

export function NotesPreview() {
  const { t } = useLanguage();
  return (
    <section className="band">
      <h2>{t('portfolio.notes')}</h2>
      <Link className="note-row" to="/blog">
        <div><h3>{t('portfolio.note.ai')}</h3><p>{t('portfolio.ai.lesson')}</p></div>
        <ArrowRight size={19} />
      </Link>
    </section>
  );
}

export function PublishedNotes({ home = false, latest = true, cases = false }:
  { home?: boolean; latest?: boolean; cases?: boolean }) {
  const { language, t } = useLanguage();
  const { blogPosts, isLoading, error } = usePublicBlogPosts(language);
  const posts = home ? blogPosts.filter((post, i) =>
    (cases && caseSlugs.includes(post.slug)) || (latest && i < 3)) : blogPosts;
  if (isLoading || error || !posts.length) return home ? <NotesPreview /> : null;
  return (
    <section className="band">
      <div className="section-title">
        <h2>{t(home ? 'portfolio.notes' : 'portfolio.published')}</h2>
        {home && <Link className="text-link" to="/blog">{t('viewAll')} <ArrowRight size={17} /></Link>}
      </div>
      {posts.map(post => (
        <Link className="note-row" key={post.id} to={'/blog/' + post.slug}>
          <div><h3>{post.title}</h3><p>{post.excerpt}</p></div><ArrowRight size={19} />
        </Link>
      ))}
    </section>
  );
}

export function BlogPage() {
  const { isLoading, error } = useOutletContext<PublicFeatureFlags>();
  const { t } = useLanguage();
  return (
    <div className="wrap page reading">
      <h1>{t('portfolio.notes')}</h1>
      <p className="lede">{t('portfolio.notesIntro')}</p>
      {studies.map(({ id, source }) => (
        <details key={id}>
          <summary>{t(`portfolio.note.${id}`)}</summary>
          <p>{t(`portfolio.${id}.decision`)}</p>
          <p>{t(`portfolio.${id}.lesson`)}</p>
          <a className="text-link" href={source}>{t('portfolio.source')} <ArrowUpRight size={16} /></a>
        </details>
      ))}
      {!isLoading && !error && <PublishedNotes />}
    </div>
  );
}
