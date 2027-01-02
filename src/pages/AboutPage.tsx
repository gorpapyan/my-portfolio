import { useEffect, useRef, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import type { PublicFeatureFlags } from '../lib/services/usePublicFeatureFlags';
import { useAboutPageData } from '../hooks/useAboutPageData';
import { useExperienceService } from '../lib/services/useExperienceService';
import { useEducationService } from '../lib/services/useEducationService';
import { ArrowDown, ArrowRight, Braces, Briefcase, Database, FlaskConical, MapPin, Monitor, Smartphone, X } from 'lucide-react';
import { ProfileContact, ProfilePortrait } from '../components/Profile';
import { CheckResult, CheckoutReplay } from '../components/CheckoutReplay';
import { ResumeButton } from '../components/ResumeButton';

import { getAboutCopy } from './aboutCopy';
import '../styles/about-page.css';

const toolboxGroups = [
  { icon: Monitor, tools: ['Playwright', 'TypeScript'], title: 'fixtureExample', detail: 'fixtureExampleText' },
  { icon: Braces, tools: ['Python / pytest', 'Zod', 'Postman', 'Kafka'], title: 'replayTitle', detail: 'checkout.decision' },
  { icon: Smartphone, tools: ['Swift / XCUITest', 'Mountebank'], title: 'serviceExample', detail: 'serviceExampleText' },
  { icon: Database, tools: ['SQL / PostgreSQL', 'CI/CD'], title: 'storedExample', detail: 'checkout.evidence' },
];

function ToolExample({ group }: { group: typeof toolboxGroups[number] }) {
  const { t } = useLanguage();
  const dialog = useRef<HTMLDialogElement>(null);
  const title = t('portfolio.' + group.title);
  return (
    <>
      <button className="text-link" type="button" aria-haspopup="dialog" onClick={event => {
        // Capture the invoker even on browsers that don't focus buttons on pointer clicks.
        event.currentTarget.focus({ preventScroll: true });
        dialog.current?.showModal();
      }}>
        {title}<ArrowRight size={16} aria-hidden />
      </button>
      <dialog ref={dialog} className="example-dialog" aria-labelledby={group.title} aria-describedby={group.detail}>
        <button type="button" aria-label={t('portfolio.dismissExample')} onClick={() => dialog.current?.close()}>
          <X aria-hidden />
        </button>
        <h3 id={group.title}>{title}</h3>
        <p id={group.detail}>{t('portfolio.' + group.detail)}</p>
      </dialog>
    </>
  );
}

function Toolbox() {
  const { language } = useLanguage();
  const copy = getAboutCopy(language);
  return (
    <ul className="about-toolbox" role="list">
      {toolboxGroups.map((group, i) => (
        <li key={group.title}>
          <h3><group.icon aria-hidden />{copy.groups[i]}</h3>
          <p>{copy.uses[i]}</p>
          <div className="tool-tags">{group.tools.map(tool => <span key={tool}>{tool}</span>)}</div>
          <ToolExample group={group} />
        </li>
      ))}
    </ul>
  );
}

function IsolationDemo() {
  const { t } = useLanguage();
  return (
    <article className="isolation-demo">
      <div className="kicker"><FlaskConical size={16} aria-hidden />{t('portfolio.demo')}</div>
      <h3>{t('portfolio.isolation.title')}</h3>
      <p>{t('portfolio.isolation.decision')}</p>
      <dl>
        <div><dt>{t('portfolio.sharedSlot')}</dt><dd><CheckResult pass={false} count={`1 / 2 ${t('portfolio.passed')}`} /></dd></div>
        <div><dt>{t('portfolio.ownSlot')}</dt><dd><CheckResult pass count={`2 / 2 ${t('portfolio.passed')}`} /></dd></div>
      </dl>
      <Link className="text-link" to="/work/isolation">{t('portfolio.read')}<ArrowRight size={16} aria-hidden /></Link>
    </article>
  );
}

export function AboutPage() {
  const { isLoading, error, isFeatureEnabled } = useOutletContext<PublicFeatureFlags>();
  const { language, t } = useLanguage();
  const copy = getAboutCopy(language);
  const showWork = isFeatureEnabled('work_section');
  const usePublishedContent = !isLoading && !error;
  const { languages, portraitUrl } = useAboutPageData(usePublishedContent);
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
  }, [isLoading]);

  const [duplicate, setDuplicate] = useState(true);
  const sections = [
    ['experience', t('about.experience.title')],
    ['skills', copy.tools],
    ['method', copy.path],
  ];
  const steps = ['risk', 'setup', 'assertion', 'result'];

  return (
    <>
      <div className="wrap page about-page">
        <section id="about" className="about-story" aria-labelledby="about-title">
          <div className="about-story-copy">
            <div className="kicker"><MapPin size={16} aria-hidden />{copy.location}</div>
            <h1 id="about-title">{t('portfolio.name')}<span aria-hidden>.</span></h1>
            <p className="role">{t('portfolio.role')}</p>
            <p>{copy.approach}</p>
            <p>{copy.home}</p>
            <div className="about-story-actions about-glass">
              <Link className="action primary" to={showWork ? '/work/checkout' : '/lab'}>
                {showWork ? copy.checkout : copy.labEvidence}
              </Link>
              <ResumeButton />
            </div>
            <small>{t('portfolio.englishPdf')}</small>
          </div>
          <ProfilePortrait url={portraitUrl} />
        </section>
        <nav className="about-index" aria-label={t('nav.about')}>
          {sections.map(([id, label], i) => (
            <a key={id} href={'#' + id}><span aria-hidden>0{i + 1}</span>{label}<ArrowDown size={18} aria-hidden /></a>
          ))}
        </nav>
        <section id="experience" className="about-section" aria-labelledby="about-experience-title" tabIndex={-1}>
          <h2 id="about-experience-title">{t('about.experience.title')}</h2>
          <div className="about-split">
            <div>
              {usePublishedContent ? <PublishedRoles /> : <BundledRole />}
              <ul className="about-contributions">
                {copy.contributions.map(([title, detail]) => (
                  <li key={title}><strong>{title}</strong><p>{detail}</p></li>
                ))}
              </ul>
              <article className="about-ownership">
                <div className="kicker">{copy.commercialLabel}</div>
                <h3>{copy.ownership}</h3>
                <p>{copy.commercial}</p>
              </article>
            </div>
            {showWork && <IsolationDemo />}
          </div>
        </section>
        <section id="skills" className="about-section" aria-labelledby="about-tools-title" tabIndex={-1}>
          <h2 id="about-tools-title">{copy.tools}</h2>
          <Toolbox />
        </section>
        <section id="method" className="about-section" aria-labelledby="about-path-title" tabIndex={-1}>
          <h2 id="about-path-title">{copy.path}</h2>
          <div className="about-split">
            <ol className="about-path" ref={pathRef} role="list">
              {steps.map((step, index) => (
                <li key={step}>
                  <span className="about-path-number" aria-hidden>0{index + 1}</span>
                  <div>
                    <h3>{t('portfolio.step.' + step)}</h3>
                    <p>{step === 'result' ? t(duplicate ? 'portfolio.retryDuplicate' : 'portfolio.retrySafe')
                      : t(`portfolio.step.${step}.text`)}</p>
                    {step === 'result' && <Link className="text-link" to="/lab">{copy.tryReplay}<ArrowRight size={16} aria-hidden /></Link>}
                  </div>
                </li>
              ))}
            </ol>
            <div>
              <div className="kicker"><FlaskConical size={16} aria-hidden />{t('portfolio.simulate')}</div>
              <CheckoutReplay duplicate={duplicate} onChange={setDuplicate} />
            </div>
          </div>
        </section>
        <div className="about-credentials">
          <section id="education" aria-labelledby="about-education-title">
            <h2 id="about-education-title">{t('about.education.title')}</h2>
            {usePublishedContent ? <PublishedEducation fallback={t('portfolio.school')} /> : <p>{t('portfolio.school')}</p>}
          </section>
          <section id="languages" aria-labelledby="about-languages-title">
            <h2 id="about-languages-title">{t('about.languages.title')}</h2>
            <dl>
              {(languages.length ? languages : copy.languages).map(({ name, level }) => (
                <div key={name}><dt>{name}</dt><dd>{level}</dd></div>
              ))}
            </dl>
          </section>
        </div>
      </div>
      <ProfileContact />
    </>
  );
}

function BundledRole() {
  const { t } = useLanguage();
  return (
    <>
      <div className="kicker"><Briefcase size={16} aria-hidden />Zealous Tech</div>
      <h3>{t('portfolio.role')}</h3>
      <p>{t('portfolio.startDate')}</p>
    </>
  );
}

function PublishedRoles() {
  const { experiences } = useExperienceService();
  if (!experiences.length) return <BundledRole />;
  return (
    <ul className="about-roles" role="list">
      {experiences.map(job => (
        <li key={job.id}>
          <h3>{job.role} · {job.company}</h3>
          <p className="stack-label">{job.period}</p>
        </li>
      ))}
    </ul>
  );
}

function PublishedEducation({ fallback }: { fallback: string }) {
  const { education } = useEducationService();
  if (!education.length) return <p>{fallback}</p>;
  return education.map(item => (
    <article key={item.id}>
      <h3>{item.degree}</h3>
      <p>{item.school}</p>
      {item.year && <p>{item.year}</p>}
    </article>
  ));
}
