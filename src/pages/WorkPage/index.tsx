import { Link, useOutletContext } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, FlaskConical, Layers, Plus } from 'lucide-react';
import type { PublicFeatureFlags } from '../../lib/services/usePublicFeatureFlags';
import { Studies } from '../../components/Studies';
import { Button } from '../../components/shared/Button';
import { Feedback } from '../../components/shared/Feedback';
import { useLanguage } from '../../context/LanguageContext';
import { useProjectService } from '../../lib/services/useProjectService';
import { ProjectGrid } from './ProjectGrid';
import '../../styles/work.css';

export function Projects({ featured = false }: { featured?: boolean }) {
  const { projects, isLoading, error, refreshProjects } = useProjectService();
  const { t } = useLanguage();
  const items = featured ? projects.filter(project => project.featured).slice(0, 2) : projects;
  if (featured && (error || isLoading || !items.length)) return null;

  return (
    <section className="band">
      <h2>{t('portfolio.more')}</h2>
      {featured ? <ProjectGrid projects={items} /> : <>
        <Feedback notice={isLoading ? { kind: 'loading', message: t('loading') }
          : error ? { kind: 'error', message: t('portfolio.projectsError') } : null} />
        {error && <Button variant="secondary" busy={isLoading} onClick={refreshProjects}>{t('controls.retry')}</Button>}
        {!error && !isLoading && (items.length ? (
          <div className="work-projects">
            {items.map(project => (
              <details key={project.id}>
                <summary>
                  <Layers size={18} aria-hidden />
                  <span>{project.title}<small>{project.tags?.join(' · ')}</small></span>
                  <Plus size={20} aria-hidden />
                </summary>
                <p>{project.description}</p>
                {project.image && <img src={project.image} alt="" loading="lazy" />}
                {[[project.live_url, 'portfolio.demo'], [project.github_url, 'portfolio.source']].map(([url, key]) =>
                  url && key && /^https?:\/\//i.test(url) && (
                    <a key={key} href={url} className="text-link">{t(key)}<ArrowUpRight size={16} aria-hidden /></a>
                  ))}
              </details>
            ))}
          </div>
        ) : <p role="status">{t('portfolio.projectsEmpty')}</p>)}
      </>}
    </section>
  );
}

export function WorkPage() {
  const { isLoading, error, refreshFlags } = useOutletContext<PublicFeatureFlags>();
  const { t } = useLanguage();
  return (
    <div className="wrap page work-index">
      <div className="kicker">{t('portfolio.work')}</div>
      <h1>{t('portfolio.workTitle')}<span aria-hidden>.</span></h1>
      <p className="lede">{t('portfolio.workIntro')}</p>
      <Studies />
      {error ? <section className="band" aria-labelledby="project-availability">
        <h2 id="project-availability">{t('portfolio.more')}</h2>
        <Feedback notice={{ kind: 'warning', message: t('portfolio.projectsError') }} />
        <Button variant="secondary" onClick={() => {
          document.getElementById('main-content')?.focus({ preventScroll: true });
          refreshFlags();
        }}>{t('controls.retry')}</Button>
      </section> : !isLoading && <Projects />}
      <section className="lab-promo">
        <div>
          <div className="kicker"><FlaskConical size={16} aria-hidden />{t('portfolio.lab')}</div>
          <h2>{t('portfolio.tryReplay')}</h2>
          <p>{t('portfolio.featureText')}</p>
        </div>
        <Link to="/lab" className="action primary">{t('portfolio.openLab')}<ArrowRight size={18} aria-hidden /></Link>
      </section>
    </div>
  );
}
