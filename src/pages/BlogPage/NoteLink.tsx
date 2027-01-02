import { ArrowRight } from 'lucide-react';
import { Link, type LinkProps } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';
import type { LocalizedBlogPost } from '../../lib/services/usePublicBlogPosts';
import { contentLang, publicationDate } from './reading';

export function NoteMetadata({ post }: { post: LocalizedBlogPost }) {
  const { language } = useLanguage();
  const date = publicationDate(post.created_at, language);
  return <div className="note-meta">
    {date && <time dateTime={post.created_at}>{date}</time>}
    {post.read_time && <span lang={contentLang(post.language)}>{post.read_time}</span>}
    {post.language !== language && <span lang="en">English</span>}
  </div>;
}

export function NoteLink({ post, featured = false, state, id, onClick }:
  { post: LocalizedBlogPost; featured?: boolean } & Pick<LinkProps, 'state' | 'id' | 'onClick'>) {
  const { t } = useLanguage();
  return <Link id={id} className={featured ? 'featured-note' : 'note-row'} to={'/blog/' + post.slug}
    state={state} onClick={onClick}>
    <div>
      {featured && <span className="kicker">{t('portfolio.reading.featured')}</span>}
      <NoteMetadata post={post} />
      <div lang={contentLang(post.language)}>
        {featured ? <h2>{post.title}</h2> : <h3>{post.title}</h3>}
        <p>{post.excerpt}</p>
      </div>
    </div>
    <ArrowRight size={20} aria-hidden />
  </Link>;
}
