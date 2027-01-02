import type { ReactNode } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { Button } from './Button';
import { Feedback } from './Feedback';

interface AsyncContentProps {
  isLoading: boolean;
  error: string | null;
  errorMessage?: string;
  loadingComponent?: ReactNode;
  errorComponent?: ReactNode;
  onRetry?: () => void;
  children: ReactNode;
  className?: string;
}

export function AsyncContent({
  isLoading, error, errorMessage, loadingComponent, errorComponent, onRetry, children, className,
}: AsyncContentProps) {
  const { t } = useLanguage();
  if (isLoading && loadingComponent) return loadingComponent;
  if (!isLoading && error && errorComponent) return errorComponent;

  return (
    <div className={className}>
      <Feedback notice={isLoading ? { kind: 'loading', message: t('controls.loading') }
        : error ? { kind: 'error', message: errorMessage ?? t('controls.loadError') } : null} />
      {!isLoading && (error
        ? onRetry && <Button variant="secondary" onClick={onRetry}>{t('controls.retry')}</Button>
        : children)}
    </div>
  );
}
