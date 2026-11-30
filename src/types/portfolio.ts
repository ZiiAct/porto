/**
 * src/types/portfolio.ts
 * Definisi tipe data untuk Component-Based UI Portofolio & Navigasi.
 */

export type ShapeVariant = 'rect' | 'rounded' | 'circle' | 'pill';

export type ShapeColor =
  | 'lavender'
  | 'dark'
  | 'stone'
  | 'warm'
  | 'smoke'
  | 'charcoal'
  | 'sage';

export interface ProjectShape {
  top: string;
  left: string;
  width: string;
  height: string;
  color: ShapeColor;
  shape: ShapeVariant;
  rotate: number;
  z: number;
  label: string;
}

export interface NavItem {
  num: string;
  title: string;
  tag: string;
  path: string;
}

/* ──────────────────────────────────────────────────────────────────────────
 * TIPE DATA COMPONENT-BASED UI PORTFOLIO
 * ────────────────────────────────────────────────────────────────────────── */

export type MediaType = 'webp' | 'youtube' | 'drive';

export type PortfolioCategory =
  | 'Web & Aplikasi'
  | 'Video & AMV'
  | 'UI/UX & Media';

export type PortfolioFilter = 'Semua' | PortfolioCategory | 'Unggulan';

export interface ProjectItem {
  id: string;
  title: string;
  category: PortfolioCategory;
  mediaType: MediaType;
  mediaSrc: string;
  description: string;
  technologies: string[];
  year: string;
  isFeatured: boolean;
  externalUrl?: string;
  originalSizeKB?: number;
  compressedSizeKB?: number;
  /* Properti opsional kompatibilitas slide lama */
  index?: number;
  name?: string;
  href?: string;
  shapes?: ProjectShape[];
}
