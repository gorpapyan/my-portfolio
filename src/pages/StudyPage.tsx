import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Copy, Github } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { studies, snapshot, type Study } from '../content/studies';
import { useExperiment } from '../hooks/useExperiment';
import { evaluateReplay } from '../content/checkoutReplay';
import { CaseLabel, StudyEvidence, StudyGraphic } from '../components/StudyEvidence';
import { checkoutProofCopy } from '../translations/checkoutProof';
import { RecoveryPage } from './NotFoundPage';
import '../styles/work.css';
import './checkout-proof.css';

function RunStudy({ study }: { study: Study }) {
  const { t } = useLanguage();
  const command = useRef<HTMLElement>(null);
  const [message, setMessage] = useState('');

  async function copy() {
    try {
      await navigator.clipboard.writeText(study.command);
      setMessage('portfolio.copied');
    } catch {
      if (!command.current) return;
      const range = document.createRange();
      range.selectNodeContents(command.current);
      const selection = window.getSelection();
      selection?.removeAllRanges();
      selection?.addRange(range);
      setMessage('portfolio.manualCopy');
    }
  }

  return (
    <section>
      <h2>{t('portfolio.caseRun')}</h2>
      <details>
        <summary>{t('portfolio.setup')}</summary>
        <p>{t(study.id === 'isolation' ? 'portfolio.setupDemo' : 'portfolio.setupLab')}</p>
      </details>
      <div className="case-command">
        <pre><code ref={command}>{study.command}</code></pre>
        <button type="button" className="text-link" onClick={copy}><Copy size={16} aria-hidden />{t('portfolio.copy')}</button>
      </div>
      <p role="status">{message && t(message)}</p>
      <div className="actions">
        <a className="text-link" href={study.source}><Github size={17} aria-hidden />{t('portfolio.source')}</a>
        {study.id !== 'isolation' && <a className="text-link" href={snapshot}>60cce8e <ArrowUpRight size={16} aria-hidden /></a>}
      </div>
    </section>
  );
}

function LabReturn() {
  const { state } = useLocation();
  const { t } = useLanguage();
  const { experiment } = useExperiment();
  const link = useRef<HTMLAnchorElement>(null);
  const result = experiment.phase === 'done' && evaluateReplay(experiment);
  const resume = state?.fromLab || experiment.phase !== 'ready';

  useEffect(() => {
    if (!state?.fromLab) return;
    const frame = requestAnimationFrame(() => link.current?.focus());
    return () => cancelAnimationFrame(frame);
  }, [state]);

  return <>
    <Link ref={link} className="text-link" to="/lab" state={{ workKey: state?.workKey, fromCheckout: true }}>
      {t(resume ? 'portfolio.lab.resume' : 'portfolio.tryReplay')}<ArrowRight size={16} aria-hidden />
    </Link>
    {resume && <p className="lab-return">
      {t('portfolio.lab.yourRun')} · {t(experiment.duplicate ? 'portfolio.duplicateWrite' : 'portfolio.lab.normal')}
      {experiment.api && ' · API'}{experiment.sql && ' · SQL'}
      {result && ' · ' + t('portfolio.lab.' + result.finding)}
    </p>}
  </>;
}

export function StudyPage() {
  const { id } = useParams();
  const { state } = useLocation();
  const { t, language } = useLanguage();
  const index = studies.findIndex(item => item.id === id);
  const study = studies[index];
  if (!study) return <RecoveryPage kind="case" back={{ to: '/work', state }} />;
  const next = studies[(index + 1) % studies.length];
  const back = <Link className="text-link" to="/work" state={state}><ArrowLeft size={17} aria-hidden />{t('portfolio.all')}</Link>;
  const text = (part: string) => t(`portfolio.${id}.${part}`);
  return (
    <article className={`wrap case-page case-${id}`}>
      <div className="case-nav">
        {back}
        <span>{t('portfolio.case')} · 0{index + 1} / 0{studies.length}</span>
      </div>
      <div className="case-hero">
        <div>
          <CaseLabel study={study} />
          <h1>{text('title')}<span aria-hidden>.</span></h1>
          <p className="lede">{text('outcome')}</p>
        </div>
        <StudyGraphic study={study} />
        <div className="actions">
          <button className="action primary" type="button" onClick={() => {
            const target = document.getElementById('case-evidence');
            target?.focus({ preventScroll: true });
            target?.scrollIntoView();
          }}>
            {t(id === 'events' ? 'portfolio.criteria' : 'portfolio.inspect')}<ArrowDown size={16} aria-hidden />
          </button>
          {id === 'checkout'
            ? <LabReturn />
            : <a className="text-link" href={study.source}>{t('portfolio.source')}<ArrowUpRight size={16} aria-hidden /></a>}
        </div>
        <dl>
          <div><dt>{t('portfolio.myContribution')}</dt><dd>{text('ownership')}</dd></div>
          <div><dt>{t('portfolio.caseMethod')}</dt><dd>{text('method')}</dd></div>
          <div><dt>{t('portfolio.tools')}</dt><dd>{study.stack}</dd></div>
        </dl>
      </div>
      <div className="case-story">
        {['risk', 'decision', 'evidence', 'lesson'].map(part => (
          <section key={part}>
            <h2 id={part === 'evidence' ? 'case-evidence' : undefined} tabIndex={part === 'evidence' ? -1 : undefined}>
              {text(part + 'Heading')}
            </h2>
            <p>{text(part)}</p>
            {part === 'evidence' && <>
              <StudyEvidence study={study} />
              {id === 'checkout' && <figure className="checkout-proof">
                <img src={import.meta.env.BASE_URL + 'images/checkout-replay-duplicate.webp'}
                  alt={checkoutProofCopy[language].alt} width={527} height={294} decoding="async" />
                <figcaption>{checkoutProofCopy[language].caption}</figcaption>
              </figure>}
            </>}
          </section>
        ))}
        <RunStudy key={id} study={study} />
      </div>
      <Link to={`/work/${next.id}`} state={state} className={`next-case case-${next.id}`}>
        <div>
          <span className="kicker">{t('portfolio.next')}</span>
          <h2>{t(`portfolio.${next.id}.title`)}</h2>
          <p>{t(`portfolio.${next.id}.risk`)}</p>
        </div>
        <ArrowRight size={28} aria-hidden />
      </Link>
      <div className="case-nav">
        {back}
        <Link className="text-link" to="/contact">{t('nav.contact')}<ArrowUpRight size={16} aria-hidden /></Link>
      </div>
    </article>
  );
}
