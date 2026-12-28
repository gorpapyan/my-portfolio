import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export function Footer() {
  const { t } = useLanguage();
  return (
    <footer className="foot">
      <div className="wrap">
        <span>© {new Date().getFullYear()} {t('portfolio.name')} · {t('portfolio.place')}</span>
        <a href="https://github.com/gorpapyan">GitHub <ArrowUpRight size={16} /></a>
        <a href="https://www.linkedin.com/in/gorpapyan/">LinkedIn <ArrowUpRight size={16} /></a>
        <Link to="/contact">{t('nav.contact')} <ArrowUpRight size={16} /></Link>
      </div>
    </footer>
  );
}
