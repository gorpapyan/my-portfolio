import { useEffect } from 'react';
import { AlertTriangle, ArrowLeft, BookOpen, FlaskConical, Layers, Loader2, RotateCw, type LucideIcon } from 'lucide-react';
import { Link, useOutletContext, type LinkProps } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { Button } from '../components/shared/Button';
import type { PublicFeatureFlags } from '../lib/services/usePublicFeatureFlags';
import '../styles/recovery.css';

type Kind = 'unknown' | 'case' | 'article' | 'workDisabled' | 'notesDisabled' | 'articleError' | 'notesCheckError';
type Exit = Pick<LinkProps, 'to' | 'state'> & { label: string; icon: LucideIcon };

const home: Exit = { to: '/', label: 'pages.notFound.goHome', icon: ArrowLeft };
const work: Exit = { to: '/work', label: 'portfolio.recovery.allCases', icon: Layers };
const notes: Exit = { to: '/blog', label: 'portfolio.recovery.browseNotes', icon: BookOpen };
const lab: Exit = { to: '/lab', label: 'portfolio.openLab', icon: FlaskConical };

function RecoveryLink({ exit, primary = false }: { exit: Exit; primary?: boolean }) {
  const { t } = useLanguage();
  const Icon = exit.icon;
  return <Link className={primary ? 'action primary' : 'text-link'} to={exit.to} state={exit.state}>
    <Icon size={17} aria-hidden />{t(exit.label)}
  </Link>;
}

function useRecoveryTitle(title: string) {
  const { t } = useLanguage();
  const fullTitle = title + ' | ' + t('portfolio.name');
  useEffect(() => { document.title = fullTitle; }, [fullTitle]);
}

export function RecoveryPage({ kind, flags, back, onRetry }: {
  kind: Kind; flags?: PublicFeatureFlags; back?: Pick<LinkProps, 'to' | 'state'>; onRetry?: () => void;
}) {
  const context = useOutletContext<PublicFeatureFlags | null>();
  const { t } = useLanguage();
  const availability = flags ?? context;
  const canWork = !!availability && !availability.isLoading && availability.isFeatureEnabled('work_section');
  const canRead = !!availability && !availability.isLoading && availability.isFeatureEnabled('blog_section');
  const Icon = kind === 'article' || kind === 'notesDisabled' ? BookOpen
    : kind === 'case' || kind === 'workDisabled' ? Layers : AlertTriangle;
  const title = t(kind === 'unknown' ? 'pages.notFound.title' : 'portfolio.recovery.' + kind);
  useRecoveryTitle(title);

  const workExit = canWork ? work : lab;
  const notesExit = canRead ? { ...notes, ...back } : workExit;
  const primary = kind === 'case' ? { ...workExit, ...(canWork ? back : undefined) }
    : kind === 'article' ? notesExit
    : kind === 'workDisabled' ? lab : kind === 'notesDisabled' ? workExit : home;
  const detail = kind === 'notesDisabled' && !canWork ? 'notesDisabledLab' : kind + 'Detail';
  const secondary = onRetry ? notesExit
    : kind === 'unknown' ? (canWork ? work : canRead ? notes : lab) : home;

  return <section className="wrap page recovery-page" aria-labelledby="recovery-title" data-recovery={kind}>
    <div className="recovery-art" aria-hidden="true">
      {kind === 'unknown' ? <>
        <span>404</span>
        <img src={import.meta.env.BASE_URL + 'models/khustup.webp'} alt="" width={1400} height={1000} decoding="async" />
      </> : <div className="recovery-emblem"><Icon size={52} /></div>}
    </div>
    <h1 id="recovery-title">{title}</h1>
    <p className="lede">{t('portfolio.recovery.' + detail)}</p>
    <div className="recovery-actions">
      {onRetry ? <Button onClick={() => {
        document.getElementById('main-content')?.focus({ preventScroll: true });
        onRetry();
      }}><RotateCw aria-hidden />{t('controls.retry')}</Button> : <RecoveryLink primary exit={primary} />}
      <RecoveryLink exit={secondary} />
    </div>
    {kind === 'unknown' && secondary.to !== lab.to && <div className="recovery-extra"><RecoveryLink exit={lab} /></div>}
    {onRetry && secondary.to !== home.to && <div className="recovery-extra"><RecoveryLink exit={home} /></div>}
  </section>;
}

export function RecoveryLoading({ section }: { section: 'work' | 'notes' | 'article' }) {
  const { t } = useLanguage();
  const title = t(section === 'work' ? 'portfolio.workTitle' : 'portfolio.notes');
  useRecoveryTitle(title);
  return <section className="wrap page recovery-page recovery-loading" aria-labelledby="recovery-title">
    <h1 id="recovery-title">{title}</h1>
    <p role="status"><Loader2 className="control-spinner" size={18} aria-hidden />
      {t(section === 'article' ? 'portfolio.reading.loading' : 'portfolio.recovery.checking')}</p>
    <div className="recovery-placeholder" aria-hidden="true"><span /><span /><span /></div>
    <RecoveryLink exit={home} />
  </section>;
}

export function NotFoundPage() {
  return <RecoveryPage kind="unknown" />;
}
