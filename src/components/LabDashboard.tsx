import { useEffect, useState } from 'react';
import { ArrowUpRight, Check, Minus, RefreshCw, Timer, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { labRepo } from '../content/studies';
import { loadRuns, type Workflow } from '../lib/services/labRuns';

const marks = { passed: Check, failed: X, excluded: Minus, pending: Timer };
const workflows = ['quality', 'agent-evals'] as const;
type Sample = Awaited<ReturnType<typeof loadRuns>>;

function History({ workflow }: { workflow: Workflow }) {
  const { language, t } = useLanguage();
  const [sample, setSample] = useState<Sample>();
  const [state, setState] = useState<'loading' | 'ready' | 'unavailable'>('loading');
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 7000);
    setState('loading');
    loadRuns(workflow, controller.signal, revision > 0).then(result => {
      if (!active) return;
      setSample(result);
      setState('ready');
    }).catch(() => {
      if (active) setState('unavailable');
    }).finally(() => window.clearTimeout(timeout));
    return () => {
      active = false;
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [workflow, revision]);

  const name = t('portfolio.' + workflow);
  const format = new Intl.DateTimeFormat(language === 'am' ? 'hy' : language, {
    month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
  });
  const summary = sample?.summary;
  const latest = summary?.runs[0];
  return (
    <article className="history" aria-label={name} aria-busy={state === 'loading'}>
      <div className="section-title">
        <h3><a className="text-link" href={labRepo + '/actions/workflows/' + workflow + '.yml?query=branch%3Amain'}>
          {name}<ArrowUpRight size={16} aria-hidden />
        </a></h3>
        <button type="button" className="refresh" onClick={() => setRevision(n => n + 1)}
          aria-label={t('portfolio.refresh') + ' · ' + name} disabled={state === 'loading'}>
          <RefreshCw size={17} aria-hidden />
        </button>
      </div>
      <div role="status">
        {state === 'loading' && <p>{t('loading')}</p>}
        {state === 'unavailable' && <p>{t(sample ? 'portfolio.stale' : 'portfolio.noHistory')}</p>}
        {state === 'ready' && !latest && <p>{t('portfolio.noRuns')}</p>}
      </div>
      {summary && latest && sample && <>
        <div className="run-rate">
          <strong>{summary.rate === null ? '—' : summary.rate + '%'}</strong>
          <span>{summary.total ? summary.passed + ' / ' + summary.total + ' ' + t('portfolio.runsPassed') : t('portfolio.noRuns')}</span>
        </div>
        <ol className="run-strip">
          {[...summary.runs].reverse().map(run => {
            const Mark = marks[run.outcome];
            const label = '#' + run.number + ' · ' + t('portfolio.' + run.outcome) + ' · ' +
              format.format(new Date(run.date)) + ' · ' + t('portfolio.attempt') + ' ' + run.attempt;
            return (
              <li key={run.id}>
                <a className={run.outcome} href={run.url} title={label} aria-label={label}>
                  <Mark size={16} aria-hidden />
                </a>
              </li>
            );
          })}
        </ol>
        <div className="last-run">
          <a className="text-link" href={latest.url}>#{latest.number} · {t('portfolio.' + latest.outcome)}</a>
          <time dateTime={new Date(sample.at).toISOString()}>{t('portfolio.checked')} {format.format(sample.at)}</time>
        </div>
      </>}
    </article>
  );
}

export function LabDashboard() {
  const { t } = useLanguage();
  return (
    <section className="run-dashboard" aria-labelledby="ci-title">
      <div className="kicker">GitHub Actions · main</div>
      <h2 id="ci-title">{t('portfolio.history')}</h2>
      <p>{t('portfolio.historyInfo')}</p>
      <div className="histories">
        {workflows.map(workflow => <History key={workflow} workflow={workflow} />)}
      </div>
    </section>
  );
}
