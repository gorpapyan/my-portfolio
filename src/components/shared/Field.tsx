import { useId, useRef, type ComponentPropsWithoutRef, type ReactNode } from 'react';
import { AlertCircle, Search, X } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { IconButton } from './Button';

type FieldProps = {
  label: ReactNode;
  hint?: ReactNode;
  error?: string;
  trailing?: ReactNode;
} & (
  | ({ as?: 'input' } & ComponentPropsWithoutRef<'input'>)
  | ({ as: 'textarea' } & ComponentPropsWithoutRef<'textarea'>)
);

export function Field({ label, hint, error, trailing, id, className = '', ...props }: FieldProps) {
  const generated = useId();
  const fieldId = id ?? generated;
  const describedBy = [props['aria-describedby'], hint && `${fieldId}-hint`, error && `${fieldId}-error`]
    .filter(Boolean).join(' ');
  const common = {
    id: fieldId,
    className: `field ${trailing ? 'field-with-action' : ''} ${className}`,
    'aria-invalid': error ? true : props['aria-invalid'],
    'aria-describedby': describedBy || undefined,
  };
  function renderControl() {
    if (props.as === 'textarea') {
      const { as: Control, ...attributes } = props;
      return <Control {...attributes} {...common} />;
    }
    const { as: Control = 'input', ...attributes } = props;
    return <Control {...attributes} {...common} />;
  }
  return (
    <div className="control-field">
      <label className="form-label" htmlFor={fieldId}>{label}</label>
      <div className="control-box">
        {renderControl()}
        {trailing}
      </div>
      {hint && <p className="control-hint" id={`${fieldId}-hint`}>{hint}</p>}
      {error && <p className="control-error" id={`${fieldId}-error`}><AlertCircle aria-hidden />{error}</p>}
    </div>
  );
}

interface SearchFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  count: number;
}

export function SearchField({ label, value, onChange, count }: SearchFieldProps) {
  const { t } = useLanguage();
  const ref = useRef<HTMLInputElement>(null);
  function clear() {
    onChange('');
    ref.current?.focus();
  }
  return (
    <div className="control-box control-search">
      <Search aria-hidden />
      <input ref={ref} className="field field-with-action" type="search" aria-label={label}
        placeholder={label} value={value} onChange={event => onChange(event.target.value)}
        onKeyDown={event => {
          if (event.key === 'Escape' && value && !event.nativeEvent.isComposing) {
            event.preventDefault();
            event.stopPropagation();
            clear();
          }
        }} />
      {value && <IconButton aria-label={t('controls.clear')} onClick={clear}><X aria-hidden /></IconButton>}
      <span role="status" className="sr-only">{t('controls.results')} {count}</span>
    </div>
  );
}
