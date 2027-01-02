import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { getAboutCopy } from '../pages/aboutCopy';
import { ResumeButton } from './ResumeButton';
import '../styles/profile.css';

const portrait = import.meta.env.BASE_URL + 'portrait.jpg';

export function ProfilePortrait({ url, compact = false }: { url?: string | null; compact?: boolean }) {
  const { t } = useLanguage();
  const [failed, setFailed] = useState<string[]>([]);
  const src = [url, portrait].find(candidate => candidate && !failed.includes(candidate));
  if (!src) return null;
  return (
    <div className="profile-portrait">
      {!compact && (
        <svg viewBox="-200 -200 400 400" fill="none" aria-hidden>
          {Array.from({ length: 26 }, (_, i) => (
            <path key={i} transform={`rotate(${i * 1.6}) scale(${1 - i * 0.019})`}
              d="M0-188C107-192 167-98 184-8S120 137 33 174-117 169-161 73-191-69-132-126-58-186 0-188Z" />
          ))}
        </svg>
      )}
      <img src={src} alt={t('portfolio.name')} width={864} height={1184}
        loading={compact ? 'lazy' : 'eager'} onError={() => setFailed(previous => [...previous, src])} />
    </div>
  );
}

export function ProfileContact() {
  const { t, language } = useLanguage();
  const copy = getAboutCopy(language);
  return (
    <section className="profile-contact" aria-labelledby="contact-heading">
      <div className="wrap">
        <div>
          <h2 id="contact-heading">{copy.ctaTitle}</h2>
          <p>{copy.ctaText}</p>
        </div>
        <div className="actions">
          <Link className="action primary" to="/contact">{copy.ctaLabel}<ArrowUpRight aria-hidden size={18} /></Link>
          <ResumeButton />
          <small>{t('portfolio.englishPdf')}</small>
        </div>
      </div>
    </section>
  );
}
