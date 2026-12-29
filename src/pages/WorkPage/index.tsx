import { useOutletContext } from 'react-router-dom';
import type { PublicFeatureFlags } from '../../lib/services/usePublicFeatureFlags';
import { Studies } from '../../components/Studies';
import { useLanguage } from '../../context/LanguageContext';
import { useProjectService } from '../../lib/services/useProjectService';
import { ProjectGrid } from './ProjectGrid';

export function Projects({ featured = false }: { featured?: boolean }) {
  const { projects, isLoading, error } = useProjectService();
  const { t } = useLanguage();
  const items = featured ? projects.filter(project => project.featured).slice(0, 2) : projects;
  if (error || isLoading || !items.length) return null;
  return (
    <section className="band">
      <h2>{t('portfolio.more')}</h2>
      <ProjectGrid projects={items} />
    </section>
  );
}

export function WorkPage() {
  const { isLoading, error } = useOutletContext<PublicFeatureFlags>();
  const { t } = useLanguage();
  return (
    <div className="wrap page">
      <div className="kicker">{t('portfolio.demo')}</div>
      <h1>{t('portfolio.cases')}</h1>
      <Studies />
      {!isLoading && !error && <Projects />}
    </div>
  );
}
