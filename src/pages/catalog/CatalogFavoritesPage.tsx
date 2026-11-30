/**
 * src/pages/catalog/CatalogFavoritesPage.tsx
 * Nested Route (/katalog/favorit):
 * Menampilkan daftar anime dan buku yang difavoritkan pengguna (Global State)
 * beserta daftar catatan/ulasan pribadi dan formulir tambah ulasan (ReviewForm).
 */

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCatalogContext } from '../../context/CatalogContext';
import { CatalogType, ReviewFormValues } from '../../types/catalog';
import CatalogCard from '../../components/catalog/CatalogCard';
import StateFeedback from '../../components/catalog/StateFeedback';
import ReviewForm from '../../components/catalog/ReviewForm';

type FavoriteFilter = 'all' | CatalogType;

export default function CatalogFavoritesPage() {
  const {
    favorites,
    reviews,
    isFavorite,
    toggleFavorite,
    saveReview,
    deleteReview,
  } = useCatalogContext();

  /* Local State untuk filter tab favorit */
  const [filterType, setFilterType] = useState<FavoriteFilter>('all');

  /* Local State untuk memilih item mana yang ingin diberi ulasan cepat di halaman favorit */
  const [selectedTargetId, setSelectedTargetId] = useState<string>(
    favorites[0] ? `${favorites[0].type}:${favorites[0].id}` : 'anime:12189'
  );

  const filteredFavorites = favorites.filter((item) => {
    if (filterType === 'all') return true;
    return item.type === filterType;
  });

  const handleQuickReviewSubmit = (values: ReviewFormValues): void => {
    const [targetTypeRaw, targetIdRaw] = selectedTargetId.split(':');
    const targetType: CatalogType =
      targetTypeRaw === 'book' ? 'book' : 'anime';
    const matchedFav = favorites.find(
      (f) => f.id === targetIdRaw && f.type === targetType
    );

    saveReview({
      itemId: matchedFav?.id || '12189',
      itemType: matchedFav?.type || 'anime',
      itemTitle: matchedFav?.title || 'Hyouka',
      itemImageUrl:
        matchedFav?.imageUrl ||
        'https://cdn.myanimelist.net/images/anime/13/50521l.jpg',
      rating: values.rating,
      reviewerName: values.reviewerName,
      comment: values.comment,
    });
  };

  const activeTargetTitle = (() => {
    const [tType, tId] = selectedTargetId.split(':');
    const found = favorites.find((f) => f.id === tId && f.type === tType);
    return found ? found.title : 'Hyouka';
  })();

  return (
    <div className="catalog-favorites">
      {/* ── SECTION 1: DAFTAR KOLEKSI FAVORIT ── */}
      <section
        className="catalog-favorites-section"
        aria-label="Daftar Item Favorit"
      >
        <div className="catalog-section-header">
          <div>
            <span className="catalog-section-header__tag">
              KOLEKSI TERSIMPAN
            </span>
            <h2 className="catalog-section-header__title">
              Daftar Favorit Saya ({favorites.length})
            </h2>
          </div>

          <div className="catalog-featured-tabs">
            <button
              type="button"
              className={`catalog-featured-tab ${
                filterType === 'all' ? 'is-active' : ''
              }`}
              onClick={() => setFilterType('all')}
            >
              Semua ({favorites.length})
            </button>
            <button
              type="button"
              className={`catalog-featured-tab ${
                filterType === 'anime' ? 'is-active' : ''
              }`}
              onClick={() => setFilterType('anime')}
            >
              Anime ({favorites.filter((f) => f.type === 'anime').length})
            </button>
            <button
              type="button"
              className={`catalog-featured-tab ${
                filterType === 'book' ? 'is-active' : ''
              }`}
              onClick={() => setFilterType('book')}
            >
              Buku ({favorites.filter((f) => f.type === 'book').length})
            </button>
          </div>
        </div>

        {filteredFavorites.length === 0 ? (
          <StateFeedback
            variant="empty"
            title="Belum ada item di daftar favorit"
            description="Klik tombol bintang (☆) pada kartu anime atau buku di halaman Eksplorasi Katalog untuk menyimpannya ke daftar ini."
          />
        ) : (
          <div className="catalog-grid">
            {filteredFavorites.map((item) => (
              <CatalogCard
                key={`fav-${item.type}-${item.id}`}
                item={item}
                isFavorite={isFavorite(item.id, item.type)}
                onToggleFavorite={toggleFavorite}
              />
            ))}
          </div>
        )}
      </section>

      {/* ── SECTION 2: CATATAN & ULASAN PRIBADI + FORMULIR INTERAKTIF ── */}
      <section
        className="catalog-reviews-section"
        aria-label="Catatan dan Ulasan Pribadi"
      >
        <div className="catalog-section-header">
          <div>
            <span className="catalog-section-header__tag">
              JURNAL &amp; ULASAN PENGGUNA
            </span>
            <h2 className="catalog-section-header__title">
              Catatan &amp; Ulasan Pribadi ({reviews.length})
            </h2>
          </div>
        </div>

        <div className="catalog-reviews-layout">
          {/* Kolom Kiri: Formulir Ulasan dengan Validasi */}
          <div className="catalog-reviews-form-col">
            {favorites.length > 0 && (
              <div className="catalog-target-picker">
                <label htmlFor="fav-target-select">
                  Pilih Karya Favorit untuk Diulas:
                </label>
                <select
                  id="fav-target-select"
                  value={selectedTargetId}
                  onChange={(e) => setSelectedTargetId(e.target.value)}
                >
                  {favorites.map((fav) => (
                    <option
                      key={`opt-${fav.type}-${fav.id}`}
                      value={`${fav.type}:${fav.id}`}
                    >
                      [{fav.type === 'anime' ? 'Anime' : 'Buku'}] {fav.title}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <ReviewForm
              targetTitle={activeTargetTitle}
              onSubmitReview={handleQuickReviewSubmit}
            />
          </div>

          {/* Kolom Kanan: Daftar Catatan / Ulasan Tersimpan */}
          <div className="catalog-reviews-list-col">
            {reviews.length === 0 ? (
              <StateFeedback
                variant="empty"
                title="Belum ada catatan ulasan"
                description="Gunakan formulir di samping atau buka halaman detail anime/buku untuk menambahkan catatan ulasan."
              />
            ) : (
              <div className="catalog-reviews-list">
                {reviews.map((rev) => (
                  <article key={rev.id} className="catalog-review-card">
                    <div className="catalog-review-card__header">
                      <div className="catalog-review-card__item-info">
                        <span
                          className={`catalog-card__type-badge catalog-card__type-badge--${rev.itemType}`}
                        >
                          {rev.itemType === 'anime' ? 'Anime' : 'Buku'}
                        </span>
                        <Link
                          to={`/katalog/${rev.itemType}/${encodeURIComponent(
                            rev.itemId
                          )}`}
                          className="catalog-review-card__item-title"
                        >
                          {rev.itemTitle}
                        </Link>
                      </div>

                      <span className="catalog-review-card__rating">
                        ★ {rev.rating} / 10
                      </span>
                    </div>

                    <p className="catalog-review-card__comment">
                      &ldquo;{rev.comment}&rdquo;
                    </p>

                    <div className="catalog-review-card__footer">
                      <span className="catalog-review-card__author">
                        Oleh <strong>{rev.reviewerName}</strong>
                      </span>

                      <button
                        type="button"
                        className="catalog-review-card__delete"
                        onClick={() => deleteReview(rev.id)}
                      >
                        Hapus Catatan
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
