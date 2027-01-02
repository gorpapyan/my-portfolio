import { useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, FlaskConical, Plus } from 'lucide-react';
import { Hero } from '../components/home/Hero';
import { CheckoutReplay } from '../components/CheckoutReplay';
import { ProfileContact, ProfilePortrait } from '../components/Profile';
import { ResumeButton } from '../components/ResumeButton';
import { useLanguage } from '../context/LanguageContext';
import type { PublicFeatureFlags } from '../lib/services/usePublicFeatureFlags';
import { PublishedNotes } from './BlogPage';
import { Projects } from './WorkPage';
import '../styles/home-page.css';

function FeaturedCheckout({ showCase }: { showCase: boolean }) {
  const { t } = useLanguage();
  const [duplicate, setDuplicate] = useState(true);
  return (
    <section className="featured-checkout" aria-labelledby="featured-heading">
      <div>
        <div className="kicker"><FlaskConical size={16} aria-hidden />{t('portfolio.simulate')}</div>
        <h2 id="featured-heading">{t('portfolio.labTeaser')}</h2>
      </div>
      <CheckoutReplay duplicate={duplicate} onChange={setDuplicate} />
      <div>
        <p>{t('portfolio.featureText')}</p>
        <div className="actions">
          {showCase && (
            <Link className="text-link study" to="/work/checkout">
              {t('portfolio.read')}<ArrowRight size={17} aria-hidden />
            </Link>
          )}
          <Link className="text-link" to="/lab">{t('portfolio.openLab')}<ArrowUpRight size={17} aria-hidden /></Link>
        </div>
      </div>
    </section>
  );
}

function CaseHighlights() {
  const { t } = useLanguage();
  return (
    <section className="band">
      <div className="section-title">
        <h2>{t('portfolio.otherStudies')}</h2>
        <Link className="text-link" to="/work">{t('portfolio.all')} <ArrowRight size={17} aria-hidden /></Link>
      </div>
      <div className="case-highlights">
        <Link to="/work/isolation">
          <div className="case-graphic worker-graphic" aria-hidden>
            <div><span>Worker A</span><span>Worker B</span></div>
            <svg width="80" height="80" viewBox="0 0 80 80" fill="none" stroke="currentColor">
              <path d="M0 16C40 16 24 40 56 40H78M0 64C40 64 24 40 56 40M71 33L78 40 71 47" />
            </svg>
            <span>{t('portfolio.sharedSlot')}</span>
          </div>
          <div className="kicker">{t('portfolio.demo')} · Playwright<ArrowUpRight size={18} aria-hidden /></div>
          <h3>{t('portfolio.isolation.title')}</h3>
          <p>{t('portfolio.isolation.decision')}</p>
        </Link>
        <Link to="/work/ai">
          <div className="case-graphic run-graphic">
            <div aria-hidden>{Array.from({ length: 48 }, (_, i) => <i key={i} />)}</div>
            <div><span>{t('portfolio.cleanRuns')}</span><span>{t('portfolio.defectRuns')}</span></div>
          </div>
          <div className="kicker">{t('portfolio.offlineDemo')} · TypeScript<ArrowUpRight size={18} aria-hidden /></div>
          <h3>{t('portfolio.ai.title')}</h3>
          <p>{t('portfolio.ai.ownership')}</p>
        </Link>
      </div>
    </section>
  );
}

function EngineeringNotes() {
  const { t } = useLanguage();
  return (
    <section className="band home-notes">
      <div className="section-title">
        <h2>{t('portfolio.notes')}</h2>
        <Link className="text-link" to="/blog">{t('viewAll')}<ArrowRight size={17} aria-hidden /></Link>
      </div>
      {[['isolation', 'Playwright'], ['checkout', 'API'], ['ai', 'AI']].map(([id, category]) => (
        <details key={id}>
          <summary>
            <span className="kicker">{category}</span>
            {t(`portfolio.note.${id}`)}<Plus size={20} aria-hidden />
          </summary>
          <p>{t(`portfolio.${id}.decision`)}</p>
          <p>{t(`portfolio.${id}.lesson`)}</p>
        </details>
      ))}
    </section>
  );
}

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
      <div className="wrap home-content">
        <FeaturedCheckout showCase={work && (cases || featured)} />
        {work && cases && <CaseHighlights />}
        {featured && liveContentReady && <Projects featured />}
        <section className="band home-profile">
          <ProfilePortrait compact />
          <div>
            <div className="kicker">{t('nav.about')}</div>
            <h2>{t('portfolio.profileTitle')}</h2>
          </div>
          <div>
            <p>{t('portfolio.job')}</p>
            <div className="actions">
              <Link className="text-link" to="/about">{t('portfolio.aboutMe')} <ArrowRight size={17} aria-hidden /></Link>
              <ResumeButton />
              <small>{t('portfolio.englishPdf')}</small>
            </div>
          </div>
        </section>
        {enabled('blog_section') && (latest || cases) && (
          <>
            <EngineeringNotes />
            {liveContentReady && <PublishedNotes home latest={latest} cases={cases} />}
          </>
        )}
      </div>
      <ProfileContact />
    </>
  );
}
