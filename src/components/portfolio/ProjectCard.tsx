/**
 * src/components/portfolio/ProjectCard.tsx
 * ============================================================================
 * Komponen Reusable #4: ProjectCard
 *
 * Desain Minimalis dengan Bezel Tipis:
 * - Hanya menampilkan pratinjau media (video muted autoplay atau foto WebP)
 *   tanpa blok deskripsi di bawah kartu agar tampilan galeri bersih & rapi.
 * - Tombol Bintang (★ / ☆) di pojok kanan atas media untuk menambah atau
 *   menghapus karya dari daftar Unggulan.
 * - Klik pada media membuka overlay DetailModal untuk informasi lengkap.
 * ============================================================================
 */

import { ProjectItem } from '../../types/portfolio';
import MediaRenderer from './MediaRenderer';

export interface ProjectCardProps {
  project: ProjectItem;
  onSelect: (project: ProjectItem) => void;
  onToggleFeatured: (id: string) => void;
}

export default function ProjectCard({
  project,
  onSelect,
  onToggleFeatured,
}: ProjectCardProps) {
  return (
    <article
      className={`project-card ${
        project.isFeatured ? 'project-card--featured' : ''
      }`}
    >
      <div className="project-card__bezel">
        {/* Media Preview (Muted Autoplay untuk Video, WebP untuk Foto) */}
        <MediaRenderer
          type={project.mediaType}
          src={project.mediaSrc}
          title={project.title}
          knownOriginalKB={project.originalSizeKB}
          isPreview={true}
        />

        {/* Layer Klik Transparan agar klik pada gambar/video membuka overlay informasi lengkap */}
        <div
          className="project-card__click-overlay"
          onClick={() => onSelect(project)}
          role="button"
          tabIndex={0}
          aria-label={`Lihat informasi lengkap: ${project.title}`}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onSelect(project);
            }
          }}
        >
          <div className="project-card__hover-hint">
            <span className="project-card__hover-title">{project.title}</span>
            <span className="project-card__hover-cta">Klik untuk detail ↗</span>
          </div>
        </div>

        {/* Tombol Bintang Unggulan di Pojok Kanan Atas Media */}
        <button
          type="button"
          className={`project-card__star-corner ${
            project.isFeatured ? 'is-featured' : ''
          }`}
          onClick={(e) => {
            e.stopPropagation();
            onToggleFeatured(project.id);
          }}
          title={
            project.isFeatured
              ? 'Klik untuk menghapus dari Unggulan'
              : 'Klik untuk menambahkan ke Unggulan'
          }
          aria-label={
            project.isFeatured
              ? 'Hapus dari karya unggulan'
              : 'Tambahkan ke karya unggulan'
          }
        >
          {project.isFeatured ? '★' : '☆'}
        </button>
      </div>
    </article>
  );
}
