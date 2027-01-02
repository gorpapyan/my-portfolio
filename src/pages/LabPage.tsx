import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight, ChevronDown, Copy, Cpu, FileCode2, ListChecks, Play } from 'lucide-react';
import { Link, useLocation, useOutletContext } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import type { PublicFeatureFlags } from '../lib/services/usePublicFeatureFlags';
import { LabExperiment } from '../components/LabExperiment';
import { LabEvidence } from '../components/LabEvidence';
import { LabDashboard } from '../components/LabDashboard';
import { Button } from '../components/shared/Button';
import mountainTests from '../../tests/khustup.spec.ts?raw';
import portfolioTests from '../../tests/portfolio.spec.ts?raw';

const sections = [
  ['experiment', 'experiment'], ['recorded', 'reports'], ['workflow', 'workflows'], ['inspect', 'browser'],
] as const;

function LabNavigation() {
  const { t } = useLanguage();
  const [active, setActive] = useState<string>('experiment');
  useEffect(() => {
    function update() {
      const current = sections.filter(([id]) => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) <= 180);
      setActive(current[current.length - 1]?.[0] ?? 'experiment');
    }
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);
  return <nav className="lab-nav" aria-label={t('portfolio.lab')}>
    {sections.map(([id, key]) => (
      <a key={id} href={'#' + id} aria-current={active === id ? 'location' : undefined}
        onClick={event => {
          if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
          const target = document.getElementById(id);
          if (!target) return;
          event.preventDefault();
          target.focus({ preventScroll: true });
          target.scrollIntoView();
        }}>
        {t('portfolio.lab.' + key)}
      </a>
    ))}
  </nav>;
}

const examples = [
  ['portfolio.lab.commands', 'npm run dev\nnpm run test:ui -- tests/khustup.spec.ts tests/portfolio.spec.ts'],
  ['portfolio.labTests', portfolioTests], ['portfolio.modelTests', mountainTests],
];

function Example({ label, source }: { label: string; source: string }) {
  const { t } = useLanguage();
  const code = useRef<HTMLElement>(null);
  const [message, setMessage] = useState('');
  async function copy() {
    try {
      await navigator.clipboard.writeText(source);
      setMessage('portfolio.copied');
    } catch {
      if (!code.current) return;
      window.getSelection()?.selectAllChildren(code.current);
      setMessage('portfolio.lab.copyFailed');
    }
  }
  return <details onToggle={event => { if (!event.currentTarget.open) setMessage(''); }}>
    <summary><FileCode2 size={18} aria-hidden />{t(label)}<ChevronDown size={18} aria-hidden /></summary>
    <div className="lab-between">
      <span role="status">{message && t(message)}</span>
      <button className="text-link" type="button" onClick={copy}><Copy size={16} aria-hidden />{t('portfolio.copy')}</button>
    </div>
    <pre tabIndex={0} aria-label={t(label)}><code ref={code}>{source}</code></pre>
  </details>;
}

function PageChecks() {
  const { language, t } = useLanguage();
  const [results, setResults] = useState<{ checks: Record<string, boolean>; width: number; loadMs?: number }>();
  const [resized, setResized] = useState(false);

  useEffect(() => {
    function invalidate() {
      if (results && results.width !== window.innerWidth) {
        setResults(undefined);
        setResized(true);
      }
    }
    window.addEventListener('resize', invalidate);
    return () => window.removeEventListener('resize', invalidate);
  }, [results]);

  function run() {
    const entry = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
    const root = document.documentElement;
    const main = document.querySelector('main#main-content');
    const headings = document.querySelectorAll('h1');
    setResized(false);
    setResults({
      width: window.innerWidth,
      loadMs: entry?.loadEventEnd ? Math.round(entry.loadEventEnd) : undefined,
      checks: {
        pageLang: root.lang === (language === 'am' ? 'hy' : language),
        pageHeading: headings.length === 1 && headings[0].textContent?.trim() === t('portfolio.lab'),
        pageSkip: !!main?.matches('[tabindex="-1"]') && !!document.querySelector('a[href="#main-content"]'),
        pageWidth: root.scrollWidth <= root.clientWidth,
      },
    });
  }

  return (
    <section id="inspect" tabIndex={-1} className="lab-section">
      <div className="page-checks">
        <div>
          <div className="kicker"><ListChecks size={18} aria-hidden />{t('portfolio.lab.browser')}</div>
          <h2>{t('portfolio.lab.browserTitle')}</h2>
          <p>{t('portfolio.lab.browserHint')}</p>
          <Button onClick={run} aria-controls="check-results"><Play size={16} aria-hidden />{t('portfolio.runChecks')}</Button>
        </div>
        <div id="check-results" role="status" aria-atomic="true">
          {results ? <>
            <div className="lab-between">
              <b>{Object.values(results.checks).filter(Boolean).length} / 4 · {t('portfolio.passed')}</b>
              <code>{results.width} px</code>
            </div>
            {Object.entries(results.checks).map(([key, passed]) => (
              <div className="lab-check" key={key}>
                <span>{t('portfolio.' + key)}</span>
                <strong className={passed ? 'success' : 'failure'}>{t(passed ? 'portfolio.pass' : 'portfolio.fail')}</strong>
              </div>
            ))}
            {results.loadMs !== undefined && <p>{t('portfolio.loadTime')} · {results.loadMs} ms</p>}
          </> : <p>{t(resized ? 'portfolio.lab.changedWidth' : 'portfolio.lab.ready')}</p>}
        </div>
      </div>
      <h3>{t('portfolio.siteTests')}</h3>
      <p>{t('portfolio.suite')}</p>
      {examples.map(([label, source]) => <Example key={label} label={label} source={source} />)}
    </section>
  );
}

export function LabPage() {
  const { t, language } = useLanguage();
  const { state } = useLocation();
  const { isFeatureEnabled } = useOutletContext<PublicFeatureFlags>();
  const work = isFeatureEnabled('work_section');
  return (
    <div className="wrap page qa-lab">
      <div className="lab-title">
        <h1>{t('portfolio.lab')}</h1>
        <p>{t('portfolio.labOverview')}</p>
      </div>
      <LabNavigation />
      <LabExperiment />
      <div className="lab-between lab-links">
        {work && <Link className="text-link" to="/work/checkout" state={{ workKey: state?.workKey, fromLab: true }}>
          {t(state?.fromCheckout ? 'portfolio.lab.backCase' : 'portfolio.lab.readCase')}<ArrowRight size={17} aria-hidden />
        </Link>}
        <span><Cpu size={16} aria-hidden />{t('portfolio.lab.simulated')}</span>
      </div>
      <LabEvidence />
      <LabDashboard />
      <PageChecks key={language} />
      <div className="lab-between lab-end">
        {work && <Link className="text-link" to="/work" state={{ workKey: state?.workKey }}>
          {t('portfolio.all')}<ArrowRight size={17} aria-hidden />
        </Link>}
        <Link className="text-link" to="/contact">{t('nav.contact')}<ArrowUpRight size={17} aria-hidden /></Link>
      </div>
    </div>
  );
}
