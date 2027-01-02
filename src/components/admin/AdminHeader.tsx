import { type ReactNode, type Ref } from 'react';

interface AdminHeaderProps {
  title: ReactNode;
  headingRef?: Ref<HTMLHeadingElement>;
  onClose: () => void;
}

/**
 * Reusable admin panel header with title and close button
 */
export function AdminHeader({ title, onClose, headingRef }: AdminHeaderProps) {
  return (
    <div className="flex items-center justify-between mb-6">
      <h2 ref={headingRef} tabIndex={headingRef ? -1 : undefined} className="text-[length:var(--font-600)] font-semibold text-[var(--text)]">
        {title}
      </h2>
      <button
        onClick={onClose}
        type="button" className="btn btn-quiet"
        aria-label="Close"
      >
        ×
      </button>
    </div>
  );
}
