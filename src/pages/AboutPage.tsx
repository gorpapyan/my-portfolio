import { useOutletContext } from 'react-router-dom';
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
  const { t } = useLanguage();
  const portrait = import.meta.env.BASE_URL + 'portrait.jpg';

  return (
    <div className="wrap page profile">
      <section id="about" className="bio">
        <img src={portraitUrl || portrait} alt={t('portfolio.name')} width={240} height={272}
          onError={e => { if (!e.currentTarget.src.endsWith(portrait)) e.currentTarget.src = portrait; }} />
        <div>
          <div className="kicker">{t('nav.about')}</div>
          <h1>{t('portfolio.name')}</h1>
          <p className="lede">{t('portfolio.bio')}</p>
          <ResumeButton />
        </div>
      </section>
      <section id="experience">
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
      {!!info.keyResults.length && <section id="key-results">
        <h2>{t('about.keyResults.title')}</h2>
        <div>{info.keyResults.map(item => <MarkdownRenderer key={item.summary} content={item.summary} />)}</div>
      </section>}
      <section id="skills">
        <h2>{t('about.skills.title')}</h2>
        <div>
          <p>{t('portfolio.method')}</p>
          {info.philosophy.map(text => <MarkdownRenderer key={text} content={text} />)}
          {info.toolbox.map(text => <MarkdownRenderer key={text} content={text} />)}
          <p>{skills.map(skill => skill.title).join(' · ')}</p>
        </div>
      </section>
      <section id="education">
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
      {!!info.languages.length && <section>
        <h2>{t('about.languages.title')}</h2>
        <p>{info.languages.map(item => [item.name, item.level].filter(Boolean).join(' · ')).join(' / ')}</p>
      </section>}
    </div>
  );
}
