import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export function NotFoundPage() {
  const { t } = useLanguage();
  return (
    <div className="wrap page">
      <div className="kicker">404</div>
      <h1>{t('pages.notFound.title')}</h1>
      <Link className="text-link" to="/"><ArrowLeft size={16} />{t('pages.notFound.goHome')}</Link>
    </div>
  );
}
