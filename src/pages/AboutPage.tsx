import { useEffect, useRef, type RefObject } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import type { PublicFeatureFlags } from '../lib/services/usePublicFeatureFlags';
import type { AboutContent } from '../lib/db/getAbout';
import type { Experience, Education, Skill } from '../types/database.types';
import { useAboutPageData } from '../hooks/useAboutPageData';
import { useExperienceService } from '../lib/services/useExperienceService';
import { useEducationService } from '../lib/services/useEducationService';
import { useSkillService } from '../lib/services/useSkillService';
import { ResumeButton } from '../components/ResumeButton';
import { MarkdownRenderer } from '../components/markdown/MarkdownRenderer';

import { getAboutCopy } from './aboutCopy';
import '../styles/about-page.css';

const toolboxGroups = [
  ['Playwright', 'TypeScript'],
  ['Python / pytest', 'Postman', 'Kafka'],
  ['Swift / XCUITest'],
  ['SQL / PostgreSQL', 'CI/CD'],
] as const;

export function AboutPage() {
  const { isLoading, error, isFeatureEnabled } = useOutletContext<PublicFeatureFlags>();
  const hasCheckoutCase = isFeatureEnabled('work_section');
  const usePublishedContent = !isLoading && !error;
  const pathRef = useRef<HTMLOListElement>(null);
  const drewPath = useRef(false);

  useEffect(() => {
    const path = pathRef.current;
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (isLoading || !path || drewPath.current || preference.matches || typeof IntersectionObserver === 'undefined') return;

    // The rail is decorative. Without the observer or motion, the entire story is still readable.
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting && entry.intersectionRatio >= 0.15)) return;
      observer.disconnect();
      if (preference.matches) return;
      drewPath.current = true;
      path.dataset.drawn = 'true';
    }, { rootMargin: '-96px 0px -10% 0px', threshold: 0.15 });
    observer.observe(path);
    return () => observer.disconnect();
  }, [isLoading, usePublishedContent]);

  const shell = { hasCheckoutCase, pathRef };
  return usePublishedContent ? <PublishedProfile {...shell} /> : <Profile {...shell} />;
}

type ProfileShell = {
  hasCheckoutCase: boolean;
  pathRef: RefObject<HTMLOListElement>;
};

function PublishedProfile(shell: ProfileShell) {
  const { aboutContent: info, portraitUrl } = useAboutPageData();
  const { experiences, isLoading } = useExperienceService();
  const { education } = useEducationService();
  const { skills } = useSkillService();
  return <Profile {...shell} {...{ info, portraitUrl, experiences, education, skills, isLoading }} />;
}

type ProfileProps = ProfileShell & {
  info?: AboutContent;
  portraitUrl?: string | null;
  experiences?: Experience[];
  education?: Education[];
  skills?: Skill[];
  isLoading?: boolean;
};

function Profile({
  info = { professionalJourney: [], keyResults: [], philosophy: [], toolbox: [], languages: [] },
  portraitUrl, experiences = [], education = [], skills = [], isLoading = false, hasCheckoutCase, pathRef,
}: ProfileProps) {
  const { language, t } = useLanguage();
  const copy = getAboutCopy(language);
  const portrait = import.meta.env.BASE_URL + 'portrait.jpg';

  return (
    <div className="wrap page about-page">
      <section id="about" className="about-story" aria-labelledby="about-title">
        <div className="about-story-copy">
          <div className="kicker">{t('nav.about')}</div>
          <h1 id="about-title">{t('portfolio.name')}</h1>
          <p className="about-role">{t('portfolio.role')}</p>
          <p className="about-approach">{copy.approach}</p>
          <p>{copy.home}</p>
          <div className="about-story-actions">
            <Link className="action primary" to={hasCheckoutCase ? '/work/checkout' : '/lab'}>
              {hasCheckoutCase ? copy.checkout : copy.labEvidence}
            </Link>
            <ResumeButton />
          </div>
        </div>
        <figure className="about-portrait">
          <img src={portraitUrl || portrait} alt={t('portfolio.name')} width={240} height={272}
            onError={e => { if (!e.currentTarget.src.endsWith(portrait)) e.currentTarget.src = portrait; }} />
          <figcaption>{copy.location}</figcaption>
        </figure>
      </section>
      <section className="about-section" aria-labelledby="about-path-title">
        <h2 id="about-path-title">{copy.path}</h2>
        <ol className="about-path" ref={pathRef} role="list">
          {copy.stages.map(([title, detail], index) => (
            <li key={title}>
              <span className="about-path-number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
              <div>
                <h3>{title}</h3>
                <p>{detail}</p>
                {index === 1 && hasCheckoutCase && (
                  <Link className="text-link" to="/work/checkout">{copy.checkoutEvidence}</Link>
                )}
                {index === 2 && <Link className="text-link" to="/lab">{copy.labEvidence}</Link>}
              </div>
            </li>
          ))}
        </ol>
      </section>
      <section id="experience" className="about-section">
        <h2>{t('about.experience.title')}</h2>
        <div>
          {info.professionalJourney.map(text => <MarkdownRenderer key={text} content={text} />)}
          {experiences.map(job => (
            <article key={job.id}>
              <div className="stack-label">{job.period}</div>
              <h3>{job.role} · {job.company}</h3>
              <p>{job.description}</p>
              <ul>{job.achievements?.map(item => <li key={item}>{item}</li>)}</ul>
            </article>
          ))}
          {!experiences.length && !isLoading && <p>{t('portfolio.job')}</p>}
          <article className="about-ownership">
            <h3>{copy.ownership}</h3>
            <p>{copy.commercial}</p>
          </article>
        </div>
      </section>
      {!!info.keyResults.length && <section id="key-results" className="about-section">
        <h2>{t('about.keyResults.title')}</h2>
        <div>{info.keyResults.map(item => <MarkdownRenderer key={item.summary} content={item.summary} />)}</div>
      </section>}
      <section id="skills" className="about-section">
        <h2>{copy.tools}</h2>
        <div>
          <p>{t('portfolio.method')}</p>
          {info.philosophy.map(text => <MarkdownRenderer key={text} content={text} />)}
          {info.toolbox.map(text => <MarkdownRenderer key={text} content={text} />)}
          <ul className="about-toolbox" role="list">
            {toolboxGroups.map((tools, index) => (
              <li key={copy.groups[index]}>
                <h3>{copy.groups[index]}</h3>
                <p>{tools.join(' · ')}</p>
              </li>
            ))}
          </ul>
          {skills.length > 0 && <p>{skills.map(skill => skill.title).join(' · ')}</p>}
        </div>
      </section>
      <section id="education" className="about-section">
        <h2>{t('about.education.title')}</h2>
        <div>
          {education.length ? education.map(item => (
            <article key={item.id}>
              <h3>{item.degree} · {item.school}</h3>
              <p>{item.year} {item.description}</p>
            </article>
          )) : <p>{t('portfolio.school')}</p>}
        </div>
      </section>
      {!!info.languages.length && <section className="about-section">
        <h2>{t('about.languages.title')}</h2>
        <p>{info.languages.map(item => [item.name, item.level].filter(Boolean).join(' · ')).join(' / ')}</p>
      </section>}
      <section className="about-section about-close" aria-labelledby="about-close-title">
        <div>
          <h2 id="about-close-title">{copy.ctaTitle}</h2>
          <p>{copy.ctaText}</p>
        </div>
        <Link className="action primary" to="/contact">{copy.ctaLabel}</Link>
      </section>
    </div>
  );
}
