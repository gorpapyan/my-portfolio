import { Link, useOutletContext } from 'react-router-dom';
import { ArrowRight, FlaskConical, MapPin } from 'lucide-react';
import { useLanguage } from '../../../context/LanguageContext';
import type { PublicFeatureFlags } from '../../../lib/services/usePublicFeatureFlags';

export function HeroContent() {
  const { t } = useLanguage();
  const { isFeatureEnabled } = useOutletContext<PublicFeatureFlags>();
  const work = isFeatureEnabled('work_section');
  const checkout = work && isFeatureEnabled('case_studies_section');
  return (
    <div className="intro">
      <div className="kicker"><MapPin size={16} />{t('portfolio.place')}</div>
      <h1>{t('portfolio.name')}<span aria-hidden>.</span></h1>
      <p className="role">{t('portfolio.role')}</p>
      <p className="lede">{t('portfolio.intro')}</p>
      <div className="actions">
        <Link className="action primary" to={checkout ? '/work/checkout' : work ? '/work' : '/lab'}>
          {t(checkout ? 'portfolio.checkoutCta' : work ? 'portfolio.seeWork' : 'portfolio.openLab')} <ArrowRight size={18} aria-hidden />
        </Link>
        {work && <Link className="action" to="/lab"><FlaskConical size={18} aria-hidden />{t('portfolio.openLab')}</Link>}
      </div>
    </div>
  );
}
