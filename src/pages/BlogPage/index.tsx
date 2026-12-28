import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useBlogService } from '../../lib/services/useBlogService';
import { studies } from '../../content/studies';

const caseSlugs = ['stabilized-ui-e2e-saas', 'deterministic-e2e-service-virtualization', 'integration-tests-enrichment-service'];

export function PublishedNotes({ home = false, latest = true, cases = false }:
  { home?: boolean; latest?: boolean; cases?: boolean }) {
  const { language, t } = useLanguage();
  const { blogPosts, isLoading, error } = useBlogService(language);
  const posts = home ? blogPosts.filter((post, i) =>
    (cases && caseSlugs.includes(post.slug)) || (latest && i < 3)) : blogPosts;
  if (home && !posts.length) return null;
  return (
    <section className="band">
      <div className="section-title">
        <h2>{t(home ? 'portfolio.notes' : 'portfolio.published')}</h2>
        {home && <Link className="text-link" to="/blog">{t('viewAll')} <ArrowRight size={17} /></Link>}
      </div>
      {isLoading || error || !posts.length ? (
        <p role="status">{t(isLoading ? 'loading' : error ? 'portfolio.loadError' : 'blog.empty')}</p>
      ) : posts.map(post => (
        <Link className="note-row" key={post.id} to={'/blog/' + post.slug}>
          <div><h3>{post.title}</h3><p>{post.excerpt}</p></div><ArrowRight size={19} />
        </Link>
      ))}
    </section>
  );
}

export function BlogPage() {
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
      <PublishedNotes />
    </div>
  );
}
