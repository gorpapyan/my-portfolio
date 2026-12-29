import { ContactForm } from './ContactForm';
import { ContactInfo } from './ContactInfo';
import { recruiterIntro } from './contactCopy';
import { useLanguage } from '../../context/LanguageContext';

export function ContactPage() {
  const { t, language } = useLanguage();
  return (
    <div className="wrap page">
      <h1>{t('portfolio.getInTouch')}</h1>
      <p className="lede">{recruiterIntro[language]}</p>
      <div className="grid items-start gap-[var(--space-32)] md:grid-cols-2">
        <ContactInfo />
        <ContactForm />
      </div>
    </div>
  );
}
