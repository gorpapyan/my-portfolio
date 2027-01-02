import { createContext, useContext, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowUpRight, Download, FileText, RotateCw } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { cvEditions, type Edition } from '../content/cvEditions';
import { compactAvailable, downloadCV, InvalidCV } from '../lib/utils/downloadCV';
import { Button } from './shared/Button';
import { Feedback } from './shared/Feedback';
import '../styles/cv-download.css';

const OpenCV = createContext<((trigger: HTMLButtonElement) => void) | null>(null);
type Phase = 'waiting' | 'ready' | 'offline' | 'timeout' | 'invalid' | 'compactError';
type State = { phase: Phase; edition: Edition };

export function ResumeButton() {
  const { t } = useLanguage();
  const open = useContext(OpenCV);
  const label = t('hero.downloadCV');
  const description = t('portfolio.englishPdf');
  return (
    <div className="resume">
      <Button variant="secondary" className="action" aria-haspopup="dialog" aria-controls="cv-dialog"
        aria-label={label} aria-description={description} title={label + ' · ' + t('portfolio.cvFormat')}
        onClick={event => open?.(event.currentTarget)}>
        <Download size={16} aria-hidden />
        <span>{label}</span>
        <b aria-hidden>CV</b>
        <small aria-hidden>EN</small>
      </Button>
    </div>
  );
}

// A single modal keeps all entry points mutually exclusive, including the open menu.
export function CVProvider({ children }: { children: ReactNode }) {
  const { t } = useLanguage();
  const location = useLocation();
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);
  const pending = useRef<AbortController | null>(null);
  const [state, setState] = useState<State | null>(null);

  function dismiss() {
    pending.current?.abort();
    pending.current = null;
    dialog.current?.close();
    setState(null);
    const target = trigger.current;
    if (target?.isConnected) target.focus({ preventScroll: true });
    else document.getElementById('site-home')?.focus({ preventScroll: true });
    trigger.current = null;
  }

  useLayoutEffect(() => {
    // History navigation or unmount must never deliver a late file.
    const modal = dialog.current;
    setState(null);
    return () => {
      pending.current?.abort();
      pending.current = null;
      modal?.close();
    };
  }, [location]);

  async function prepare(edition: Edition) {
    if (pending.current) return;
    const request = new AbortController();
    pending.current = request;
    setState({ phase: 'waiting', edition });
    const timer = window.setTimeout(() => {
      if (pending.current !== request) return;
      request.abort();
      pending.current = null;
      setState({ phase: edition === 'hosted' ? 'timeout' : 'compactError', edition });
    }, 8000);
    request.signal.addEventListener('abort', () => window.clearTimeout(timer), { once: true });
    try {
      await downloadCV(edition, request.signal);
      if (!request.signal.aborted) setState({ phase: 'ready', edition });
    } catch (error) {
      if (request.signal.aborted) return;
      const phase = edition === 'compact' ? 'compactError' : error instanceof InvalidCV ? 'invalid' : 'offline';
      setState({ phase, edition });
    } finally {
      window.clearTimeout(timer);
      if (pending.current === request) pending.current = null;
    }
  }

  function open(button: HTMLButtonElement) {
    if (dialog.current?.open || pending.current) return;
    trigger.current = button;
    button.focus({ preventScroll: true });
    void prepare('hosted');
  }

  const { phase, edition } = state ?? { phase: 'waiting', edition: 'hosted' };
  const busy = phase === 'waiting';
  const ready = phase === 'ready';
  const failed = !busy && !ready;
  const offer = failed && compactAvailable && edition === 'hosted';
  const title = t(ready ? 'portfolio.cvReady' : busy ? 'portfolio.cvWaiting' : 'portfolio.cvUnavailable');
  const message = t(`portfolio.cv.${phase}`);

  useLayoutEffect(() => {
    const modal = dialog.current;
    if (!modal || !state) return;
    if (!modal.open) modal.showModal();
    modal.scrollTop = 0;
    modal.querySelector<HTMLElement>('#cv-title')?.focus({ preventScroll: true });
  }, [state]);

  return (
    <OpenCV.Provider value={open}>
      {children}
      <dialog id="cv-dialog" ref={dialog} className="cv-dialog" aria-labelledby="cv-title"
        aria-describedby="cv-message" onCancel={event => { event.preventDefault(); dismiss(); }}>
        <div className="cv-meta"><FileText size={18} aria-hidden />
          {t(edition === 'compact' ? 'portfolio.cvCompactFormat' : 'portfolio.cvFormat')}
        </div>
        <h2 id="cv-title" tabIndex={-1}>{title}</h2>
        <div id="cv-message">
          <Feedback notice={state && { kind: busy ? 'loading' : failed ? 'error' : 'success', message }} />
        </div>
        {ready && <p className="cv-filename" lang="en">{cvEditions[edition].name}</p>}
        {failed && <p>{t(offer ? 'portfolio.cvChoice' : 'portfolio.cvRecovery')}</p>}
        <div className="cv-actions">
          {failed && (
            <Button onClick={() => void prepare('hosted')}>
              <RotateCw size={18} aria-hidden />{t('portfolio.cvRetry')}
            </Button>
          )}
          {offer && (
            <Button variant="secondary" onClick={() => void prepare('compact')}>
              <Download size={18} aria-hidden />{t('portfolio.cvCompact')}
            </Button>
          )}
          <div>
            <Button variant={ready ? 'primary' : 'secondary'} onClick={dismiss}>
              {ready ? t('close') : t('controls.cancel')}
            </Button>
            {failed && (
              <Link className="text-link" to="/contact" onClick={dismiss}>
                {t('nav.contact')}<ArrowUpRight size={16} aria-hidden />
              </Link>
            )}
          </div>
        </div>
      </dialog>
    </OpenCV.Provider>
  );
}
