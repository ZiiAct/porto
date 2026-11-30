/**
 * src/types/portfolio.ts
 * Definisi tipe data untuk komponen halaman portofolio (ShapeMockup, ProjectSlide, Navigasi).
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

export interface ProjectItem {
  index: number;
  name: string;
  href: string;
  isInternal?: boolean;
  badge?: string;
  shapes: ProjectShape[];
}

export interface NavItem {
  num: string;
  title: string;
  tag: string;
  path: string;
}
