/**
 * src/components/catalog/StateFeedback.tsx
 * Komponen Reusable #4: Menampilkan status Loading, Error (dengan tombol Coba Lagi),
 * atau Empty State secara konsisten.
 */

export interface StateFeedbackProps {
  variant: 'loading' | 'error' | 'empty';
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export default function StateFeedback({
  variant,
  title,
  description,
  actionLabel,
  onAction,
}: StateFeedbackProps) {
  return (
    <div
      className={`catalog-feedback catalog-feedback--${variant}`}
      role={variant === 'error' ? 'alert' : 'status'}
    >
      {variant === 'loading' && (
        <div className="catalog-feedback__spinner" aria-hidden="true" />
      )}

      {variant === 'error' && (
        <span className="catalog-feedback__icon" aria-hidden="true">
          ⚠️
        </span>
      )}

      {variant === 'empty' && (
        <span className="catalog-feedback__icon" aria-hidden="true">
          🔍
        </span>
      )}

      <h3 className="catalog-feedback__title">{title}</h3>

      {description && (
        <p className="catalog-feedback__desc">{description}</p>
      )}

      {onAction && actionLabel && (
        <button
          type="button"
          className="catalog-feedback__btn"
          onClick={onAction}
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
