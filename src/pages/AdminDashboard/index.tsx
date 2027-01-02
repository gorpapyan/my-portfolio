import { Feedback } from '../../components/shared/Feedback';
import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { LayoutDashboard, LogOut, ArrowUpRight, FileText, Briefcase, GraduationCap, Code2, Cpu, Languages, User, FolderOpen, Flag, Menu, X, Layers, FileCheck } from 'lucide-react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { Brand } from '../../components/PublicNavigation';
import { Button } from '../../components/shared/Button';
import { useAdminBlogPosts } from '../../lib/services/usePublicBlogPosts';
import { useProjectService } from '../../lib/services/useProjectService';
import { studies } from '../../content/studies';
import '../../styles/admin-dashboard.css';

type AdminSection = 'overview' | 'cases' | 'blog' | 'projects' | 'translations' | 'experiences' | 'education' | 'skills' | 'feature-flags' | 'about' | 'technologies';

const BlogAdmin = lazy(() => import('./BlogAdmin').then((module) => ({ default: module.BlogAdmin })));
const ProjectAdmin = lazy(() => import('./ProjectAdmin').then((module) => ({ default: module.ProjectAdmin })));
const TranslationManager = lazy(() => import('./TranslationManager').then((module) => ({ default: module.TranslationManager })));
const ExperienceAdmin = lazy(() => import('./ExperienceAdmin').then((module) => ({ default: module.ExperienceAdmin })));
const EducationAdmin = lazy(() => import('./EducationAdmin').then((module) => ({ default: module.EducationAdmin })));
const SkillsAdmin = lazy(() => import('./SkillsAdmin').then((module) => ({ default: module.SkillsAdmin })));
const FeatureFlagAdmin = lazy(() => import('./FeatureFlagAdmin').then((module) => ({ default: module.FeatureFlagAdmin })));
const AboutContentAdmin = lazy(() => import('./AboutContentAdmin').then((module) => ({ default: module.AboutContentAdmin })));
const TechnologyAdmin = lazy(() => import('./TechnologyAdmin').then((module) => ({ default: module.TechnologyAdmin })));

const sectionPreloaders: Partial<Record<AdminSection, () => Promise<unknown>>> = {
  blog: () => import('./BlogAdmin'),
  projects: () => import('./ProjectAdmin'),
  translations: () => import('./TranslationManager'),
  about: () => import('./AboutContentAdmin'),
  experiences: () => import('./ExperienceAdmin'),
  education: () => import('./EducationAdmin'),
  skills: () => import('./SkillsAdmin'),
  'feature-flags': () => import('./FeatureFlagAdmin'),
  technologies: () => import('./TechnologyAdmin')
};

const sections = [
  { id: 'overview', labelKey: 'portfolio.dashboard.overview', icon: LayoutDashboard },
  { id: 'blog', labelKey: 'portfolio.dashboard.articles', icon: FileText },
  { id: 'projects', labelKey: 'admin.dashboard.section.projects', icon: FolderOpen },
  { id: 'cases', labelKey: 'portfolio.workTitle', icon: Layers },
  { id: 'about', labelKey: 'admin.dashboard.section.about', icon: User },
  { id: 'experiences', labelKey: 'admin.dashboard.section.experiences', icon: Briefcase },
  { id: 'education', labelKey: 'admin.dashboard.section.education', icon: GraduationCap },
  { id: 'skills', labelKey: 'admin.dashboard.section.skills', icon: Code2 },
  { id: 'technologies', labelKey: 'technologies.title', icon: Cpu },
  { id: 'translations', labelKey: 'admin.dashboard.section.translations', icon: Languages },
  { id: 'feature-flags', labelKey: 'admin.dashboard.section.featureFlags', icon: Flag },
] as const;

function Overview() {
  const { t } = useLanguage();
  const articles = useAdminBlogPosts();
  const projects = useProjectService();
  const metrics = [
    { id: 'blog', label: 'portfolio.dashboard.articles', count: articles.blogPosts.length,
      loading: articles.isLoading, error: articles.error },
    { id: 'projects', label: 'admin.dashboard.section.projects', count: projects.projects.length,
      loading: projects.isLoading, error: projects.error },
    { id: 'cases', label: 'portfolio.workTitle', count: studies.length, loading: false, error: null },
  ];
  return <>
    <div className="admin-metrics">
      {metrics.map(metric => <Link className="admin-metric" key={metric.id} to={'?section=' + metric.id}>
        <span>{t(metric.label)} <ArrowUpRight aria-hidden size={16} /></span>
        <strong>{metric.error ? t('controls.loadError') : metric.loading ? t('controls.loading') : metric.count}</strong>
      </Link>)}
    </div>
    <section className="admin-overview-recent">
      <h2>{t('portfolio.dashboard.recent')}</h2>
      {articles.error ? <>
        <Feedback notice={{ kind: 'error', message: t('controls.loadError') }} />
        <Button variant="secondary" onClick={() => void articles.refreshBlogPosts()}>{t('controls.retry')}</Button>
      </> : articles.isLoading ? <Feedback notice={{ kind: 'loading', message: t('controls.loading') }} />
        : articles.blogPosts.length ? <ul className="admin-records">{articles.blogPosts.slice(0, 5).map(post => (
          <li key={post.id}><Link className="admin-recent-link" to={'?'+new URLSearchParams({ section: 'blog', query: post.slug })}>
            <span>{post.title}</span><span>{t(post.published ? 'admin.blog.status.published' : 'admin.blog.status.draft')}</span>
          </Link></li>
        ))}</ul> : <p>{t('portfolio.dashboard.empty')}</p>}
    </section>
  </>;
}

