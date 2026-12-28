import { useState } from 'react';
import { Download } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { downloadCV } from '../lib/utils/downloadCV';

export function ResumeButton() {
  const { t } = useLanguage();
  const [status, setStatus] = useState<'ready' | 'busy' | 'error'>('ready');
  return (
    <div className="resume">
      <button type="button" className="action" disabled={status === 'busy'}
        aria-label={t('hero.downloadCV')} onClick={async () => {
          setStatus('busy');
          try {
            await downloadCV();
            setStatus('ready');
          } catch {
            setStatus('error');
          }
        }}>
        <Download size={16} aria-hidden />
        <span>{status === 'busy' ? '…' : t('hero.downloadCV')}</span>
        <b aria-hidden>CV</b>
      </button>
      {status === 'error' && <p role="alert">{t('portfolio.resumeError')}</p>}
    </div>
  );
}
