import { ChevronDown, Globe } from 'lucide-react';
import { useLanguage, type Language } from '../../context/LanguageContext';

const codes = { en: 'EN', am: 'ՀԱՅ', ru: 'РУ' };

export function LanguagePicker() {
  const { language, setLanguage, t } = useLanguage();
  return (
    <label className="site-language">
      <Globe aria-hidden size={18} />
      <span aria-hidden>{codes[language]}</span>
      <ChevronDown aria-hidden size={16} />
      <select value={language} aria-label={t('language')}
        onChange={event => setLanguage(event.target.value as Language)}>
        <option value="en" lang="en">English</option>
        <option value="am" lang="hy">Հայերեն</option>
        <option value="ru" lang="ru">Русский</option>
      </select>
    </label>
  );
}
