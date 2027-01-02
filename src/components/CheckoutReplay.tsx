import { CheckCircle, XCircle } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { checkoutReplay } from '../content/checkoutReplay';

export function CheckResult({ pass, count }: { pass: boolean; count?: string }) {
  const { t } = useLanguage();
  const Icon = pass ? CheckCircle : XCircle;
  return (
    <span className={pass ? 'check-result' : 'check-result missed'}>
      <Icon size={16} aria-hidden />{count ?? t(pass ? 'portfolio.pass' : 'portfolio.fail')}
    </span>
  );
}

type ReplayProps = {
  duplicate: boolean;
  onChange: (duplicate: boolean) => void;
};

export function CheckoutReplay({ duplicate, onChange }: ReplayProps) {
  const { t } = useLanguage();
  const { responses, stored } = checkoutReplay(duplicate);
  const summary = t(duplicate ? 'portfolio.retryDuplicate' : 'portfolio.retrySafe');
  return (
    <div className="checkout-preview">
      <div className="preview-header">
        <strong>{t('portfolio.replayTitle')}</strong>
        <button type="button" role="switch" aria-checked={duplicate} onClick={() => onChange(!duplicate)}>
          {t('portfolio.duplicateWrite')}<span aria-hidden />
        </button>
      </div>
      <dl>
        <div>
          <dt>{t('portfolio.responses')}</dt>
          <dd><code>#{responses[0]} → #{responses[1]}</code><CheckResult pass={responses[0] === responses[1]} /></dd>
        </div>
        <div>
          <dt>{t('portfolio.stored')}</dt>
          <dd><code>{stored.map(id => '#' + id).join(', ')}</code><CheckResult pass={stored.length === 1} /></dd>
        </div>
      </dl>
      <p role="status">{summary}</p>
    </div>
  );
}
