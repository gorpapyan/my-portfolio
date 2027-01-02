import { ArrowUpRight, Check, Copy, Linkedin, Mail, MapPin, Phone } from 'lucide-react';
import { useRef, useState } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { ResumeButton } from '../../components/ResumeButton';
import { Button } from '../../components/shared/Button';
import { emailAddress, recruiterIntro } from './contactCopy';

export function ContactInfo() {
  const { language, t } = useLanguage();
  const emailText = useRef<HTMLSpanElement>(null);
  const [copyState, setCopyState] = useState<'copied' | 'manual'>();

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(emailAddress);
      setCopyState('copied');
    } catch {
      if (emailText.current) window.getSelection()?.selectAllChildren(emailText.current);
      setCopyState('manual');
    }
  }

  return <section className="contact-intro" aria-labelledby="contact-title">
    <h1 id="contact-title">{t('portfolio.getInTouch')}</h1>
    <p className="lede">{recruiterIntro[language]}</p>
    <p className="contact-location"><MapPin size={17} aria-hidden />{t('portfolio.place')} <span>· UTC+4</span></p>
    <a className="text-link contact-jump" href="#compose">{t('portfolio.contactFlow.compose')}</a>
    <div className="contact-channels">
      <div className="contact-channel contact-email">
        <a href={'mailto:' + emailAddress}><Mail size={18} aria-hidden />
          <span><small>{t('contact.email')}</small><span ref={emailText}>{emailAddress}</span></span>
        </a>
        <Button variant="secondary" onClick={() => void copyEmail()} aria-label={t('portfolio.contactFlow.copy')}>
          {copyState === 'copied' ? <Check aria-hidden /> : <Copy aria-hidden />}
          {t(copyState === 'copied' ? 'portfolio.copied' : 'portfolio.copy')}
        </Button>
      </div>
      <div role="status" className={copyState === 'manual' ? 'contact-copy-notice' : 'sr-only'}>
        {copyState && t(copyState === 'copied' ? 'portfolio.contactFlow.copied' : 'portfolio.contactFlow.manual')}
      </div>
      <a className="contact-channel" href="https://www.linkedin.com/in/gorpapyan/">
        <Linkedin size={18} aria-hidden /><span>{t('portfolio.contactFlow.linkedin')}</span>
        <ArrowUpRight size={16} aria-hidden />
      </a>
      <a className="contact-channel" href="tel:+37498500501">
        <Phone size={18} aria-hidden /><span>{t('contact.phoneValue')}</span>
        <ArrowUpRight size={16} aria-hidden />
      </a>
    </div>
    <ResumeButton />
  </section>;
}
