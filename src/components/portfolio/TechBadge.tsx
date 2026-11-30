/**
 * src/components/portfolio/TechBadge.tsx
 * ============================================================================
 * Komponen Reusable #2: TechBadge
 * Menampilkan chip / badge teknologi atau penanda karya unggulan.
 * ============================================================================
 */

export interface TechBadgeProps {
  label: string;
  variant?: 'default' | 'featured';
}

export default function TechBadge({
  label,
  variant = 'default',
}: TechBadgeProps) {
  return (
    <span
      className={`tech-badge ${
        variant === 'featured' ? 'tech-badge--featured' : 'tech-badge--default'
      }`}
    >
      {variant === 'featured' ? `★ ${label}` : label}
    </span>
  );
}
