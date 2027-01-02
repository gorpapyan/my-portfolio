import { ArrowUpRight, Github, Linkedin } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import type { PublicFeatureFlags } from '../lib/services/usePublicFeatureFlags';
import { preloadPublicRoute } from '../routes/publicPreloads';

export function Brand({ id }: { id?: string }) {
  const { t } = useLanguage();
  return (
    <NavLink id={id} className="site-brand" to="/" end
      aria-label={`${t('portfolio.name')} · ${t('nav.home')}`}>
      <svg viewBox="0 0 44 32" width="36" height="26" fill="none" aria-hidden>
        <path d="M2 27 16 6l6 9 6-9 14 21H30l-8-12-8 12Z" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" />
      </svg>
      <span>{t('portfolio.name')}</span>
    </NavLink>
  );
}

interface LinkProps {
  to: string;
  label: string;
  contact?: boolean;
}

export function SiteLink({ to, label, contact }: LinkProps) {
  const { t } = useLanguage();
  return (
    <NavLink to={to} end={to === '/'} className={contact ? 'mast-cta' : 'site-link'}
      onPointerEnter={() => preloadPublicRoute(to)} onFocus={() => preloadPublicRoute(to)}>
      {t(label)}{contact && <ArrowUpRight size={18} aria-hidden />}
    </NavLink>
  );
}

export function PublicLinks({ flags, placement }: {
  flags: PublicFeatureFlags;
  placement: 'desktop' | 'drawer' | 'footer';
}) {
  return (
    <>
      {placement === 'drawer' && <SiteLink to="/" label="nav.home" />}
      {flags.isFeatureEnabled('work_section') && <SiteLink to="/work" label="portfolio.work" />}
      <SiteLink to="/lab" label="portfolio.lab" />
      {flags.isFeatureEnabled('blog_section') && <SiteLink to="/blog" label="portfolio.notesNav" />}
      <SiteLink to="/about" label="nav.about" />
      {placement !== 'desktop' && <SiteLink to="/contact" label="nav.contact" />}
    </>
  );
}

export function SocialLinks() {
  return (
    <div className="site-social">
      <a href="https://github.com/gorpapyan"><Github size={18} aria-hidden />GitHub<ArrowUpRight size={16} aria-hidden /></a>
      <a href="https://www.linkedin.com/in/gorpapyan/"><Linkedin size={18} aria-hidden />LinkedIn<ArrowUpRight size={16} aria-hidden /></a>
    </div>
  );
}
