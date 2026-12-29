import { Link } from 'react-router-dom';
import { ArrowUpRight, Braces, Database, GitFork, Layers3, Webhook, Check } from 'lucide-react';
import { studies } from '../content/studies';
import { useLanguage } from '../context/LanguageContext';

const icons = { checkout: Layers3, isolation: GitFork, events: Webhook, ai: Braces };

export function Studies({ limit = studies.length }: { limit?: number }) {
  const { t } = useLanguage();
  return (
    <div className="studies">
      {studies.slice(0, limit).map(({ id, scope, stack }) => {
        const Icon = icons[id];
        return (
          <Link key={id} to={`/work/${id}`} className={`study study-${id}`}>
            <div className="study-art" aria-hidden>
              <Icon size={28} />
              {id === 'checkout' && <><i /><Database size={28} /><i /><Check size={28} /></>}
            </div>
            <div>
              <span className="stack-label">{t('portfolio.' + scope)} · {stack}</span>
              <h3>{t(`portfolio.${id}.title`)}</h3>
              <p>{t(`portfolio.${id}.risk`)}</p>
              <p className="study-ownership">
                <strong className="text-[var(--text)]">{t('portfolio.myContribution')}:</strong>{' '}
                {t(`portfolio.${id}.ownership`)}
              </p>
            </div>
            <ArrowUpRight size={22} aria-hidden />
          </Link>
        );
      })}
    </div>
  );
}
