import { useLanguage } from '../../context/LanguageContext';

const showcasePath = `${import.meta.env.BASE_URL}showcase/`;
const repository = 'https://github.com/gorpapyan/quality-engineering-lab';

export function FlagshipProject() {
  const { t } = useLanguage();

  return (
    <section className="py-[var(--space-48)] section-surface" aria-labelledby="flagship-project-title">
      <div className="max-w-7xl mx-auto px-4 section-inner">
        <article className="grid grid-cols-1 lg:grid-cols-2 gap-[var(--space-24)] items-center rounded-[var(--radius-xl)] bg-[var(--surface)] border border-[var(--border)] p-[var(--space-24)] md:p-[var(--space-32)]">
          <div>
            <p className="text-accent text-[length:var(--font-100)] font-semibold uppercase tracking-wide mb-[var(--space-12)]">{t('flagship.eyebrow')}</p>
            <h2 id="flagship-project-title" className="text-[length:var(--font-700)] md:text-[length:var(--font-800)] font-semibold text-[var(--text)] font-display mb-[var(--space-12)]">
              Quality Engineering Lab
            </h2>
            <p className="text-[var(--text-muted)] leading-relaxed mb-[var(--space-16)]">{t('flagship.description')}</p>
            <p className="text-[length:var(--font-100)] text-[var(--text-muted)] mb-[var(--space-24)]">{t('flagship.scope')}</p>
            <div className="flex flex-wrap gap-[var(--space-12)]">
              <a href={showcasePath} className="inline-flex items-center min-h-[var(--size-tap)] bg-accent text-black font-semibold rounded-full px-[var(--space-24)] py-[var(--space-12)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg)]">
                {t('flagship.caseStudy')}
              </a>
              <a href={repository} target="_blank" rel="noopener noreferrer" className="inline-flex items-center min-h-[var(--size-tap)] border border-[var(--border)] text-[var(--text)] rounded-full px-[var(--space-24)] py-[var(--space-12)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg)]">
                {t('flagship.repository')} <span className="ml-2" aria-hidden="true">↗</span>
              </a>
            </div>
          </div>
          <a href={showcasePath} aria-label={t('flagship.caseStudy')} className="block rounded-[var(--radius-md)] overflow-hidden border border-[var(--border)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60">
            <img src={`${showcasePath}assets/release-cover.png`} width={1200} height={627} alt={t('flagship.coverAlt')} loading="lazy" decoding="async" className="w-full h-auto" />
          </a>
        </article>
      </div>
    </section>
  );
}
