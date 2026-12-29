import { ArrowUpRight } from 'lucide-react';
import { labEvidence } from '../content/labEvidence';
import { labRepo } from '../content/studies';
import { useLanguage } from '../context/LanguageContext';

export function LabEvidence() {
  const { t } = useLanguage();
  const sample = labEvidence[0];
  const counts = [
    ['API', sample.api], ['UI', sample.ui],
    [t('portfolio.contracts'), sample.contracts], [t('portfolio.journeys'), sample.journeys],
  ] as const;
  return (
    <section className="lab-sample" aria-labelledby="sample-heading">
      <div className="kicker">{t('portfolio.sample')} · {sample.date}</div>
      <h2 id="sample-heading">{t('portfolio.integrationTests')} · #{sample.number}</h2>
      <dl>
        {counts.map(([name, value]) => <div key={name}>
          <dt>{name}</dt><dd>{value}</dd>
          <span aria-hidden style={{ width: value / sample.tests * 100 + '%' }} />
        </div>)}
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
          <tr key={row.id}>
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
    </section>
  );
}
