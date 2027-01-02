import { useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Menu, Pencil, X } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import type { PublicFeatureFlags } from '../../lib/services/usePublicFeatureFlags';
import { Brand, PublicLinks, SiteLink, SocialLinks } from '../PublicNavigation';
import { ResumeButton } from '../ResumeButton';
import { IconButton } from '../shared/Button';
import { LanguagePicker } from './LanguagePicker';
import './masthead.css';

function EditorLinks() {
  const { isAdmin, isTranslationEditMode, setIsTranslationEditMode } = useAuth();
  const { t } = useLanguage();
  if (!isAdmin) return null;
  return (
    <div className="editor-links">
      <SiteLink to="/admin/dashboard" label="nav.admin" />
      <IconButton aria-pressed={isTranslationEditMode} aria-label={t('portfolio.edit')}
        onClick={() => setIsTranslationEditMode(!isTranslationEditMode)}>
        <Pencil aria-hidden />
      </IconButton>
    </div>
  );
}

function CompactMenu({ flags }: { flags: PublicFeatureFlags }) {
  const { t } = useLanguage();
  const location = useLocation();
  const toggle = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  function dismiss() {
    dialog.current?.close();
    setOpen(false);
    toggle.current?.focus({ preventScroll: true });
  }

  // Close before Layout transfers focus to the new main content, including on history navigation.
  useLayoutEffect(() => {
    if (dialog.current?.open) dismiss();
  }, [location]);

  return (
    <>
      <IconButton ref={toggle} aria-controls="site-nav" aria-expanded={open} aria-haspopup="dialog"
        aria-label={t('portfolio.menu')} onClick={() => {
          dialog.current?.showModal();
          setOpen(true);
        }}>
        <Menu aria-hidden />
      </IconButton>
      <dialog id="site-nav" className="site-drawer" ref={dialog} aria-labelledby="drawer-title"
        onCancel={event => { event.preventDefault(); dismiss(); }}
        onClick={event => {
          if (event.target === event.currentTarget) dismiss();
        }}>
        <div className="drawer-inner">
          <div className="drawer-heading">
            <h2 id="drawer-title">{t('nav.primary')}</h2>
            <IconButton aria-label={t('nav.close')} onClick={dismiss}><X aria-hidden /></IconButton>
          </div>
          <nav aria-label={t('portfolio.menu')}>
            <PublicLinks flags={flags} placement="drawer" />
            <div className="drawer-actions">
              <ResumeButton />
              {flags.isFeatureEnabled('language_selector') && <LanguagePicker />}
            </div>
          </nav>
          <SocialLinks />
          <EditorLinks />
        </div>
      </dialog>
    </>
  );
}

// Subscribe to the same two boundaries as the Fresh Lime token tiers.
// React rechecks the snapshot during subscription, including first-paint resizes.
const narrow = window.matchMedia('(max-width: 620px)');
const compact = window.matchMedia('(max-width: 1100px)');

function getTier() {
  return narrow.matches ? 'mobile' : compact.matches ? 'tablet' : 'desktop';
}

function subscribe(onChange: () => void) {
  function resize() {
    const active = document.activeElement;
    if (active?.closest('.mast')) {
      const drawer = active.closest('dialog');
      if (drawer && !compact.matches) drawer.close();
      if (!drawer || !compact.matches) document.getElementById('site-home')?.focus({ preventScroll: true });
    }
    onChange();
  }
  narrow.addEventListener('change', resize);
  compact.addEventListener('change', resize);
  return () => {
    narrow.removeEventListener('change', resize);
    compact.removeEventListener('change', resize);
  };
}

export function Header({ flags }: { flags: PublicFeatureFlags }) {
  const { t } = useLanguage();
  const tier = useSyncExternalStore(subscribe, getTier);
  const desktop = tier === 'desktop';

  return (
    <header className="mast">
      <div className="wrap mast-inner">
        <Brand id="site-home" />
        {desktop && (
          <nav aria-label={t('nav.primary')}>
            <PublicLinks flags={flags} placement="desktop" />
          </nav>
        )}
        <div className="mast-tools">
          {desktop && <EditorLinks />}
          {tier !== 'mobile' && flags.isFeatureEnabled('language_selector') && <LanguagePicker />}
          {desktop && <ResumeButton />}
          <SiteLink to="/contact" contact label="nav.contact" />
          {!desktop && <CompactMenu flags={flags} />}
        </div>
      </div>
    </header>
  );
}
