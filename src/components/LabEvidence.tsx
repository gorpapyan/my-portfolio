import { useState } from 'react';
import { ArrowUpRight, Bug, ChevronDown, Layers } from 'lucide-react';
import { labEvidence } from '../content/labEvidence';
import { labRepo } from '../content/studies';
import { useLanguage } from '../context/LanguageContext';

export function LabEvidence() {
  const { t } = useLanguage();
  const [sample, setSample] = useState<typeof labEvidence[number]>(labEvidence[0]);
  const counts = [
    ['API', sample.api], ['UI', sample.ui],
    [t('portfolio.contracts'), sample.contracts], [t('portfolio.journeys'), sample.journeys],
  ] as const;
  return (
    <section id="recorded" tabIndex={-1} className="lab-sample lab-section" aria-labelledby="sample-heading">
      <div className="kicker"><Layers size={16} aria-hidden />{t('portfolio.lab.saved')}</div>
      <div className="lab-between">
        <h2 id="sample-heading">{sample.first} / {sample.tests} {t('portfolio.lab.firstPass')}</h2>
        <label>{t('portfolio.lab.pick')}
          <select value={sample.id} onChange={event => setSample(labEvidence[event.target.selectedIndex])}>
            {labEvidence.map(row => <option key={row.id} value={row.id}>#{row.number}</option>)}
          </select>
        </label>
      </div>
      <div className="lab-between sample-meta" role="status">
        <p><time dateTime={sample.date}>{sample.date}</time> · <code>{sample.sha.slice(0, 7)}</code>
          {' · '}{t('portfolio.retries')} {sample.retries} · {t('portfolio.flaky')} {sample.flaky}</p>
        <a className="text-link" href={labRepo + '/actions/runs/' + sample.id}>
          {t('portfolio.lab.open')} #{sample.number}<ArrowUpRight size={16} aria-hidden />
        </a>
      </div>
      <div className="sample-bar" aria-hidden>
        {counts.map(([name, value]) => <i key={name} style={{ flex: value }} />)}
      </div>
      <dl>
        {counts.map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}
      </dl>
      <table>
        <caption>{t('portfolio.reliability')}</caption>
        <thead><tr>
          <th scope="col">{t('portfolio.run')}</th>
          <th scope="col">{t('portfolio.firstPass')}</th>
          <th scope="col">{t('portfolio.retries')}</th>
          <th scope="col">{t('portfolio.flaky')}</th>
        </tr></thead>
        <tbody>{labEvidence.map(row => (
          <tr key={row.id} data-selected={sample.id === row.id}>
            <th scope="row">
              <a className="text-link" href={labRepo + '/actions/runs/' + row.id}>
                #{row.number}<ArrowUpRight size={14} aria-hidden />
              </a>
              <time dateTime={row.date}>{row.date}</time>
            </th>
            <td>{row.first} / {row.tests}</td>
            <td>{row.retries}</td>
            <td>{row.flaky}</td>
          </tr>
        ))}</tbody>
      </table>
      <p>{t('portfolio.flakyInfo')}</p>
      <details className="fault-report">
        <summary><Bug size={18} aria-hidden />{t('portfolio.lab.fault')}<code>60cce8e</code><ChevronDown size={18} aria-hidden /></summary>
        <h3>{t('portfolio.snapshot')}</h3>
        <p>{t('portfolio.results')}</p>
        <div className="actions">
          <a className="text-link" href={labRepo + '/actions/runs/50286265475'}>{t('portfolio.snapshotLink')} <ArrowUpRight size={16} aria-hidden /></a>
          <a className="text-link" href={labRepo}>{t('portfolio.source')} <ArrowUpRight size={16} aria-hidden /></a>
        </div>
      </details>
    </section>
  );
}
