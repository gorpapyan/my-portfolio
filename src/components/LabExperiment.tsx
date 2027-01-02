import { useEffect, useRef, useState } from 'react';
import {
  Activity, AlertTriangle, Bug, CheckCircle, CircleDashed, Database, FlaskConical,
  MinusCircle, Play, RefreshCw, RotateCcw, ShoppingCart, XCircle,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useExperiment } from '../hooks/useExperiment';
import { evaluateReplay, initialExperiment } from '../content/checkoutReplay';
import { Button } from './shared/Button';

function Verdict({ enabled, passed }: { enabled: boolean; passed?: boolean }) {
  const { t } = useLanguage();
  if (!enabled) return <span><MinusCircle size={16} aria-hidden />{t('portfolio.lab.skipped')}</span>;
  if (passed === undefined) return <span><CircleDashed size={16} aria-hidden />{t('portfolio.lab.ready')}</span>;
  const Icon = passed ? CheckCircle : XCircle;
  return <strong className={passed ? 'success' : 'failure'}>
    <Icon size={16} aria-hidden />{t(passed ? 'portfolio.pass' : 'portfolio.fail')}
  </strong>;
}

function Trace({ running }: { running: boolean }) {
  const { t } = useLanguage();
  const { experiment } = useExperiment();
  const { api, sql, phase } = experiment;
  const result = phase === 'done' && !running ? evaluateReplay(experiment) : null;
  const finding = result?.finding;
  const Icon = finding === 'caught' ? Bug : finding === 'clean' ? CheckCircle : finding === 'missed' ? AlertTriangle : CircleDashed;
  const steps = [
    [ShoppingCart, 'lab.first', result ? '#' + result.responses[0] : 'POST'],
    [RefreshCw, 'lab.retry', result ? '#' + result.responses[1] : 'POST'],
    [Database, 'stored', result ? result.stored.map(id => '#' + id).join(', ') : 'COUNT'],
  ] as const;
  const status = running ? 'running' : !result ? 'ready' : result.passed ? 'passedTest' : 'failedTest';
  const hint = !api && !sql ? 'required' : running ? 'running' : finding ? finding + 'Hint'
    : phase === 'edited' ? 'changed' : 'readyHint';
  return (
    <div className="lab-trace" id="lab-trace" data-finding={finding} role="status" aria-atomic="true">
      <div className="trace-heading">
        <h3><Activity size={18} aria-hidden />{t('portfolio.lab.trace')}</h3>
        <span className={result ? result.passed ? 'success' : 'failure' : ''}>{t('portfolio.lab.' + status)}</span>
      </div>
      <ol className="trace-steps">
        {steps.map(([Step, label, value], index) => (
          <li key={label} className={index === 2 && result && !result.singleOrder ? 'extra' : ''}>
            <i><Step size={21} aria-hidden /></i>
            <span>{t('portfolio.' + label)}</span>
            <b>{value}</b>
          </li>
        ))}
      </ol>
      <div className="trace-check"><b>API</b>{t('portfolio.lab.identity')}<Verdict enabled={api} passed={result?.sameId} /></div>
      <div className="trace-check"><b>SQL</b>{t('portfolio.lab.single')}<Verdict enabled={sql} passed={result?.singleOrder} /></div>
      <div className="trace-finding">
        <Icon size={20} aria-hidden />
        <div>
          {finding && <b>{t('portfolio.lab.' + finding)}</b>}
          <p>{t('portfolio.lab.' + hint)}</p>
        </div>
      </div>
    </div>
  );
}

export function LabExperiment() {
  const { t } = useLanguage();
  const { experiment, setExperiment } = useExperiment();
  const reveal = useRef(false);
  const start = useRef<HTMLButtonElement>(null);
  const [running, setRunning] = useState(false);
  const { api, sql, duplicate, phase } = experiment;

  useEffect(() => {
    if (!running) return;
    // Give the simulated trace one short step. Cancel on input change, reset or navigation.
    const timer = window.setTimeout(() => {
      reveal.current = true;
      setExperiment({ ...experiment, phase: 'done' });
      setRunning(false);
    }, 350);
    return () => window.clearTimeout(timer);
  }, [running, experiment, setExperiment]);

  useEffect(() => {
    if (running || phase !== 'done' || !reveal.current) return;
    reveal.current = false;
    const button = start.current;
    const trace = document.getElementById('lab-trace');
    if (!button || !trace) return;
    const top = button.getBoundingClientRect().top;
    const bottom = trace.getBoundingClientRect().bottom;
    const mast = document.querySelector('header.mast')?.getBoundingClientRect().height ?? 0;
    // Only scroll a stacked result, leaving the trigger visible for keyboard users.
    if (top > mast + 8 && top < innerHeight && trace.getBoundingClientRect().top > top && bottom > innerHeight) {
      window.scrollBy(0, Math.min(top - mast - 8, bottom - innerHeight + 16));
    }
  }, [phase, running]);

  function change(key: 'duplicate' | 'api' | 'sql', value: boolean) {
    setRunning(false);
    setExperiment({ ...experiment, [key]: value, phase: 'edited' });
  }

  return (
    <section className="replay" id="experiment" aria-labelledby="experiment-heading" tabIndex={-1}>
      <div>
        <div className="kicker"><FlaskConical size={16} aria-hidden />{t('portfolio.lab.simulation')}</div>
        <h2 id="experiment-heading">{t('portfolio.checkout.topic')}</h2>
        <p>{t('portfolio.lab.prompt')}</p>
        <fieldset className="lab-scenarios">
          <legend>{t('portfolio.scenario')}</legend>
          <div>{[false, true].map(fault => (
            <label key={String(fault)}>
              <input type="radio" name="scenario" value={fault ? 'duplicate' : 'normal'}
                checked={duplicate === fault} onChange={() => change('duplicate', fault)} />
              <span>{t(fault ? 'portfolio.duplicateWrite' : 'portfolio.lab.normal')}</span>
            </label>
          ))}</div>
        </fieldset>
        <fieldset className="lab-assertions">
          <legend>{t('portfolio.lab.checks')}</legend>
          {(['api', 'sql'] as const).map(key => (
            <label key={key}>
              <input type="checkbox" name={key} checked={experiment[key]} onChange={e => change(key, e.target.checked)} />
              {t('portfolio.lab.' + key)}
            </label>
          ))}
        </fieldset>
        <div className="actions">
          <Button ref={start} aria-controls="lab-trace" disabled={!api && !sql}
            aria-disabled={running || undefined} onClick={() => { if (!running) setRunning(true); }}>
            <Play size={16} aria-hidden />{t(running ? 'portfolio.lab.running' : phase === 'done' ? 'portfolio.lab.again' : 'portfolio.lab.start')}
          </Button>
          <Button variant="quiet" onClick={() => { setRunning(false); setExperiment(initialExperiment); }}>
            <RotateCcw size={16} aria-hidden />{t('portfolio.lab.reset')}
          </Button>
        </div>
      </div>
      <Trace running={running} />
    </section>
  );
}
