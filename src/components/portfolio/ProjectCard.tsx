/**
 * src/components/portfolio/ProjectCard.tsx
 * ============================================================================
 * Komponen Reusable #4: ProjectCard
 * Kartu karya portofolio yang mengomposisikan MediaRenderer & TechBadge
 * serta menerima callback Event Handling: onSelect, onToggleFeatured, onDelete.
 * ============================================================================
 */

import { ProjectItem } from '../../types/portfolio';
import MediaRenderer from './MediaRenderer';
import TechBadge from './TechBadge';

export interface ProjectCardProps {
  project: ProjectItem;
  onSelect: (project: ProjectItem) => void;
  onToggleFeatured: (id: string) => void;
  onDelete: (id: string) => void;
}

export default function ProjectCard({
  project,
  onSelect,
  onToggleFeatured,
  onDelete,
}: ProjectCardProps) {
  const compressionRatio: number | null =
    project.originalSizeKB &&
    project.compressedSizeKB &&
    project.originalSizeKB > project.compressedSizeKB
      ? Math.round(
          ((project.originalSizeKB - project.compressedSizeKB) /
            project.originalSizeKB) *
            100
        )
      : null;

  return (
    <article
      className={`project-card ${
        project.isFeatured ? 'project-card--featured' : ''
      }`}
    >
      {/* Media Preview Area */}
      <div
        className="project-card__media-wrap"
        onClick={() => onSelect(project)}
        role="button"
        tabIndex={0}
        aria-label={`Buka pratinjau penuh ${project.title}`}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') onSelect(project);
        }}
      >
        <MediaRenderer
          type={project.mediaType}
          src={project.mediaSrc}
          title={project.title}
          knownOriginalKB={project.originalSizeKB}
        />
      </div>

      {/* Card Body */}
      <div className="project-card__body">
        <div className="project-card__meta">
          <span className="project-card__category">{project.category}</span>
          <span className="project-card__year">{project.year}</span>
        </div>

        <div className="project-card__title-row">
          <h3
            className="project-card__title"
            onClick={() => onSelect(project)}
          >
            {project.title}
          </h3>
          {project.isFeatured && (
            <TechBadge label="Unggulan" variant="featured" />
          )}
        </div>

        <p className="project-card__desc">{project.description}</p>

        {/* Conditional Rendering: Informasi penghematan kompresi WebP */}
        {compressionRatio !== null && (
          <div className="project-card__compression-info">
            Kompresi WebP: {project.originalSizeKB} KB →{' '}
            <strong>{project.compressedSizeKB} KB</strong> (Hemat{' '}
            {compressionRatio}%)
          </div>
        )}

        {/* List Rendering: Technologies */}
        <div className="project-card__tags">
          {project.technologies.map((tech: string) => (
            <TechBadge key={`${project.id}-${tech}`} label={tech} />
          ))}
        </div>

        {/* Action Buttons (Event Handling) */}
        <div className="project-card__actions">
          <button
            type="button"
            className="project-card__btn project-card__btn--detail"
            onClick={() => onSelect(project)}
          >
            Lihat Detail
          </button>

          <div className="project-card__actions-right">
            <button
              type="button"
              className={`project-card__btn project-card__btn--star ${
                project.isFeatured ? 'is-starred' : ''
              }`}
              onClick={() => onToggleFeatured(project.id)}
              title="Ubah status Karya Unggulan"
            >
              {project.isFeatured ? '★ Unggulan' : '☆ Tandai Unggulan'}
            </button>

            <button
              type="button"
              className="project-card__btn project-card__btn--delete"
              onClick={() => onDelete(project.id)}
              title="Hapus karya ini"
            >
              Hapus
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
