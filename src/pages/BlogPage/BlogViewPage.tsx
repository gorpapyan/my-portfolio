import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useOutletContext, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ArrowUp } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { RecoveryLoading, RecoveryPage } from '../NotFoundPage';
import { CheckoutReplay } from '../../components/CheckoutReplay';
import { MarkdownRenderer } from '../../components/markdown/MarkdownRenderer';
import { Toc } from '../../components/markdown/Toc';
import { ShareButton } from '../../components/ShareButton';
import { usePublicBlogPosts, type LocalizedBlogPost } from '../../lib/services/usePublicBlogPosts';
import type { PublicFeatureFlags } from '../../lib/services/usePublicFeatureFlags';
import { NoteLink, NoteMetadata } from './NoteLink';
import { contentLang, relatedArticles, relatedStudy, type NotesOrigin } from './reading';
import '../../styles/reading.css';

function NotesBack({ origin }: { origin?: NotesOrigin }) {
  const { t } = useLanguage();
  return <Link className="text-link" to={{ pathname: '/blog', search: origin?.search }}
    state={origin ? { notesReturn: origin } : undefined}>
    <ArrowLeft size={16} aria-hidden />{t('portfolio.reading.back')}
  </Link>;
}

function Article({ post, posts, origin }: {
  post: LocalizedBlogPost; posts: LocalizedBlogPost[]; origin?: NotesOrigin;
}) {
  const { language, t } = useLanguage();
  const { isFeatureEnabled } = useOutletContext<PublicFeatureFlags>();
  const body = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const [duplicate, setDuplicate] = useState(true);
  const study = relatedStudy(post.slug);
  const related = relatedArticles(post, posts);
  const author = t('author.name');
  useEffect(() => {
    document.title = [post.title, author].join(' | ');
  }, [post.title, author]);

  return <div className="wrap page article-page">
    <NotesBack origin={origin} />
    <header className="reading-header article-header">
      <NoteMetadata post={post} />
      <h1 ref={heading} tabIndex={-1} lang={contentLang(post.language)}>{post.title}</h1>
      <p className="lede" lang={contentLang(post.language)}>{post.excerpt}</p>
      {language !== post.language && <p className="article-language">{t('portfolio.englishArticle')}</p>}
      <div className="reading-actions">
        <p>{author}</p>
        <ShareButton title={post.title} url={window.location.origin + window.location.pathname} />
      </div>
    </header>
    <div className="article-layout">
      <Toc body={body} />
      <div className="article-reading">
        {post.image && <img className="article-image" src={post.image} alt="" decoding="async" />}
        <article className="article-body" lang={contentLang(post.language)}>
          <div ref={body}>
          {post.content ? <MarkdownRenderer content={post.content} />
            : <p lang={contentLang(language)}>{t('blog.noContent')}</p>}
          </div>
        </article>
        {study === 'checkout' && <section className="reading-section article-example">
          <h2>{t('portfolio.reading.example')}</h2>
          <p>{t('portfolio.lab.simulated')}</p>
          <CheckoutReplay duplicate={duplicate} onChange={setDuplicate} />
        </section>}
        <div className="reading-actions article-evidence">
          {study && isFeatureEnabled('work_section') && <Link className="text-link" to={'/work/' + study}>
            {t('portfolio.reading.case')} <ArrowRight size={16} aria-hidden />
          </Link>}
          {(study === 'checkout' || study === 'isolation') && <Link className="text-link" to="/lab">
            {t('portfolio.lab')} <ArrowRight size={16} aria-hidden />
          </Link>}
        </div>
        {!!related.length && <section className="reading-section article-related" aria-labelledby="continue-reading">
          <h2 id="continue-reading">{t('portfolio.reading.related')}</h2>
          {related.map(item => <NoteLink key={item.slug} post={item} state={origin ? { notesOrigin: origin } : undefined} />)}
        </section>}
        <div className="reading-actions article-end">
          <NotesBack origin={origin} />
          <button className="btn btn-quiet" type="button" onClick={() => {
            heading.current?.focus({ preventScroll: true });
            window.scrollTo(0, 0);
          }}>{t('nav.backToTop')} <ArrowUp size={16} aria-hidden /></button>
        </div>
      </div>
    </div>
  </div>;
}

export function BlogViewPage() {
  const { slug } = useParams();
  const { state } = useLocation();
  const origin = (state as { notesOrigin?: NotesOrigin } | null)?.notesOrigin;
  const { language } = useLanguage();
  const { blogPosts, isLoading, error, refreshBlogPosts } = usePublicBlogPosts(language);
  const post = blogPosts.find(item => item.slug === slug);
  if (post && !isLoading && !error) return <Article key={post.slug + ':' + post.language} post={post} posts={blogPosts} origin={origin} />;
  if (isLoading) return <RecoveryLoading section="article" />;
  const back = { to: { pathname: '/blog', search: origin?.search }, state: origin ? { notesReturn: origin } : undefined };
  return error ? <RecoveryPage kind="articleError" back={back} onRetry={() => void refreshBlogPosts()} />
    : <RecoveryPage kind="article" back={back} />;
}
