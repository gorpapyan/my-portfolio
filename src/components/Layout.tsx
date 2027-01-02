import { Suspense, useEffect, useRef, useState } from 'react';
import { matchPath, Outlet, useLocation } from 'react-router-dom';
import { CVProvider } from './ResumeButton';
import { Header } from './Header';
import { Footer } from './Footer';
import { SkipLink } from './SkipLink';
import { useLanguage } from '../context/LanguageContext';
import { usePublicFeatureFlags } from '../lib/services/usePublicFeatureFlags';
import { initialExperiment } from '../content/checkoutReplay';
import { studies } from '../content/studies';
import { RecoveryLoading, RecoveryPage } from '../pages/NotFoundPage';
import '../styles/public-route-loading.css';

// Commit focus with the route content. WebKit can ignore focus while lazy styles are pending.
function RouteFocus() {
  const { pathname } = useLocation();
  const previous = useRef(pathname);

  useEffect(() => {
    if (previous.current === pathname) return;
    previous.current = pathname;
    document.getElementById('main-content')?.focus({ preventScroll: true });
  }, [pathname]);

  return null;
}

function PublicMetadata({ title, description }: { title: string; description: string }) {
  const { language, t } = useLanguage();
  const pageTitle = [t('portfolio.name'), t(title)].join(' | ');
  const pageDescription = t(description);
  useEffect(() => {
    document.documentElement.lang = language === 'am' ? 'hy' : language;
    document.title = pageTitle;
    document.querySelector('meta[property="og:title"]')?.setAttribute('content', pageTitle);
    document.querySelector('meta[name="description"]')?.setAttribute('content', pageDescription);
  }, [language, pageDescription, pageTitle]);
  return null;
}

export function Layout() {
  const flags = usePublicFeatureFlags();
  // Keep the visitor's replay across study, Lab and browser history navigation.
  const [experiment, setExperiment] = useState(initialExperiment);
  const { t } = useLanguage();
  const { pathname } = useLocation();
  const [, section] = pathname.toLowerCase().split('/');
  const workCase = matchPath('/work/:id', pathname);
  const article = matchPath('/blog/:slug', pathname);
  const work = workCase || matchPath('/work', pathname);
  const notes = article || matchPath('/blog', pathname);
  const gate = work ? 'work_section' : notes ? 'blog_section' : undefined;
  const hidden = gate && !flags.isFeatureEnabled(gate);
  const study = workCase && !hidden && studies.find(entry => entry.id === workCase.params.id);
  const title = study ? `portfolio.${study.id}.title` : ({
    work: 'portfolio.work', lab: 'portfolio.lab', blog: 'portfolio.notes',
    about: 'nav.about', contact: 'nav.contact',
  } as Record<string, string>)[section] ?? 'portfolio.role';
  const description = study ? `portfolio.${study.id}.risk` : 'portfolio.intro';

  let content = <Outlet context={{ ...flags, experiment, setExperiment }} />;
  if (gate && flags.isLoading) {
    content = <RecoveryLoading section={work ? 'work' : 'notes'} />;
  } else if (hidden) {
    content = <RecoveryPage kind={work ? 'workDisabled' : 'notesDisabled'} flags={flags} />;
  } else if (article && flags.error) {
    content = <RecoveryPage kind="notesCheckError" flags={flags} onRetry={flags.refreshFlags} />;
  }

  return (
    <div className="portfolio">
      <PublicMetadata title={title} description={description} />
      <CVProvider>
        <SkipLink />
        <Header flags={flags} />
        <main id="main-content" tabIndex={-1}>
          <Suspense fallback={
            <div className="wrap page public-route-loading">
              <p role="status">{t('loading')}</p>
              <div className="public-route-placeholder" aria-hidden="true"><span /><span /><span /></div>
            </div>
          }>
            <RouteFocus />
            {content}
          </Suspense>
        </main>
        <Footer flags={flags} />
      </CVProvider>
    </div>
  );
}
