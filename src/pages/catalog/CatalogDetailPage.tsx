/**
 * src/pages/catalog/CatalogDetailPage.tsx
 * Dynamic Route (/katalog/:type/:id):
 * Menampilkan informasi detail lengkap Anime atau Buku berdasarkan parameter URL,
 * tombol simpan ke Favorit, serta Formulir Interaktif (ReviewForm) dengan validasi.
 */

import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  CatalogDetail,
  CatalogType,
  ReviewFormValues,
} from '../../types/catalog';
import { getAnimeById } from '../../services/animeService';
import { getBookById } from '../../services/bookService';
import { useCatalogContext } from '../../context/CatalogContext';
import { useCatalogFetch } from '../../hooks/useCatalogFetch';

import StateFeedback from '../../components/catalog/StateFeedback';
import ReviewForm from '../../components/catalog/ReviewForm';

export default function CatalogDetailPage() {
  const { type, id } = useParams<{ type: string; id: string }>();
  const navigate = useNavigate();

  const itemType: CatalogType = type === 'book' ? 'book' : 'anime';
  const itemId: string = id || '';

  const {
    isFavorite,
    toggleFavorite,
    saveReview,
    deleteReview,
    getReviewsForItem,
  } = useCatalogContext();

  /* Server State: Fetch detail lengkap berdasarkan parameter URL :type dan :id */
  const detailState = useCatalogFetch<CatalogDetail>(async () => {
    if (!itemId) {
      throw new Error('ID item tidak valid.');
    }
    if (itemType === 'anime') {
      return getAnimeById(itemId);
    }
    return getBookById(itemId);
  }, [itemType, itemId]);

  const itemReviews = getReviewsForItem(itemId, itemType);

  const handleReviewSubmit = (values: ReviewFormValues): void => {
    if (!detailState.data) return;
    saveReview({
      itemId: detailState.data.id,
      itemType: detailState.data.type,
      itemTitle: detailState.data.title,
      itemImageUrl: detailState.data.imageUrl,
      rating: values.rating,
      reviewerName: values.reviewerName,
      comment: values.comment,
    });
  };

  if (detailState.isLoading) {
    return (
      <StateFeedback
        variant="loading"
        title={`Memuat informasi lengkap ${
          itemType === 'anime' ? 'Anime' : 'Buku'
        }...`}
        description="Mengambil detail karya dari server API..."
      />
    );
  }

  if (detailState.error || !detailState.data) {
    return (
      <StateFeedback
        variant="error"
        title="Gagal memuat halaman detail"
        description={
          detailState.error || 'Data tidak ditemukan pada server API.'
        }
        actionLabel="Coba Lagi"
        onAction={detailState.refetch}
      />
    );
  }

  const detail = detailState.data;
  const favorited = isFavorite(detail.id, detail.type);

  return (
    <div className="catalog-detail">
      <div className="catalog-detail__back-row">
        <button
          type="button"
          className="catalog-detail__back-btn"
          onClick={() => navigate(-1)}
        >
          ← Kembali
        </button>
        <Link to="/katalog" className="catalog-detail__back-link">
          Ke Eksplorasi Katalog
        </Link>
      </div>

      {/* Kartu Informasi Utama Detail */}
      <article className="catalog-detail-card">
        <div className="catalog-detail-card__poster-col">
          <img
            src={detail.imageUrl}
            alt={detail.title}
            className="catalog-detail-card__poster"
          />

          <button
            type="button"
            className={`catalog-detail-card__fav-btn ${
              favorited ? 'is-fav' : ''
            }`}
            onClick={() => toggleFavorite(detail)}
          >
            {favorited
              ? '★ Tersimpan di Daftar Favorit'
              : '☆ Tambahkan ke Daftar Favorit'}
          </button>

          {detail.externalUrl && (
            <a
              href={detail.externalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="catalog-detail-card__ext-btn"
            >
              Buka di {detail.type === 'anime' ? 'MyAnimeList' : 'Open Library'}{' '}
              ↗
            </a>
          )}
        </div>

        <div className="catalog-detail-card__info-col">
          <div className="catalog-detail-card__badges">
            <span
              className={`catalog-card__type-badge catalog-card__type-badge--${detail.type}`}
            >
              {detail.type === 'anime' ? 'Anime' : 'Buku'}
            </span>
            {detail.score !== null && (
              <span className="catalog-detail-card__score">
                ★ Skor: {detail.score}
              </span>
            )}
            {detail.year && (
              <span className="catalog-detail-card__meta-pill">
                Tahun: {detail.year}
              </span>
            )}
            {detail.episodesOrPages && (
              <span className="catalog-detail-card__meta-pill">
                {detail.episodesOrPages}
              </span>
            )}
          </div>

          <h2 className="catalog-detail-card__title">{detail.title}</h2>
          <p className="catalog-detail-card__subtitle">{detail.subtitle}</p>

          <div className="catalog-detail-card__tags">
            {detail.tags.map((tag) => (
              <span key={tag} className="catalog-card__tag">
                {tag}
              </span>
            ))}
          </div>

          <div className="catalog-detail-card__synopsis-block">
            <h3>Sinopsis / Deskripsi Lengkap</h3>
            <p>{detail.fullSynopsis}</p>
          </div>

          {detail.additionalInfo && detail.additionalInfo.length > 0 && (
            <div className="catalog-detail-card__specs">
              {detail.additionalInfo.map((info) => (
                <div key={info.label} className="catalog-detail-card__spec-item">
                  <span className="catalog-detail-card__spec-label">
                    {info.label}
                  </span>
                  <strong className="catalog-detail-card__spec-val">
                    {info.value}
                  </strong>
                </div>
              ))}
            </div>
          )}
        </div>
      </article>

      {/* Section Formulir Interaktif & Daftar Catatan untuk Karya Ini */}
      <section
        className="catalog-detail-reviews"
        aria-label="Ulasan dan Catatan Karya"
      >
        <div className="catalog-reviews-layout">
          <div className="catalog-reviews-form-col">
            <ReviewForm
              targetTitle={detail.title}
              onSubmitReview={handleReviewSubmit}
            />
          </div>

          <div className="catalog-reviews-list-col">
            <h3 className="catalog-detail-reviews__list-title">
              Catatan &amp; Ulasan untuk &ldquo;{detail.title}&rdquo; (
              {itemReviews.length})
            </h3>

            {itemReviews.length === 0 ? (
              <StateFeedback
                variant="empty"
                title="Belum ada catatan untuk karya ini"
                description="Jadilah yang pertama menulis catatan atau ulasan melalui formulir di samping."
              />
            ) : (
              <div className="catalog-reviews-list">
                {itemReviews.map((rev) => (
                  <article key={rev.id} className="catalog-review-card">
                    <div className="catalog-review-card__header">
                      <strong className="catalog-review-card__author">
                        {rev.reviewerName}
                      </strong>
                      <span className="catalog-review-card__rating">
                        ★ {rev.rating} / 10
                      </span>
                    </div>
                    <p className="catalog-review-card__comment">
                      &ldquo;{rev.comment}&rdquo;
                    </p>
                    <div className="catalog-review-card__footer">
                      <span className="catalog-review-card__date">
                        {new Date(rev.updatedAt).toLocaleDateString('id-ID')}
                      </span>
                      <button
                        type="button"
                        className="catalog-review-card__delete"
                        onClick={() => deleteReview(rev.id)}
                      >
                        Hapus
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
