import { Link, useOutletContext } from 'react-router-dom';
import { ArrowRight, FlaskConical } from 'lucide-react';
import { Hero } from '../components/home/Hero';
import { Studies } from '../components/Studies';
import { useLanguage } from '../context/LanguageContext';
import type { PublicFeatureFlags } from '../lib/services/usePublicFeatureFlags';
import { PublishedNotes, NotesPreview } from './BlogPage';
import { Projects } from './WorkPage';

export function HomePage() {
  const { t } = useLanguage();
  const { isFeatureEnabled: enabled, isLoading, error } = useOutletContext<PublicFeatureFlags>();
  const liveContentReady = !isLoading && !error;
  const work = enabled('work_section');
  const featured = work && enabled('featured_projects_section');
  const cases = enabled('case_studies_section');
  const latest = enabled('latest_articles_section');
  return (
    <>
      <Hero />
      <div className="wrap">
        {work && (cases || featured) && (
          <section className="band">
            <div className="section-title">
              <h2>{t('portfolio.selected')}</h2>
              <Link className="text-link" to="/work">{t('portfolio.all')} <ArrowRight size={17} /></Link>
            </div>
            <Studies limit={cases ? 2 : 1} />
            {featured && liveContentReady && <Projects featured />}
          </section>
        )}
        <section className="lab-promo">
          <div>
            <div className="kicker"><FlaskConical size={18} />{t('portfolio.lab')}</div>
            <h2>{t('portfolio.labTeaser')}</h2>
            <p>{t('portfolio.labIntro')}</p>
          </div>
          <Link className="action" to="/lab">{t('portfolio.openLab')}<ArrowRight size={17} /></Link>
        </section>
        {enabled('blog_section') && (latest || cases) && (
          liveContentReady ? <PublishedNotes home latest={latest} cases={cases} /> : <NotesPreview />
        )}
      </div>
    </>
  );
}
