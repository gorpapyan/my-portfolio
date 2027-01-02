import { ArrowUp } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import type { PublicFeatureFlags } from '../../lib/services/usePublicFeatureFlags';
import { Brand, PublicLinks, SocialLinks } from '../PublicNavigation';
import { ResumeButton } from '../ResumeButton';
import { Button } from '../shared/Button';

export function Footer({ flags }: { flags: PublicFeatureFlags }) {
  const { t } = useLanguage();
  return (
    <footer className="foot">
      <div className="wrap">
        <div className="foot-row">
          <Brand />
          <Button variant="quiet" compact onClick={() => {
            window.scrollTo({ top: 0, behavior: 'instant' });
            document.getElementById('site-home')?.focus({ preventScroll: true });
          }}>
            {t('nav.backToTop')}<ArrowUp aria-hidden />
          </Button>
        </div>
        <nav aria-label={t('nav.footer')}>
          <PublicLinks flags={flags} placement="footer" />
          <ResumeButton />
        </nav>
        <div className="foot-row">
          <small>© {new Date().getFullYear()} {t('portfolio.name')} · {t('portfolio.place')}</small>
          <SocialLinks />
        </div>
      </div>
    </footer>
  );
}
