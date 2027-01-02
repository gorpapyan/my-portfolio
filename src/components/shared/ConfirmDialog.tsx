import { useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { Button } from './Button';
import { Feedback } from './Feedback';

interface ConfirmDialogProps {
  item: string;
  actionLabel?: string;
  busyMessage?: string;
  failureMessage?: string;
  consequence: string;
  children?: ReactNode;
  actionVariant?: 'primary' | 'danger';
  onCancel: () => void;
  onConfirm: () => Promise<void>;
  onSuccess: () => void;
}

export function ConfirmDialog({ item, actionLabel, busyMessage, failureMessage, consequence, children, actionVariant = 'danger', onCancel, onConfirm, onSuccess }: ConfirmDialogProps) {
  const { t } = useLanguage();
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const cancel = useRef<HTMLButtonElement>(null);
  const [state, setState] = useState<'ready' | 'busy' | 'error'>('ready');
  const busy = state === 'busy';
  const action = actionLabel ?? t('controls.delete');
  const confirmed = useRef(false);

  useLayoutEffect(() => {
    const node = dialog.current!;
    node.showModal();
    cancel.current?.focus();
    return () => node.close();
  }, []);

  function dismiss() {
    if (confirmed.current) return;
    dialog.current?.close();
    onCancel();
  }

  async function confirm() {
    if (confirmed.current) return;
    confirmed.current = true;
    setState('busy');
    try {
      await onConfirm();
    } catch {
      confirmed.current = false;
      setState('error');
      cancel.current?.focus();
      return;
    }
    dialog.current?.close();
    onSuccess();
  }

  return (
    <dialog ref={dialog} className="confirm-dialog" aria-labelledby={id} aria-describedby={`${id}-detail`}
      onCancel={event => {
        event.preventDefault();
        dismiss();
      }}>
      <h2 id={id}>{item ? action + ' “' + item + '”?' : action + '?'}</h2>
      <p id={`${id}-detail`}>{consequence}</p>
      {children}
      <Feedback notice={state === 'error' ? { kind: 'error', message: failureMessage ?? t('controls.deleteError') }
        : busy ? { kind: 'loading', message: busyMessage ?? t('controls.deleting') } : null} />
      <div className="confirm-actions">
        <Button ref={cancel} variant="secondary" aria-disabled={busy} onClick={dismiss}>
          {t('controls.cancel')}
        </Button>
        <Button variant={actionVariant} busy={busy} busyLabel={busyMessage ?? t('controls.deleting')} onClick={confirm}
          aria-label={item ? action + ' ' + item : action}>{action}</Button>
      </div>
    </dialog>
  );
}
