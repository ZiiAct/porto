/**
 * src/components/portfolio/FilterPill.tsx
 * ============================================================================
 * Komponen Reusable #3: FilterPill
 * Tombol filter kategori dengan jumlah item dan indikator state aktif.
 * ============================================================================
 */

export interface FilterPillProps {
  label: string;
  count: number;
  isActive: boolean;
  onClick: () => void;
}

export default function FilterPill({
  label,
  count,
  isActive,
  onClick,
}: FilterPillProps) {
  return (
    <button
      type="button"
      className={`filter-pill ${isActive ? 'filter-pill--active' : ''}`}
      onClick={onClick}
      aria-pressed={isActive}
    >
      <span className="filter-pill__label">{label}</span>
      <span className="filter-pill__count">{count}</span>
    </button>
  );
}
