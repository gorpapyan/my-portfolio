import { useEffect, useState } from 'react';
import { ArrowUpRight, GitBranch, Check, Minus, RefreshCw, Timer, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { labRepo } from '../content/studies';
import { cachedRuns, workflowLifetime, loadRuns, type Workflow } from '../lib/services/labRuns';

const marks = { passed: Check, failed: X, excluded: Minus, pending: Timer };
const workflows = ['quality', 'agent-evals'] as const;
type Sample = Awaited<ReturnType<typeof loadRuns>>;

function History({ workflow }: { workflow: Workflow }) {
  const { language, t } = useLanguage();
  const [sample, setSample] = useState<Sample | undefined>(() => cachedRuns(workflow));
  const [expired, setExpired] = useState(false);
  const [inspected, setInspected] = useState<number>();

  useEffect(() => {
    if (!sample) return;
    const remaining = sample.at + workflowLifetime - Date.now();
    setExpired(remaining <= 0);
    if (remaining <= 0) return;
    const timer = window.setTimeout(() => setExpired(true), remaining);
    return () => window.clearTimeout(timer);
  }, [sample]);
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
      setInspected(undefined);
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
  const current = summary?.runs.find(run => run.id === inspected) ?? latest;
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
        {state === 'unavailable' && <p className="history-warning">{t(sample ? 'portfolio.stale' : 'portfolio.noHistory')}</p>}
        {state === 'ready' && expired && <p className="history-warning">{t('portfolio.lab.expired')}</p>}
        {state === 'ready' && !latest && <p>{t('portfolio.lab.empty')}</p>}
      </div>
      {summary && current && sample && <>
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
                <a className={run.outcome} href={run.url} title={label} aria-label={label}
                  data-inspected={current.id === run.id} onFocus={() => setInspected(run.id)}
                  onMouseEnter={() => setInspected(run.id)}>
                  <Mark size={16} aria-hidden />
                </a>
              </li>
            );
          })}
        </ol>
        <div className="last-run">
          <a className="text-link" href={current.url}>
            #{current.number} · {t('portfolio.' + current.outcome)}
          </a>
          <span>{t('portfolio.attempt')} {current.attempt}</span>
          <time dateTime={current.date}>{format.format(new Date(current.date))}</time>
          <time dateTime={new Date(sample.at).toISOString()}>{t('portfolio.checked')} {format.format(sample.at)}</time>
        </div>
      </>}
    </article>
  );
}

export function LabDashboard() {
  const { t } = useLanguage();
  return (
    <section id="workflow" tabIndex={-1} className="run-dashboard lab-section" aria-labelledby="ci-title">
      <div className="kicker"><GitBranch size={16} aria-hidden />{t('portfolio.lab.source')}</div>
      <h2 id="ci-title">{t('portfolio.history')}</h2>
      <p>{t('portfolio.historyInfo')}</p>
      <div className="histories">
        {workflows.map(workflow => <History key={workflow} workflow={workflow} />)}
      </div>
      <ul className="history-key">
        {(['passed', 'failed', 'pending', 'excluded'] as const).map(key => {
          const Mark = marks[key];
          return <li key={key} className={key}><Mark size={16} aria-hidden />{t('portfolio.' + key)}</li>;
        })}
      </ul>
    </section>
  );
}
