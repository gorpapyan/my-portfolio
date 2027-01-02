import { useEffect, useState, type RefObject } from 'react';
import { ChevronDown } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

interface Chapter {
  id: string;
  title: string;
  nested: boolean;
}

export function Toc({ body }: { body: RefObject<HTMLDivElement> }) {
  const { t } = useLanguage();
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [active, setActive] = useState('');
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    const article = body.current;
    if (!article) return;
    let headings: HTMLElement[] = [];

    function markCurrent() {
      const mast = document.querySelector('.mast')?.getBoundingClientRect().height ?? 0;
      const reached = headings.filter(heading => heading.getBoundingClientRect().top <= mast + 45);
      setActive(reached[reached.length - 1]?.id ?? '');
    }

    function collect() {
      headings = [...article!.querySelectorAll<HTMLElement>('h2[id], h3[id]')];
      setChapters(headings.map(heading => ({
        id: heading.id,
        title: heading.textContent?.trim() ?? '',
        nested: heading.tagName === 'H3',
      })));
      markCurrent();
    }

    const observer = new MutationObserver(collect);
    observer.observe(article, { childList: true, subtree: true });
    collect();
    window.addEventListener('scroll', markCurrent, { passive: true });
    window.addEventListener('resize', markCurrent);
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', markCurrent);
      window.removeEventListener('resize', markCurrent);
    };
  }, [body]);

  if (!chapters.length) return null;
  return <nav className="article-toc" aria-label={t('aria.tableOfContents')}>
    <p className="toc-label">{t('blog.toc.title')}</p>
    <button type="button" className="btn btn-quiet toc-toggle" aria-expanded={expanded}
      aria-controls="article-chapters" onClick={() => setExpanded(open => !open)}>
      {t('blog.toc.title')} <ChevronDown size={16} aria-hidden />
    </button>
    <ul id="article-chapters" data-expanded={expanded}>
      {chapters.map(chapter => <li key={chapter.id} data-nested={chapter.nested}>
        <a href={'#' + encodeURIComponent(chapter.id)} aria-current={active === chapter.id ? 'location' : undefined}
          onClick={event => {
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            const target = document.getElementById(chapter.id);
            if (!target || !body.current?.contains(target)) return;
            event.preventDefault();
            target.tabIndex = -1;
            setExpanded(false);
            requestAnimationFrame(() => {
              target.focus({ preventScroll: true });
              target.scrollIntoView({ block: 'start' });
            });
          }}>{chapter.title}</a>
      </li>)}
    </ul>
  </nav>;
}
