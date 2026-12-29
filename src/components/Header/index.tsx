import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X, ChevronDown, Languages, Pencil } from 'lucide-react';
import { useLanguage, type Language } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import type { PublicFeatureFlags } from '../../lib/services/usePublicFeatureFlags';
import { ResumeButton } from '../ResumeButton';
import { preloadPublicRoute } from '../../routes/publicPreloads';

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
        toggle.current?.focus();
      }
    }} onBlur={event => {
      if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
    }}>
      <div className="wrap mast-inner">
        <Link to="/" className="brand" aria-label={t('portfolio.name')}>
          <svg viewBox="0 0 44 32" width="41" height="32" fill="none" aria-hidden="true">
            <path d="M2 27 16 6l6 9 6-9 14 21H30l-8-12-8 12Z" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" />
          </svg>
          <span>{t('portfolio.name')}</span>
        </Link>
        <div className="mast-tools">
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
          <ResumeButton />
          <button className="menu-toggle" type="button" ref={toggle} onClick={() => setOpen(!open)}
            aria-controls="site-nav" aria-expanded={open} aria-label={t('portfolio.menu')}>
            {open ? <X /> : <Menu />}
          </button>
        </div>
        <nav id="site-nav" className={open ? 'is-open' : ''}>
          {links.map(([to, key, enabled]) => enabled && (
            <NavLink key={to} to={to} onClick={() => setOpen(false)}
              onPointerEnter={() => preloadPublicRoute(to)} onFocus={() => preloadPublicRoute(to)}>{t(key)}</NavLink>
          ))}
          {isAdmin && <button type="button" aria-pressed={isTranslationEditMode} aria-label={t('portfolio.edit')}
            onClick={() => setIsTranslationEditMode(!isTranslationEditMode)}><Pencil size={18} /></button>}
        </nav>
      </div>
    </header>
  );
}
