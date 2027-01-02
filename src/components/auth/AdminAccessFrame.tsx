import { useEffect, type ReactNode } from 'react';
import { ArrowLeft, Lock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';
import { Brand } from '../PublicNavigation';
import { Feedback } from '../shared/Feedback';
import '../../styles/admin-access.css';

export function AdminAccessFrame({ title, children }: { title: string; children: ReactNode }) {
  const { language, t } = useLanguage();
  const documentTitle = title + ' | ' + t('portfolio.name');
  useEffect(() => {
    document.documentElement.lang = language === 'am' ? 'hy' : language;
    document.title = documentTitle;
  }, [language, documentTitle]);

  return <div className="admin-access">
    <header className="admin-access-header">
      <div><Brand />
        <Link className="btn btn-quiet" to="/"><ArrowLeft aria-hidden />{t('admin.login.backToPortfolio')}</Link>
      </div>
    </header>
    <main className="admin-access-main" id="admin-access-main">
      <section className="admin-access-panel" aria-labelledby="admin-access-title">
        <div className="admin-access-kicker"><Lock size={16} aria-hidden />{t('portfolio.adminAccess.eyebrow')}</div>
        {children}
      </section>
    </main>
  </div>;
}

export function AdminAccessStatus() {
  const { t } = useLanguage();
  const message = t('portfolio.adminAccess.checking');
  return <AdminAccessFrame title={message}>
    <h1 id="admin-access-title">{t('admin.login.title')}</h1>
    <Feedback notice={{ kind: 'loading', message }} />
  </AdminAccessFrame>;
}
