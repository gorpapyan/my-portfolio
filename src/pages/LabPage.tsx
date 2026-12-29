import { useState } from 'react';
import { ArrowUpRight, ArrowRight, Play } from 'lucide-react';
import { Link, useOutletContext } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import type { PublicFeatureFlags } from '../lib/services/usePublicFeatureFlags';
import { LabEvidence } from '../components/LabEvidence';
import { LabDashboard } from '../components/LabDashboard';
import { labRepo } from '../content/studies';
import mountainTests from '../../tests/khustup.spec.ts?raw';
import portfolioTests from '../../tests/portfolio.spec.ts?raw';

function Replay() {
  const { t } = useLanguage();
  const [duplicate, setDuplicate] = useState(false);
  const responses = [42, 42];
  const stored = duplicate ? [42, 43] : [42];
  return (
    <section className="replay">
      <div>
        <div className="kicker">{t('portfolio.sim')}</div>
        <h2>{t('portfolio.labTeaser')}</h2>
        <p>{t('portfolio.simInfo')}</p>
        <label>
          <input type="checkbox" checked={duplicate} onChange={event => setDuplicate(event.target.checked)} />
          {t('portfolio.try')}
        </label>
      </div>
      <div className="checks" aria-live="polite">
        <div>POST /orders <span>#{responses[0]}</span></div>
        <div>POST /orders <span>#{responses[1]}</span></div>
        <div>{t('portfolio.rows')} <span>{stored.map(id => '#' + id).join(', ')}</span></div>
        <div>API · first.id === retry.id <strong>{t(responses[0] === responses[1] ? 'portfolio.pass' : 'portfolio.fail')}</strong></div>
        <div>SQL · COUNT(*) = 1 <strong className={stored.length === 1 ? '' : 'failure'}>{t(stored.length === 1 ? 'portfolio.pass' : 'portfolio.fail')}</strong></div>
      </div>
    </section>
  );
}

function PageChecks() {
  const { language, t } = useLanguage();
  const [results, setResults] = useState<Record<string, boolean>>();

  const [loadMs, setLoadMs] = useState<number>();
  function run() {
    const entry = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
    if (entry && entry.loadEventEnd > 0) setLoadMs(Math.round(entry.loadEventEnd));
    const root = document.documentElement;
    const main = document.querySelector('main#main-content');
    const headings = document.querySelectorAll('h1');
    setResults({
      pageLang: root.lang === (language === 'am' ? 'hy' : language),
      pageHeading: headings.length === 1 && headings[0].textContent?.trim() === t('portfolio.lab'),
      pageSkip: !!main?.matches('[tabindex="-1"]') && !!document.querySelector('a[href="#main-content"]'),
      pageWidth: root.scrollWidth <= root.clientWidth,
    });
  }

  return (
    <div className="page-checks">
      <button type="button" className="action" onClick={run} aria-controls="check-results">
        <Play size={16} aria-hidden="true" />{t('portfolio.runChecks')}
      </button>
      <div id="check-results" aria-live="polite" aria-atomic="true">
        {loadMs !== undefined && <p>{t('portfolio.loadTime')} · {loadMs} ms</p>}
        {results && <div className="checks">
          {Object.entries(results).map(([key, passed]) => (
            <div key={key}>
              <span>{t('portfolio.' + key)}</span>
              <strong className={passed ? '' : 'failure'}>{t(passed ? 'portfolio.pass' : 'portfolio.fail')}</strong>
            </div>
          ))}
        </div>}
      </div>
    </div>
  );
}

export function LabPage() {
  const { t, language } = useLanguage();
  const { isFeatureEnabled } = useOutletContext<PublicFeatureFlags>();
  return (
    <div className="wrap page">
      <h1>{t('portfolio.lab')}</h1>
      <p className="lede">{t('portfolio.labOverview')}</p>
      <Replay />
      {isFeatureEnabled('work_section') && <Link className="text-link" to="/work/checkout">{t('portfolio.read')} <ArrowRight size={17} /></Link>}
      <LabEvidence />
      <section className="band">
        <div className="kicker">Quality Engineering Lab</div>
        <h2>{t('portfolio.snapshot')}</h2>
        <p>{t('portfolio.results')}</p>
        <div className="actions">
          <a className="action" href={labRepo + '/actions/runs/50286265475'}>{t('portfolio.snapshotLink')} <ArrowUpRight size={17}/></a>
          <a className="text-link" href={labRepo}>{t('portfolio.source')} <ArrowUpRight size={17} /></a>
        </div>
      </section>
      <LabDashboard />
      <section className="band">
        <h2>{t('portfolio.siteTests')}</h2>
        <PageChecks key={language} />
        <p>{t('portfolio.suite')}</p>
        <pre><code>npm run dev{ '\n' }npm run test:ui -- tests/khustup.spec.ts tests/portfolio.spec.ts</code></pre>
        {[[ 'portfolio.modelTests', mountainTests ], [ 'portfolio.labTests', portfolioTests ]].map(([label, source]) => (
          <details key={label}>
            <summary>{t(label)}</summary>
            <pre tabIndex={0}><code>{source}</code></pre>
          </details>
        ))}
      </section>
    </div>
  );
}
