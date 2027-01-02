import type { Ref } from 'react';
import { AlertCircle, CheckCircle, Loader2, AlertTriangle } from 'lucide-react';

const icons = { success: CheckCircle, error: AlertCircle, warning: AlertTriangle, loading: Loader2 };
export interface Notice {
  kind: keyof typeof icons;
  message: string;
}

// Keep both live regions mounted so successive messages can be announced.
export function Feedback({ notice, alertRef }: { notice?: Notice | null; alertRef?: Ref<HTMLDivElement> }) {
  const Icon = notice && icons[notice.kind];
  const urgent = notice?.kind === 'error' || notice?.kind === 'warning';
  const content = notice && Icon && (
    <div className={`control-notice notice-${notice.kind}`}>
      <Icon aria-hidden className={notice.kind === 'loading' ? 'control-spinner' : undefined} />
      <span>{notice.message}</span>
    </div>
  );
  return (
    <div className="control-feedback">
      <div role="status" aria-atomic="true">{!urgent && content}</div>
      <div role="alert" aria-atomic="true" ref={alertRef} tabIndex={alertRef ? -1 : undefined}>{urgent && content}</div>
    </div>
  );
}
