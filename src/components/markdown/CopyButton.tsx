import { useEffect, useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

interface CopyButtonProps {
  code: string;
  copyLabel: string;
  copiedLabel: string;
}

export function CopyButton({ code, copyLabel, copiedLabel }: CopyButtonProps) {
  const { t } = useLanguage();
  const [message, setMessage] = useState<'copied' | 'manual'>();
  const timer = useRef<number>();
  useEffect(() => () => window.clearTimeout(timer.current), []);

  async function handleCopy(button: HTMLButtonElement) {
    window.clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText(code);
      setMessage('copied');
      timer.current = window.setTimeout(() => setMessage(undefined), 1800);
    } catch {
      const source = button.closest('.code-block-wrapper')?.querySelector('code');
      if (source) window.getSelection()?.selectAllChildren(source);
      setMessage('manual');
    }
  }

  return <>
    <button type="button" onClick={event => void handleCopy(event.currentTarget)} aria-label={copyLabel}
      className="code-copy-button absolute top-[var(--space-8)] right-[var(--space-8)] p-[var(--space-8)] rounded-[var(--radius-md)] bg-[var(--surface-strong)] text-[var(--text-muted)]">
      {message === 'copied' ? <Check size={16} aria-hidden /> : <Copy size={16} aria-hidden />}
    </button>
    <span className={message ? 'code-copy-status' : 'sr-only'} role="status">
      {message === 'copied' ? copiedLabel : message === 'manual' ? t('portfolio.reading.copyFailed') : ''}
    </span>
  </>;
}
