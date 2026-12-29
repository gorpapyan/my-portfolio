import { Suspense, useEffect, useRef } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Header } from './Header';
import { Footer } from './Footer';
import { SkipLink } from './SkipLink';
import { useLanguage } from '../context/LanguageContext';
import { usePublicFeatureFlags } from '../lib/services/usePublicFeatureFlags';
import { studies } from '../content/studies';
import '../styles/public-route-loading.css';

export function Layout() {
  const flags = usePublicFeatureFlags();
  const { language, t } = useLanguage();
  const { pathname } = useLocation();
  const mainRef = useRef<HTMLElement>(null);
  const previousPath = useRef(pathname);
  useEffect(() => {
    if (previousPath.current === pathname) return;
    previousPath.current = pathname;
    mainRef.current?.focus({ preventScroll: true });
  }, [pathname]);
  const [, section, slug] = pathname.split('/');
  const study = section === 'work' && flags.isFeatureEnabled('work_section') && studies.find(entry => entry.id === slug);
  const title = study ? `portfolio.${study.id}.title` : ({
    work: 'portfolio.work', lab: 'portfolio.lab', blog: 'portfolio.notes',
    about: 'nav.about', contact: 'nav.contact',
  } as Record<string, string>)[section] ?? 'portfolio.role';

  const description = t(study ? `portfolio.${study.id}.risk` : 'portfolio.intro');
  const pageTitle = [t('portfolio.name'), t(title)].join(' | ');
  useEffect(() => {
    document.documentElement.lang = language === 'am' ? 'hy' : language;
    document.title = pageTitle;
    document.querySelector('meta[property="og:title"]')?.setAttribute('content', pageTitle);
    document.querySelector('meta[name="description"]')?.setAttribute('content', description);
  }, [language, description, pageTitle]);

  const gate = section === 'work' ? 'work_section' : section === 'blog' ? 'blog_section' : null;
  const hidden = gate && !flags.isFeatureEnabled(gate);

  return (
    <div className="portfolio">
      <SkipLink />
      <Header flags={flags} />
      <main id="main-content" ref={mainRef} tabIndex={-1}>
        {hidden ? (
          <div className="wrap page" role="status">{flags.isLoading ? t('loading') : t('portfolio.unavailable')}</div>
        ) : (
          <Suspense fallback={
            <div className="wrap page public-route-loading">
              <p role="status">{t('loading')}</p>
              <div className="public-route-placeholder" aria-hidden="true"><span /><span /><span /></div>
            </div>
          }>
            <Outlet context={flags} />
          </Suspense>
        )}
      </main>
      <Footer />
    </div>
  );
}
