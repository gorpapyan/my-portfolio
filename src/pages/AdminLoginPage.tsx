import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff, ShieldOff, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { AdminAccessFrame, AdminAccessStatus } from '../components/auth/AdminAccessFrame';
import { adminDestination, type AdminAccessReason } from '../components/auth/adminAccess';
import { Button, IconButton } from '../components/shared/Button';
import { Field } from '../components/shared/Field';
import { Feedback, type Notice } from '../components/shared/Feedback';

type Fields = { email?: string; password?: string };
type Failure = 'rejected' | 'unavailable';

function isUnavailable(error: unknown) {
  if (!error || typeof error !== 'object') return false;
  const { name, status } = error as { name?: string; status?: number };
  return name === 'AuthRetryableFetchError' || status === 429 || (typeof status === 'number' && status >= 500);
}

export function AdminLoginPage() {
  const { user, signIn, isAdmin, isLoading } = useAuth();
  const { t } = useLanguage();
  const { state } = useLocation();
  const entry = state as { destination?: unknown; reason?: AdminAccessReason } | null;
  const returnTo = adminDestination(entry?.destination);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [capsLock, setCapsLock] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [switchAccount, setSwitchAccount] = useState(false);
  const [fields, setFields] = useState<Fields>({});
  const [failure, setFailure] = useState<Failure>();
  const form = useRef<HTMLFormElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const pending = useRef(false);
  const invalid = useRef(false);
  const focusEmail = useRef(false);
  const restricted = !!user && !isAdmin && !switchAccount && !isSubmitting;

  useEffect(() => {
    if (!invalid.current) return;
    invalid.current = false;
    const field = form.current?.querySelector<HTMLElement>('[aria-invalid="true"]');
    field?.focus({ preventScroll: true });
    field?.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  }, [fields]);

  useEffect(() => {
    if (restricted) title.current?.focus();
    else if (focusEmail.current && !isLoading) {
      focusEmail.current = false;
      form.current?.querySelector<HTMLInputElement>('#email')?.focus();
    }
  }, [restricted, isLoading]);

  function readCapsLock(event: KeyboardEvent<HTMLInputElement>) {
    setCapsLock(event.getModifierState('CapsLock'));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending.current || isLoading) return;
    const emailInput = event.currentTarget.elements.namedItem('email') as HTMLInputElement;
    const passwordInput = event.currentTarget.elements.namedItem('password') as HTMLInputElement;
    const value = emailInput.value.trim();
    const secret = passwordInput.value;
    const issues: Fields = {
      email: !value ? 'portfolio.adminAccess.emailRequired' : emailInput.validity.valid ? undefined : 'controls.email',
      password: secret ? undefined : 'controls.password',
    };
    setFields(issues);
    setFailure(undefined);
    if (issues.email || issues.password) {
      invalid.current = true;
      return;
    }

    pending.current = true;
    setShowPassword(false);
    setCapsLock(false);
    setIsSubmitting(true);
    try {
      await signIn(value, secret);
      setPassword('');
      setSwitchAccount(false);
    } catch (error) {
      setFailure(isUnavailable(error) ? 'unavailable' : 'rejected');
    } finally {
      pending.current = false;
      setIsSubmitting(false);
    }
  }

  if (!isSubmitting && isLoading) return <AdminAccessStatus />;
  if (user && isAdmin && !isLoading) return <Navigate to={returnTo} replace />;

  if (restricted) {
    const heading = t('portfolio.adminAccess.restricted');
    return <AdminAccessFrame title={heading}>
      <ShieldOff className="admin-access-symbol" size={32} aria-hidden />
      <h1 id="admin-access-title" tabIndex={-1} ref={title}>{heading}</h1>
      <p>{t('portfolio.adminAccess.restrictedDetail')}</p>
      <Button onClick={() => {
        setEmail('');
        setPassword('');
        setShowPassword(false);
        setFields({});
        setFailure(undefined);
        focusEmail.current = true;
        setSwitchAccount(true);
      }}><User aria-hidden />{t('portfolio.adminAccess.switch')}</Button>
    </AdminAccessFrame>;
  }

  const busy = isSubmitting || isLoading;
  const notice: Notice | null = failure === 'rejected' ? { kind: 'error', message: t('controls.loginError') }
    : failure === 'unavailable' ? { kind: 'warning', message: t('portfolio.adminAccess.unavailable') }
    : busy ? { kind: 'loading', message: t('admin.login.signingIn') }
    : entry?.reason === 'ended' ? { kind: 'warning', message: t('portfolio.adminAccess.ended') }
    : null;
  const heading = t('admin.login.signIn');
  return <AdminAccessFrame title={heading}>
    <h1 id="admin-access-title">{heading}</h1>
    <p>{t('admin.login.subtitle')}</p>
    <form onSubmit={submit} noValidate ref={form} className="control-form admin-sign-in">
      <Feedback notice={notice} />
      <Field id="email" name="email" type="email" label={t('admin.login.emailLabel')}
        value={email} autoComplete="username" inputMode="email" autoCapitalize="none" spellCheck={false}
        required readOnly={busy} error={fields.email ? t(fields.email) : undefined}
        onChange={event => {
          setEmail(event.currentTarget.value);
          setFields(current => ({ ...current, email: undefined }));
          setFailure(undefined);
        }} />
      <Field id="password" name="password" type={showPassword ? 'text' : 'password'}
        label={t('admin.login.passwordLabel')} value={password} autoComplete="current-password"
        autoCapitalize="none" spellCheck={false} required readOnly={busy} error={fields.password ? t(fields.password) : undefined}
        onKeyDown={readCapsLock} onKeyUp={readCapsLock} onBlur={() => setCapsLock(false)}
        onChange={event => {
          setPassword(event.currentTarget.value);
          setFields(current => ({ ...current, password: undefined }));
          setFailure(undefined);
        }}
        trailing={<IconButton aria-label={t(showPassword ? 'controls.hide' : 'controls.show')}
          aria-controls="password" disabled={busy} onClick={() => setShowPassword(current => !current)}>
          {showPassword ? <EyeOff aria-hidden /> : <Eye aria-hidden />}
        </IconButton>} />
      <div className="admin-caps-lock" role="status">{capsLock ? t('portfolio.adminAccess.capsLock') : ''}</div>
      <Button type="submit" busy={busy} busyLabel={t('admin.login.signingIn')}>
        {t(failure === 'unavailable' ? 'controls.retry' : 'admin.login.signIn')}<ArrowRight aria-hidden />
      </Button>
    </form>
  </AdminAccessFrame>;
}
