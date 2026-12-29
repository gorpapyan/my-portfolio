import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, Github } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { studies, snapshot } from '../content/studies';
import { checkoutProofCopy } from '../translations/checkoutProof';
import { NotFoundPage } from './NotFoundPage';
import './checkout-proof.css';

export function StudyPage() {
  const { id } = useParams();
  const study = studies.find(item => item.id === id);
  const { t, language } = useLanguage();
  if (!study) return <NotFoundPage />;
  return (
    <article className="wrap page reading">
      <Link className="text-link" to="/work"><ArrowLeft size={17} />{t('portfolio.all')}</Link>
      <h1>{t(`portfolio.${id}.title`)}</h1>
      <div className="stack-label">{t('portfolio.' + study.scope)} · {study.stack}</div>
      {id === 'checkout' && <>
        <p className="lede">{t('portfolio.checkout.outcome')}</p>
        <div className="actions">
          <Link className="action primary" to="/lab">{t('portfolio.tryReplay')}</Link>
          <a className="action" href={study.evidence}>{t('portfolio.report')}<ArrowUpRight size={17} aria-hidden /></a>
        </div>
        <figure className="checkout-proof">
          <img
            src={import.meta.env.BASE_URL + 'images/checkout-replay-duplicate.webp'}
            alt={checkoutProofCopy[language].alt}
            width={527}
            height={294}
            decoding="async"
          />
          <figcaption>{checkoutProofCopy[language].caption}</figcaption>
        </figure>
      </>}
      {['risk', 'decision', 'evidence', 'lesson'].map(part => (
        <section key={part}>
          <h2>{t('portfolio.' + part)}</h2>
          <p>{t(`portfolio.${id}.${part}`)}</p>
        </section>
      ))}
      <pre><code>{study.command}</code></pre>
      <div className="actions">
        <a className="action primary" href={study.source}><Github size={17} />{t('portfolio.source')}</a>
        {id !== 'checkout' && <a className="action" href={study.evidence}>{t('portfolio.report')}<ArrowUpRight size={17} /></a>}
        {id !== 'isolation' && <a className="text-link" href={snapshot}>60cce8e <ArrowUpRight size={16} /></a>}
      </div>
    </article>
  );
}
