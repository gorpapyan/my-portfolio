import { ArrowRight, ArrowUpRight, Check, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { checkoutReplay } from '../content/checkoutReplay';
import type { Study } from '../content/studies';
import { CheckResult } from './CheckoutReplay';

type Props = { study: Study };
const replay = checkoutReplay(true);
const ids = (values: number[]) => values.map(n => '#' + n).join(' + ');

export function CaseLabel({ study }: Props) {
  const { t } = useLanguage();
  return (
    <div className="case-label">
      <span>{t(`portfolio.${study.id}.topic`)}</span>
      <span className="stack-label">{t('portfolio.' + study.scope)}</span>
    </div>
  );
}

function SlotDiagram({ shared }: { shared: boolean }) {
  const { t } = useLanguage();
  return (
    <div className="slot-pair">
      <strong>{t(shared ? 'portfolio.sharedSlot' : 'portfolio.isolated')}</strong>
      <div className="slot-map" aria-hidden>
        <span>A</span><span>B</span>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none">
          <path d={shared ? 'M0 25 C65 25 35 50 100 50 M0 75 C65 75 35 50 100 50' : 'M0 25H100 M0 75H100'} />
        </svg>
        {shared ? <b className="collision"><X size={20} /></b> : <><b><Check size={20} /></b><b><Check size={20} /></b></>}
      </div>
    </div>
  );
}

function Graphic({ study: { id } }: Props) {
  const { t } = useLanguage();
  switch (id) {
    case 'checkout':
      return <div className="order-graphic">
        {[replay.responses, replay.stored].map(([first, second], index) => (
          <div key={index}>
            <strong>{t(index ? 'portfolio.stored' : 'portfolio.responses')}<CheckResult pass={index === 0} /></strong>
            <div><b>#{first}</b>{index ? '+' : <ArrowRight size={18} />}<b>#{second}</b></div>
          </div>
        ))}
      </div>;
    case 'isolation':
      return <div className="slot-graphic"><SlotDiagram shared /><SlotDiagram shared={false} /></div>;
    case 'events':
      return <div className="payment-graphic">
        <div><span>1</span><span>2</span><span>3</span></div>
        <svg viewBox="0 0 100 120" preserveAspectRatio="none" aria-hidden>
          <path d="M0 15 C60 15 40 60 100 60 M0 60H100 M0 105 C60 105 40 60 100 60" />
        </svg>
        <strong>{t('portfolio.event')}</strong>
        <ArrowRight size={20} aria-hidden />
        <strong>1<br />{t('portfolio.payment')}</strong>
      </div>;
    case 'ai':
      return <div className="eval-graphic">
        <strong><span>{t('portfolio.cleanRuns')}</span><span>{t('portfolio.defectRuns')}</span></strong>
        <div aria-hidden>{Array.from({length: 48}, (_, i) => <i key={i} />)}</div>
        <small>{t('portfolio.offlineRuns')}</small>
      </div>;
  }
}

export function StudyGraphic({ study }: Props) {
  const { t } = useLanguage();
  return <figure className="case-visual">
    <figcaption>{t(`portfolio.${study.id}.kind`)}</figcaption>
    <div className="case-diagram" role="img" aria-label={t(`portfolio.${study.id}.evidence`)}>
      <Graphic study={study} />
    </div>
  </figure>;
}

export function StudyEvidence({ study: { id, evidence } }: Props) {
  const { t } = useLanguage();
  const label = (key: string) => t('portfolio.' + key);
  const [columns, ...rows] = {
    checkout: [
      [label('check'), label('expected'), label('checkout.kind')],
      [label('responses'), '#42 → #42', replay.responses.map(n => '#' + n).join(' → ')],
      [label('orderCount'), '1', String(replay.stored.length)],
      [label('stored'), '#42', ids(replay.stored)],
    ],
    isolation: [
      [label('comparison'), label('sharedSlot'), label('isolated')],
      ...['01', '02', '03'].map(run => [run, '1 / 2', '2 / 2']),
    ],
    events: [
      [label('check'), 'API', 'SQL'],
      [label('orderStatus'), label('paid'), label('paid')],
      [label('payments'), '1', '1'],
      [label('eventCount'), '—', '1'],
    ],
    ai: [
      [label('scenario'), label('runs'), label('outcome')],
      [label('clean'), '36', label('cleanRuns')],
      [label('defect'), '12', label('defectRuns')],
    ],
  }[id];

  return <>
    <table className="case-table">
      <caption>{label(id + '.kind')}</caption>
      <thead><tr>{columns.map(name => <th scope="col" key={name}>{name}</th>)}</tr></thead>
      <tbody>{rows.map(([name, first, second]) => (
        <tr key={name}><th scope="row">{name}</th><td>{first}</td><td>{second}</td></tr>
      ))}</tbody>
    </table>
    <a className="text-link" href={evidence}>{label(id + '.link')}<ArrowUpRight size={16} aria-hidden /></a>
  </>;
}
