import { useEffect, useRef, useState, type FormEvent } from 'react';
import { CheckCircle, RotateCw, Send } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useContactService } from '../../lib/services/useContactService';
import { contactFormSchema, type ContactFormData } from '../../lib/schemas/contactSchema';
import { Button } from '../../components/shared/Button';
import { Field } from '../../components/shared/Field';
import { Feedback, type Notice } from '../../components/shared/Feedback';
import { deliverContact, editContactDraft, resetContactDraft, useContactDraft } from './contactDelivery';
import { emailAddress } from './contactCopy';

type Errors = Partial<Record<keyof ContactFormData, { key: string; limit?: number }>>;

export function ContactForm() {
  const { language, t } = useLanguage();
  const { createSubmission } = useContactService();
  const { draft, phase } = useContactDraft();
  const [errors, setErrors] = useState<Errors>({});
  const [validation, setValidation] = useState(false);
  const [confirmation, setConfirmation] = useState<ContactFormData>();
  const form = useRef<HTMLFormElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const cancel = useRef<HTMLButtonElement>(null);
  const submit = useRef<HTMLButtonElement>(null);
  const focusInvalid = useRef(false);
  const focusResult = useRef(false);
  const busy = phase === 'sending';
  const sent = phase === 'sent';
  const uncertain = phase === 'uncertain';
  const rejected = phase === 'rejected';
  const hasDraft = Object.values(draft).some(Boolean);
  const format = new Intl.NumberFormat(language === 'am' ? 'hy' : language);

  useEffect(() => {
    if (focusInvalid.current) {
      focusInvalid.current = false;
      const field = form.current?.querySelector<HTMLElement>('[aria-invalid="true"]');
      if (!field) return;
      field.focus({ preventScroll: true });
      const box = field.getBoundingClientRect();
      const { scrollMarginBlockStart, scrollMarginBlockEnd } = getComputedStyle(field);
      if (box.top < parseFloat(scrollMarginBlockStart) || box.bottom > innerHeight - parseFloat(scrollMarginBlockEnd)) {
        // The viewport can contain the field even while the sticky header covers it.
        field.scrollIntoView({ block: 'start', inline: 'nearest', behavior: 'instant' });
      }
    }
  }, [errors]);

  useEffect(() => {
    if (confirmation) cancel.current?.focus();
  }, [confirmation]);

  useEffect(() => {
    if (sent && focusResult.current) {
      focusResult.current = false;
      title.current?.focus();
    }
  }, [sent]);

  function edit(field: keyof ContactFormData, value: string) {
    editContactDraft(field, value);
    if (errors[field]) setErrors(previous => ({ ...previous, [field]: undefined }));
    setValidation(false);
    setConfirmation(undefined);
  }

  function error(field: keyof ContactFormData) {
    const issue = errors[field];
    return issue ? t(issue.key) + (issue.limit === undefined ? '' : ' ' + format.format(issue.limit)) : undefined;
  }

  function send(data: ContactFormData) {
    setConfirmation(undefined);
    focusResult.current = true;
    void deliverContact(data, validated => createSubmission({ ...validated, status: 'new' }));
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || sent || confirmation) return;
    const values = new FormData(event.currentTarget);
    const result = contactFormSchema.safeParse({
      from_name: String(values.get('from_name') ?? '').trim(),
      from_email: String(values.get('from_email') ?? '').trim(),
      message: String(values.get('message') ?? '').trim(),
    });
    if (!result.success) {
      const next: Errors = {};
      for (const issue of result.error.issues) {
        const field = issue.path[0] as keyof ContactFormData;
        next[field] = issue.code === 'too_big'
          ? { key: 'controls.limit', limit: Number(issue.maximum) }
          : { key: field === 'from_email' ? 'controls.email' : 'controls.' + field };
      }
      focusInvalid.current = true;
      setErrors(next);
      setValidation(true);
      return;
    }
    setErrors({});
    setValidation(false);
    if (uncertain) setConfirmation(result.data);
    else send(result.data);
  }

  function reset() {
    setErrors({});
    setValidation(false);
    setConfirmation(undefined);
    resetContactDraft();
    requestAnimationFrame(() => form.current?.querySelector('input')?.focus());
  }

  const notice: Notice | null = busy ? { kind: 'loading', message: t('contact.sending') }
    : sent ? { kind: 'success', message: t('contact.successMessage') }
    : validation ? { kind: 'error', message: t('contact.validationError') }
    : uncertain ? { kind: 'warning', message: t('controls.uncertain') }
    : rejected ? { kind: 'error', message: t('portfolio.contactFlow.rejected') } : null;

  return <section className="contact-compose" id="compose" tabIndex={-1} aria-labelledby="compose-title">
    {sent && <CheckCircle className="contact-sent-icon" size={32} aria-hidden />}
    <h2 id="compose-title" tabIndex={-1} ref={title}>{t(sent ? 'portfolio.contactFlow.sent' : 'portfolio.contactFlow.compose')}</h2>
    <form ref={form} className="control-form contact-form" noValidate onSubmit={onSubmit}>
      <div className="contact-fields" hidden={sent}>
        <Field label={t('contact.name')} id="from_name" name="from_name" autoComplete="name"
          required readOnly={busy} maxLength={100} error={error('from_name')} value={draft.from_name}
          onChange={event => edit('from_name', event.currentTarget.value)} />
        <Field label={t('contact.email')} id="from_email" name="from_email" autoComplete="email"
          type="email" inputMode="email" autoCapitalize="off" spellCheck={false} required readOnly={busy}
          maxLength={255} error={error('from_email')} value={draft.from_email}
          onChange={event => edit('from_email', event.currentTarget.value)} />
        <Field label={t('contact.message')} id="message" name="message" as="textarea" rows={4}
          required readOnly={busy} minLength={10} maxLength={2000} error={error('message')} value={draft.message}
          hint={errors.message ? undefined : <span className="contact-message-hint">
            <span>{t('portfolio.contactFlow.minimum')}</span>
            <span aria-hidden>{format.format(draft.message.length)} / {format.format(2000)}</span>
          </span>}
          onChange={event => edit('message', event.currentTarget.value)} />
        <Button ref={submit} className="contact-submit" type="submit" busy={busy}
          busyLabel={t('contact.sending')} disabled={!!confirmation}>
          {rejected || uncertain ? <RotateCw aria-hidden /> : <Send aria-hidden />}
          {t(uncertain ? 'controls.resend' : rejected ? 'controls.retry' : 'contact.sendMessage')}
        </Button>
      </div>
      <Feedback notice={notice} />
      {confirmation && <div className="contact-confirm" role="group" aria-label={t('portfolio.contactFlow.confirm')}>
        <p>{t('portfolio.contactFlow.confirm')}</p>
        <Button ref={cancel} variant="secondary" onClick={() => {
          setConfirmation(undefined);
          requestAnimationFrame(() => submit.current?.focus());
        }}>{t('controls.cancel')}</Button>
        <Button onClick={() => send(confirmation)}>{t('portfolio.contactFlow.confirmSend')}</Button>
      </div>}
      {sent ? <Button variant="secondary" onClick={reset}>{t('portfolio.contactFlow.another')}</Button> : <>
        {(uncertain || rejected) && <a className="text-link" href={'mailto:' + emailAddress}>
          {t('portfolio.contactFlow.direct')}
        </a>}
        <div className="contact-draft">
          <p>{t('portfolio.contactFlow.draft')}</p>
          {hasDraft && !busy && <Button variant="quiet" onClick={reset}>{t('portfolio.contactFlow.clear')}</Button>}
        </div>
      </>}
    </form>
  </section>;
}
