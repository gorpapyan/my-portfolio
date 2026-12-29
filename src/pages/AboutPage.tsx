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
  const { isLoading, error } = useOutletContext<PublicFeatureFlags>();
  return isLoading || error ? <Profile /> : <PublishedProfile />;
}

function PublishedProfile() {
  const { aboutContent: info, portraitUrl } = useAboutPageData();
  const { experiences, isLoading } = useExperienceService();
  const { education } = useEducationService();
  const { skills } = useSkillService();
  return <Profile {...{ info, portraitUrl, experiences, education, skills, isLoading }} />;
}

type ProfileProps = {
  info?: AboutContent;
  portraitUrl?: string | null;
  experiences?: Experience[];
  education?: Education[];
  skills?: Skill[];
  isLoading?: boolean;
};

function Profile({
  info = { professionalJourney: [], keyResults: [], philosophy: [], toolbox: [], languages: [] },
  portraitUrl, experiences = [], education = [], skills = [], isLoading = false,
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
          <p className="lede">{t('portfolio.bio')}</p>
          <p>{copy.story}</p>
          <p>{copy.focus}</p>
          <ResumeButton />
        </div>
        <figure className="about-portrait">
          <img src={portraitUrl || portrait} alt={t('portfolio.name')} width={240} height={272}
            onError={e => { if (!e.currentTarget.src.endsWith(portrait)) e.currentTarget.src = portrait; }} />
          <figcaption>{copy.location}</figcaption>
        </figure>
      </section>
      <section className="about-section" aria-labelledby="about-path-title">
        <h2 id="about-path-title">{copy.path}</h2>
        <ol className="about-path" role="list">
          {copy.stages.map(([title, detail], index) => (
            <li key={title}>
              <span className="about-path-number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
              <div>
                <h3>{title}</h3>
                <p>{detail}</p>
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
