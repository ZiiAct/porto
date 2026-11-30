/**
 * src/components/portfolio/DetailModal.tsx
 * ============================================================================
 * Komponen Reusable #5: DetailModal
 * Menampilkan modal pratinjau penuh (video YouTube / Google Drive / gambar WebP)
 * beserta metadata teknologi dan tombol aksi ketika kartu karya diklik.
 * ============================================================================
 */

import { useEffect } from 'react';
import { ProjectItem } from '../../types/portfolio';
import MediaRenderer from './MediaRenderer';
import TechBadge from './TechBadge';

export interface DetailModalProps {
  project: ProjectItem | null;
  onClose: () => void;
  onToggleFeatured: (id: string) => void;
}

export default function DetailModal({
  project,
  onClose,
  onToggleFeatured,
}: DetailModalProps) {
  useEffect(() => {
    if (!project) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [project, onClose]);

  /* Conditional Rendering: Jangan render modal jika tidak ada project yang dipilih */
  if (!project) {
    return null;
  }

  return (
    <div
      className="detail-modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Detail karya: ${project.title}`}
    >
      <div
        className="detail-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="detail-modal__header">
          <div className="detail-modal__header-meta">
            <span className="detail-modal__cat">{project.category}</span>
            <span className="detail-modal__year">• {project.year}</span>
            {project.isFeatured && (
              <TechBadge label="Karya Unggulan" variant="featured" />
            )}
          </div>

          <button
            type="button"
            className="detail-modal__close"
            onClick={onClose}
            aria-label="Tutup modal detail"
          >
            ✕ Tutup
          </button>
        </header>

        <div className="detail-modal__media">
          <MediaRenderer
            type={project.mediaType}
            src={project.mediaSrc}
            title={project.title}
            knownOriginalKB={project.originalSizeKB}
          />
        </div>

        <div className="detail-modal__content">
          <h2 className="detail-modal__title">{project.title}</h2>
          <p className="detail-modal__desc">{project.description}</p>

          {project.originalSizeKB && project.compressedSizeKB && (
            <div className="detail-modal__webp-stats">
              <strong>Optimasi Format WebP (HTML5 Canvas):</strong> Ukuran asli{' '}
              <code>{project.originalSizeKB} KB</code> dikompresi menjadi{' '}
              <code>{project.compressedSizeKB} KB</code>.
            </div>
          )}

          <div className="detail-modal__badges">
            {project.technologies.map((tech: string) => (
              <TechBadge key={`modal-${project.id}-${tech}`} label={tech} />
            ))}
          </div>

          <footer className="detail-modal__footer">
            <button
              type="button"
              className="detail-modal__action-btn"
              onClick={() => onToggleFeatured(project.id)}
            >
              {project.isFeatured
                ? '★ Hapus dari Unggulan'
                : '☆ Jadikan Karya Unggulan'}
            </button>

            {(project.externalUrl ||
              project.mediaType === 'youtube' ||
              project.mediaType === 'drive') && (
              <a
                href={project.externalUrl || project.mediaSrc}
                target="_blank"
                rel="noopener noreferrer"
                className="detail-modal__ext-btn"
              >
                Buka Sumber Asli di Tab Baru ↗
              </a>
            )}
          </footer>
        </div>
      </div>
    </div>
  );
}
