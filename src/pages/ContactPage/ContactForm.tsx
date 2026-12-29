import { useState, useEffect, useRef } from 'react';
import { Send } from 'lucide-react';
import { Card } from '../../components/shared/Card';
import emailjs from '@emailjs/browser';
import { useLanguage } from '../../context/LanguageContext';
import { useContactService } from '../../lib/services/useContactService';
import { contactFormSchema } from '../../lib/schemas/contactSchema';
import { mapZodErrors } from '../../lib/utils/zodErrorHandler';

interface FormField {
  id: string;
  label: string;
  type: string;
  isTextArea?: boolean;
}

export function ContactForm() {
  const [feedback, setFeedback] = useState<{ kind: 'success' | 'error'; message: string } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const { t } = useLanguage();
  const contactService = useContactService();

  // Create a ref to the form
  const formRef = useRef<HTMLFormElement | null>(null);

  useEffect(() => {
    formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [errors]);

  // Initialize EmailJS inside the component
  useEffect(() => {
    emailjs.init('jAUnep12KdGWp6a-W');
  }, []);

  const formFields: FormField[] = [
    { id: 'from_name', label: t('contact.name'), type: 'text' },
    { id: 'from_email', label: t('contact.email'), type: 'email' },
    { id: 'message', label: t('contact.message'), type: 'text', isTextArea: true },
  ];

  const sendEmail = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrors({});
    setFeedback(null);

    const formData = new FormData(e.currentTarget);
    const contactData = {
      from_name: formData.get('from_name') as string,
      from_email: formData.get('from_email') as string,
      message: formData.get('message') as string,
    };

    try {
      // Validate form data
      const validatedData = contactFormSchema.parse(contactData);

      // Send email via EmailJS
      const emailResult = await emailjs.sendForm(
        'service_cphipqq',
        'template_nfqpjze',
        e.currentTarget,
        'jAUnep12KdGWp6a-W'
      );

      // Log to Supabase (continue even if this fails)
      try {
        await contactService.createSubmission({
          from_name: validatedData.from_name,
          from_email: validatedData.from_email,
          message: validatedData.message,
          status: 'new'
        });
      } catch (dbError) {
        console.warn('Failed to log contact submission to database:', dbError);
        // Continue with success flow even if DB logging fails
      }

      if (emailResult.text === 'OK') {
        setFeedback({ kind: 'success', message: t('contact.successMessage') });
        // Reset the form using the ref
        formRef.current?.reset();
      } else {
        throw new Error('Failed to send email');
      }
    } catch (error) {
      console.error('Failed to send email:', error);

      const fieldErrors = mapZodErrors(error);
      if (Object.keys(fieldErrors).length > 0) {
        // Zod validation error
        setErrors(fieldErrors);
        setFeedback({ kind: 'error', message: t('contact.validationError') });
      } else {
        setFeedback({ kind: 'error', message: t('contact.errorMessage') });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <Card>
        <form ref={formRef} className="stack contact-form" style={{ ['--stack-space' as string]: 'var(--space-16)' }} onSubmit={sendEmail} aria-busy={isSubmitting}>
          {formFields.map(({ id, label, type, isTextArea }) => (
            <div key={id}>
              <label htmlFor={id} className="form-label">
                {label}
              </label>
              {isTextArea ? (
                <textarea
                  id={id}
                  name={id}
                  rows={4}
                  required
                  readOnly={isSubmitting}
                  aria-invalid={errors[id] ? true : undefined}
                  aria-describedby={errors[id] ? `${id}-error` : undefined}
                  className="field"
                />
              ) : (
                <input
                  type={type}
                  id={id}
                  name={id}
                  required
                  readOnly={isSubmitting}
                  aria-invalid={errors[id] ? true : undefined}
                  aria-describedby={errors[id] ? `${id}-error` : undefined}
                  className="field"
                />
              )}
              {errors[id] && (
                <p id={`${id}-error`} className="contact-form__error text-[length:var(--font-200)] mt-[var(--space-4)]">{errors[id]}</p>
              )}
            </div>
          ))}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full inline-flex items-center justify-center gap-[var(--space-8)] bg-accent 
                     text-black px-[var(--space-24)] py-[var(--space-12)] min-h-[var(--size-tap)] rounded-[var(--radius-md)] text-[length:var(--font-200)] font-medium hover:bg-accent-strong 
                     transition-colors duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Send className="h-5 w-5" />
            {isSubmitting ? t('contact.sending') : t('contact.sendMessage')}
          </button>
          <div role="status">{feedback?.kind === 'success' ? feedback.message : ''}</div>
          <div role="alert" className="contact-form__error">
            {feedback?.kind === 'error' ? feedback.message : ''}
          </div>
        </form>
      </Card>
    </>
  );
}