function Cases() {
  const { t } = useLanguage();
  return <ul className="admin-records">{studies.map(study => (
    <li key={study.id} className="admin-record">
      <div><h2>{t('portfolio.' + study.id + '.title')}</h2><p>{study.stack}</p></div>
      <Link className="btn btn-secondary" to={'/work/' + study.id}>{t('portfolio.reading.case')}<ArrowUpRight aria-hidden /></Link>
    </li>
  ))}</ul>;
}

export function AdminDashboard() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const active = sections.find(section => section.id === params.get('section')) ?? sections[0];
  const activeSection: AdminSection = active.id;
  const { user, signOut } = useAuth();
  const { t, language } = useLanguage();
  const [leaving, setLeaving] = useState(false);
  const [logoutFailed, setLogoutFailed] = useState(false);
  const drawer = useRef<HTMLDialogElement>(null);
  const menu = useRef<HTMLButtonElement>(null);
  const main = useRef<HTMLElement>(null);
  const previous = useRef(activeSection);

  useEffect(() => {
    document.documentElement.lang = language === 'am' ? 'hy' : language;
  }, [language]);

  useEffect(() => {
    if (previous.current !== activeSection) {
      previous.current = activeSection;
      main.current?.focus({ preventScroll: true });
    }
  }, [activeSection]);

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 1101px)');
    const closeOnDesktop = () => {
      if (desktop.matches && drawer.current?.open) {
        drawer.current.close();
        main.current?.focus({ preventScroll: true });
      }
    };
    desktop.addEventListener('change', closeOnDesktop);
    return () => desktop.removeEventListener('change', closeOnDesktop);
  }, []);

  function dismiss() {
    drawer.current?.close();
    menu.current?.focus({ preventScroll: true });
  }

  async function logout() {
    if (leaving) return;
    setLeaving(true);
    setLogoutFailed(false);
    try { await signOut(); }
    catch { setLogoutFailed(true); }
    finally { setLeaving(false); }
  }

  function links(inDrawer = false) {
    return <nav aria-label={t('portfolio.dashboard.areas')}>
      {sections.map(({ id, labelKey, icon: Icon }) => <Link key={id}
        to={id === 'overview' ? '?' : '?section=' + id}
        aria-current={activeSection === id ? 'page' : undefined}
        onClick={inDrawer ? dismiss : undefined}
        onPointerEnter={() => { void sectionPreloaders[id]?.().catch(() => undefined); }}
        onFocus={() => { void sectionPreloaders[id]?.().catch(() => undefined); }}>
        <Icon size={17} aria-hidden />{t(labelKey)}
      </Link>)}
      <Link to="/admin" onClick={inDrawer ? dismiss : undefined}>
        <FileCheck size={17} aria-hidden />{t('portfolio.dashboard.document')}
      </Link>
    </nav>;
  }

  const back = () => navigate('?');
  const content = (() => {
    switch (activeSection) {
      case 'overview': return <Overview />;
      case 'blog': return <BlogAdmin key={params.get('query') ?? ''} initialQuery={params.get('query') ?? ''} />;
      case 'projects': return <ProjectAdmin onClose={back} />;
      case 'cases': return <Cases />;
      case 'translations': return <TranslationManager />;
      case 'about': return <AboutContentAdmin />;
      case 'experiences': return <ExperienceAdmin onClose={back} />;
      case 'education': return <EducationAdmin onClose={back} />;
      case 'skills': return <SkillsAdmin onClose={back} />;
      case 'technologies': return <TechnologyAdmin onClose={back} />;
      case 'feature-flags': return <FeatureFlagAdmin />;
    }
  })();
  return <div className="admin-workspace control-section">
    <header className="admin-workspace-header">
      <Button ref={menu} className="admin-menu-button" variant="secondary"
        aria-haspopup="dialog" aria-controls="admin-drawer" onClick={() => drawer.current?.showModal()}>
        <Menu aria-hidden />{t('portfolio.dashboard.areas')}
      </Button>
      <Brand />
      <div className="admin-account">
        <Link className="btn btn-quiet" to="/">{t('admin.login.backToPortfolio')} <ArrowUpRight aria-hidden /></Link>
        <Button variant="quiet" busy={leaving} onClick={() => void logout()}><LogOut aria-hidden />{t('admin.common.logout')}</Button>
      </div>
    </header>
    <dialog id="admin-drawer" className="admin-drawer" ref={drawer} aria-labelledby="admin-drawer-title"
      onCancel={event => { event.preventDefault(); dismiss(); }}>
      <div className="admin-section-heading">
        <h2 id="admin-drawer-title">{t('portfolio.dashboard.areas')}</h2>
        <Button variant="secondary" aria-label={t('nav.close')} onClick={dismiss}><X aria-hidden /></Button>
      </div>
      {links(true)}
    </dialog>
    <div className="admin-workspace-layout">
      <aside className="admin-sidebar">{links()}</aside>
      <main className="admin-workspace-main" ref={main} tabIndex={-1}>
        <div className="admin-section-heading">
          <div><h1>{t(activeSection === 'overview' ? 'admin.dashboard.title' : active.labelKey)}</h1>
            {activeSection === 'overview' && user?.email && <p>{user.email}</p>}
          </div>
        </div>
        <Feedback notice={logoutFailed ? { kind: 'error', message: t('portfolio.dashboard.logoutError') } : null} />
        <Suspense fallback={<Feedback notice={{ kind: 'loading', message: t('controls.loading') }} />}>
          {content}
        </Suspense>
      </main>
    </div>
  </div>;
}
