import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { Loader2 } from 'lucide-react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'quiet' | 'danger';
  compact?: boolean;
  busy?: boolean;
  busyLabel?: string;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button({
  type = 'button', variant = 'primary', compact, busy, busyLabel, disabled,
  className = '', children, ...props
}, ref) {
  return (
    <button {...props} ref={ref} type={type} disabled={disabled || busy} aria-busy={busy || undefined}
      className={`btn btn-${variant}${compact ? ' btn-compact' : ''} ${className}`}>
      {busy && <Loader2 className="control-spinner" aria-hidden />}
      {busy && busyLabel ? busyLabel : children}
    </button>
  );
});

type IconButtonProps = Omit<ButtonProps, 'compact' | 'busyLabel'> & { 'aria-label': string };

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton({
  className = '', ...props
}, ref) {
  return <Button ref={ref} variant="quiet" {...props} compact className={`btn-icon ${className}`} />;
});
