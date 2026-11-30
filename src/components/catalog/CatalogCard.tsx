/**
 * src/components/catalog/CatalogCard.tsx
 * Komponen Reusable #1: Kartu item Anime / Buku dengan tombol Favorit
 * dan navigasi dinamis menuju /katalog/:type/:id.
 */

import { Link } from 'react-router-dom';
import { CatalogItem } from '../../types/catalog';

export interface CatalogCardProps {
  item: CatalogItem;
  isFavorite: boolean;
  onToggleFavorite: (item: CatalogItem) => void;
}

export default function CatalogCard({
  item,
  isFavorite,
  onToggleFavorite,
}: CatalogCardProps) {
  const detailPath = `/katalog/${item.type}/${encodeURIComponent(item.id)}`;

  return (
    <article className="catalog-card">
      <div className="catalog-card__cover-wrap">
        <Link to={detailPath} className="catalog-card__cover-link">
          <img
            src={item.imageUrl}
            alt={item.title}
            loading="lazy"
            className="catalog-card__img"
          />
        </Link>

        <span
          className={`catalog-card__type-badge catalog-card__type-badge--${item.type}`}
        >
          {item.type === 'anime' ? 'Anime' : 'Buku'}
        </span>

        {item.score !== null && (
          <span className="catalog-card__score-badge">★ {item.score}</span>
        )}

        <button
          type="button"
          className={`catalog-card__fav-btn ${isFavorite ? 'is-fav' : ''}`}
          onClick={() => onToggleFavorite(item)}
          title={
            isFavorite ? 'Hapus dari Daftar Favorit' : 'Simpan ke Daftar Favorit'
          }
          aria-label={
            isFavorite ? 'Hapus dari Daftar Favorit' : 'Simpan ke Daftar Favorit'
          }
        >
          {isFavorite ? '★' : '☆'}
        </button>
      </div>

      <div className="catalog-card__body">
        {item.badgeText && (
          <span className="catalog-card__featured-tag">{item.badgeText}</span>
        )}

        <div className="catalog-card__meta">
          <span className="catalog-card__subtitle">{item.subtitle}</span>
          {item.year && (
            <span className="catalog-card__year">{item.year}</span>
          )}
        </div>

        <h3 className="catalog-card__title">
          <Link to={detailPath}>{item.title}</Link>
        </h3>

        <p className="catalog-card__synopsis">{item.synopsis}</p>

        <div className="catalog-card__tags">
          {item.tags.slice(0, 3).map((tag) => (
            <span key={`${item.id}-${tag}`} className="catalog-card__tag">
              {tag}
            </span>
          ))}
        </div>

        <div className="catalog-card__footer">
          <Link to={detailPath} className="catalog-card__detail-btn">
            Lihat Detail →
          </Link>
        </div>
      </div>
    </article>
  );
}
