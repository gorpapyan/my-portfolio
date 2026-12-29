import { Mail, Phone, MapPin, Linkedin } from 'lucide-react';
import { Card } from '../../components/shared/Card';
import { useLanguage } from '../../context/LanguageContext';
import { TranslationText } from '../../components/shared/TranslationText';

interface ContactDetail {
  icon: typeof Mail;
  label: string;
  value: string;
  href?: string;
}

export function ContactInfo() {
  const { t } = useLanguage();

  const contactDetails: ContactDetail[] = [
    {
      icon: Mail,
      label: t('contact.email'),
      value: 'gorpapyan2@gmail.com',
      href: 'mailto:gorpapyan2@gmail.com'
    },
    {
      icon: Linkedin,
      label: 'LinkedIn',
      value: 'linkedin.com/in/gorpapyan',
      href: 'https://www.linkedin.com/in/gorpapyan/'
    },
    {
      icon: Phone,
      label: t('contact.phone'),
      value: t('contact.phoneValue'),
      href: 'tel:+37498500501'
    },
    {
      icon: MapPin,
      label: t('contact.location'),
      value: t('portfolio.place')
    }
  ];

  return (
    <Card className="stack [--stack-space:var(--space-24)]">
      <h2 className="text-[length:var(--font-500)] font-semibold text-[var(--text)]">
        <TranslationText translationKey="portfolio.details" as="span" shimmerWidth="150px" />
      </h2>
      <div className="stack [--stack-space:var(--space-24)]">
        {contactDetails.map(({ icon: Icon, label, value, href }) => (
          <div key={label} className="flex items-start gap-[var(--space-16)]">
            <div className="icon-circle">
              <Icon aria-hidden="true" className="h-[var(--space-16)] w-[var(--space-16)] text-accent" />
            </div>
            <div className="min-w-0">
              <div className="text-[length:var(--font-100)] text-[var(--text-muted)]">{label}</div>
              {href ? (
                <a
                  href={href}
                  className="inline-flex min-h-[var(--size-tap)] items-center text-[var(--text)] underline underline-offset-4 hover:text-accent transition-colors"
                >
                  {value}
                </a>
              ) : (
                <div className="text-[var(--text)]">{value}</div>
              )}
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
