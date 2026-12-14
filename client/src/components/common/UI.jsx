import React, { useEffect, useId } from 'react';
import { X } from 'lucide-react';

export function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  children,
  type = 'button',
  ...props
}) {
  const variants = {
    primary:
      'bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-[var(--color-on-primary)] border border-transparent shadow-sm',
    secondary:
      'bg-[var(--color-surface)] hover:bg-[var(--color-surface-muted)] text-[var(--color-fg)] border border-[var(--color-border)]',
    teal:
      'bg-[var(--color-secondary)] hover:opacity-95 text-[var(--color-on-secondary)] border border-transparent shadow-sm',
    danger:
      'bg-[var(--color-danger)] hover:bg-red-700 text-white border border-transparent',
    ghost:
      'bg-transparent hover:bg-[var(--color-surface-muted)] text-[var(--color-fg-muted)] border border-transparent'
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-xs rounded-lg',
    md: 'px-4 py-2.5 text-sm rounded-xl',
    lg: 'px-6 py-3 text-base rounded-xl'
  };

  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 font-semibold ui-transition ui-press focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

const TONE_CLASSES = {
  blue: 'bg-sky-50 text-sky-800 border-sky-200',
  teal: 'bg-teal-50 text-teal-800 border-teal-200',
  emerald: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  amber: 'bg-amber-50 text-amber-800 border-amber-200',
  red: 'bg-red-50 text-red-800 border-red-200',
  slate: 'bg-slate-100 text-slate-700 border-slate-200'
};

export function Badge({ tone = 'slate', className = '', children }) {
  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border whitespace-nowrap ${
        TONE_CLASSES[tone] || TONE_CLASSES.slate
      } ${className}`}
    >
      {children}
    </span>
  );
}

export function StatusBadge({ status, metaMap }) {
  const meta = metaMap[status] || { label: status, tone: 'slate' };
  return <Badge tone={meta.tone}>{meta.label}</Badge>;
}

export function FormField({ id, label, hint, error, required, icon: Icon, children }) {
  const generatedId = useId();
  const fieldId = id || generatedId;
  const errorId = `${fieldId}-error`;
  const hintId = `${fieldId}-hint`;

  return (
    <div className="space-y-1.5">
      {label && (
        <label
          htmlFor={fieldId}
          className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-fg-muted)]"
        >
          {label}
          {required && <span className="text-[var(--color-danger)] ml-1" aria-hidden="true">*</span>}
        </label>
      )}
      <div className="relative">
        {Icon && (
          <Icon
            className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-fg-subtle)] pointer-events-none"
            aria-hidden="true"
          />
        )}
        {typeof children === 'function' ? children({ id: fieldId, errorId, hintId, hasIcon: Boolean(Icon) }) : children}
      </div>
      {hint && !error && (
        <p id={hintId} className="text-xs text-[var(--color-fg-subtle)]">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} role="alert" className="text-xs font-medium text-[var(--color-danger)]">
          {error}
        </p>
      )}
    </div>
  );
}

export function Input({ label, hint, error, required, icon, className = '', id, ...props }) {
  return (
    <FormField id={id} label={label} hint={hint} error={error} required={required} icon={icon}>
      {({ id: fieldId, errorId, hintId, hasIcon }) => (
        <input
          id={fieldId}
          required={required}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : hint ? hintId : undefined}
          className={`w-full ${hasIcon ? 'pl-9' : 'px-3.5'} pr-3.5 py-2.5 text-sm bg-[var(--color-bg)] border ${
            error ? 'border-[var(--color-danger)]' : 'border-[var(--color-border)]'
          } rounded-xl text-[var(--color-fg)] placeholder:text-[var(--color-fg-subtle)] focus:bg-[var(--color-surface)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] ui-transition ${className}`}
          {...props}
        />
      )}
    </FormField>
  );
}

export function Select({ label, hint, error, required, className = '', id, children, ...props }) {
  return (
    <FormField id={id} label={label} hint={hint} error={error} required={required}>
      {({ id: fieldId, errorId }) => (
        <select
          id={fieldId}
          required={required}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          className={`w-full px-3.5 py-2.5 text-sm bg-[var(--color-bg)] border ${
            error ? 'border-[var(--color-danger)]' : 'border-[var(--color-border)]'
          } rounded-xl text-[var(--color-fg)] focus:bg-[var(--color-surface)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] ui-transition ${className}`}
          {...props}
        >
          {children}
        </select>
      )}
    </FormField>
  );
}

export function Modal({ open, onClose, title, subtitle, children }) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-lg bg-[var(--color-surface)] border border-[var(--color-border)] rounded-2xl shadow-xl overflow-hidden">
        <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-[var(--color-border)]">
          <div>
            <h2 id="modal-title" className="text-lg font-bold text-[var(--color-fg)]">
              {title}
            </h2>
            {subtitle && <p className="text-xs text-[var(--color-fg-muted)] mt-0.5">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-2 rounded-lg text-[var(--color-fg-muted)] hover:bg-[var(--color-surface-muted)] ui-transition"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
        <div className="p-6 max-h-[80vh] overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}

export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="py-14 px-6 text-center bg-[var(--color-surface)] rounded-2xl border border-[var(--color-border)]">
      {Icon && (
        <div className="w-12 h-12 rounded-2xl bg-[var(--color-surface-muted)] text-[var(--color-fg-muted)] flex items-center justify-center mx-auto mb-3">
          <Icon className="w-6 h-6" aria-hidden="true" />
        </div>
      )}
      <h3 className="text-base font-bold text-[var(--color-fg)]">{title}</h3>
      {description && (
        <p className="text-sm text-[var(--color-fg-muted)] max-w-md mx-auto mt-1">{description}</p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function SkeletonCard() {
  return (
    <div
      aria-hidden="true"
      className="bg-[var(--color-surface)] rounded-2xl border border-[var(--color-border)] overflow-hidden"
    >
      <div className="h-48 bg-[var(--color-surface-muted)]" />
      <div className="p-4 space-y-3">
        <div className="h-3 w-24 rounded bg-[var(--color-surface-muted)]" />
        <div className="h-4 w-3/4 rounded bg-[var(--color-surface-muted)]" />
        <div className="h-3 w-full rounded bg-[var(--color-surface-muted)]" />
        <div className="h-3 w-2/3 rounded bg-[var(--color-surface-muted)]" />
      </div>
    </div>
  );
}
