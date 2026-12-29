import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Equal, X, ChevronDown, Languages, Pencil } from 'lucide-react';
import { useLanguage, type Language } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import type { PublicFeatureFlags } from '../../lib/services/usePublicFeatureFlags';
import { ResumeButton } from '../ResumeButton';
import { preloadPublicRoute } from '../../routes/publicPreloads';
import './masthead.css';

export function Header({ flags }: { flags: PublicFeatureFlags }) {
  const { language, setLanguage, t } = useLanguage();
  const { isAdmin, isTranslationEditMode, setIsTranslationEditMode } = useAuth();
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const location = useLocation();
  useEffect(() => setOpen(false), [location]);
  const links = [
    ['/work', 'portfolio.work', flags.isFeatureEnabled('work_section')],
    ['/lab', 'portfolio.lab', true],
    ['/blog', 'portfolio.notesNav', flags.isFeatureEnabled('blog_section')],
    ['/about', 'nav.about', true],
    ['/contact', 'nav.contact', true],
    ['/admin/dashboard', 'nav.admin', isAdmin],
  ] as const;

  return (
    <header className="mast" onKeyDown={event => {
      if (open && event.key === 'Escape') {
        setOpen(false);
        toggle.current?.focus({ preventScroll: true });
      }
    }} onBlur={event => {
      if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
    }}>
      <div className="mast-inner">
        <Link to="/" className="brand" aria-label={t('portfolio.name')}>
          <span className="mast-mark">
            <svg viewBox="0 0 44 32" width="30" height="22" fill="none" aria-hidden="true">
              <path d="M2 27 16 6l6 9 6-9 14 21H30l-8-12-8 12Z" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" />
            </svg>
          </span>
          <span>{t('portfolio.name')}</span>
        </Link>
        <div className="mast-tools">
          <Link to="/contact" className="mast-cta" onClick={() => setOpen(false)}
            onPointerEnter={() => preloadPublicRoute('/contact')} onFocus={() => preloadPublicRoute('/contact')}>
            {t('nav.contact')}
          </Link>
          <button className="menu-toggle" type="button" ref={toggle} onClick={() => setOpen(!open)}
            aria-controls="site-nav" aria-expanded={open} aria-label={t('portfolio.menu')}>
            {open ? <X aria-hidden /> : <Equal aria-hidden />}
          </button>
        </div>
        <nav id="site-nav" className="mast-nav" hidden={!open} aria-label={t('portfolio.menu')}>
          {links.map(([to, key, enabled]) => enabled && (
            <NavLink key={to} to={to} onClick={() => setOpen(false)}
              onPointerEnter={() => preloadPublicRoute(to)} onFocus={() => preloadPublicRoute(to)}>{t(key)}</NavLink>
          ))}
          <div className="mast-utilities">
            <ResumeButton />
            {flags.isFeatureEnabled('language_selector') && (
              <label className="locale">
                <Languages aria-hidden size={17} />
                <select value={language} aria-label={t('language')} onChange={e => setLanguage(e.target.value as Language)}>
                  <option value="en">EN</option>
                  <option value="am">ՀՅ</option>
                  <option value="ru">RU</option>
                </select>
                <ChevronDown aria-hidden size={14} />
              </label>
            )}
            {isAdmin && <button type="button" className="menu-toggle" aria-pressed={isTranslationEditMode} aria-label={t('portfolio.edit')}
              onClick={() => setIsTranslationEditMode(!isTranslationEditMode)}><Pencil aria-hidden size={18} /></button>}
          </div>
        </nav>
      </div>
    </header>
  );
}
