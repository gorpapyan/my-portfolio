import { ContactForm } from './ContactForm';
import { ContactInfo } from './ContactInfo';
import { useLanguage } from '../../context/LanguageContext';

export function ContactPage() {
  const { t } = useLanguage();
  return (
    <div className="wrap page">
      <h1>{t('portfolio.getInTouch')}</h1>
      <p className="lede">{t('portfolio.contactIntro')}</p>
      <div className="grid items-start gap-[var(--space-32)] md:grid-cols-2">
        <ContactInfo />
        <ContactForm />
      </div>
    </div>
  );
}
