/**
 * src/pages/catalog/CatalogExplorePage.tsx
 * Index Route (/katalog):
 * 1. Menampilkan Sorotan 3 Anime & 3 Buku Favorit Pilihan dengan state loading
 *    terpisah (non-blocking) antara Anime dan Buku.
 * 2. Menampilkan Katalog Interaktif Utama dengan Search, Filter, Sorting, dan
 *    Pagination yang tersinkronisasi penuh dengan URL State (useSearchParams).
 */

import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  CatalogItem,
  CatalogSort,
  CatalogType,
  PaginatedCatalogResponse,
} from '../../types/catalog';
import {
  getFeaturedFavoriteAnime,
  searchAnime,
} from '../../services/animeService';
import {
  getFeaturedFavoriteBooks,
  searchBooks,
} from '../../services/bookService';
import { useCatalogContext } from '../../context/CatalogContext';
import { useCatalogFetch } from '../../hooks/useCatalogFetch';
import { useDebounce } from '../../hooks/useDebounce';

import CatalogCard from '../../components/catalog/CatalogCard';
import SearchFilterBar from '../../components/catalog/SearchFilterBar';
import PaginationBar from '../../components/catalog/PaginationBar';
import StateFeedback from '../../components/catalog/StateFeedback';

type FeaturedTab = 'all' | 'anime' | 'book';

export default function CatalogExplorePage() {
  const { isFavorite, toggleFavorite } = useCatalogContext();

  /* ── 1. LOCAL STATE: Tab Sorotan 3 Anime & 3 Buku Favorit ── */
  const [featuredTab, setFeaturedTab] = useState<FeaturedTab>('all');

  /* ── 2. URL STATE (useSearchParams): type, q, sort, page ── */
  const [searchParams, setSearchParams] = useSearchParams();

  const rawType = searchParams.get('type');
  const activeType: CatalogType = rawType === 'book' ? 'book' : 'anime';

  const queryParam: string = searchParams.get('q') || '';

  const rawSort = searchParams.get('sort');
  const sortBy: CatalogSort =
    rawSort === 'score' ||
    rawSort === 'title' ||
    rawSort === 'year' ||
    rawSort === 'popularity'
      ? rawSort
      : 'popularity';

  const rawPage = parseInt(searchParams.get('page') || '1', 10);
  const currentPage: number =
    Number.isNaN(rawPage) || rawPage < 1 ? 1 : rawPage;

  /* Controlled input pencarian lokal yang di-debounce ke URL State */
  const [searchInput, setSearchInput] = useState<string>(queryParam);
  const debouncedQuery = useDebounce<string>(searchInput, 450);

  useEffect(() => {
    setSearchInput(queryParam);
  }, [queryParam]);

  useEffect(() => {
    if (debouncedQuery.trim() === queryParam.trim()) return;
    const next = new URLSearchParams(searchParams);
    if (debouncedQuery.trim()) {
      next.set('q', debouncedQuery.trim());
    } else {
      next.delete('q');
    }
    next.set('page', '1');
    setSearchParams(next, { replace: true });
  }, [debouncedQuery, queryParam, searchParams, setSearchParams]);

  /* ── 3. SERVER STATE TERPISAH: 3 Buku Favorit & 3 Anime Favorit ── */
  const featuredBooksState = useCatalogFetch<CatalogItem[]>(
    () => getFeaturedFavoriteBooks(),
    []
  );

  const featuredAnimeState = useCatalogFetch<CatalogItem[]>(
    () => getFeaturedFavoriteAnime(),
    []
  );

  /* ── 4. SERVER STATE KATALOG UTAMA ── */
  const catalogState = useCatalogFetch<PaginatedCatalogResponse>(async () => {
    if (activeType === 'anime') {
      return searchAnime(queryParam, currentPage, sortBy);
    }
    return searchBooks(queryParam, currentPage, sortBy);
  }, [activeType, queryParam, currentPage, sortBy]);

  /* Handler perubahan URL State */
  const handleTypeChange = (nextType: CatalogType): void => {
    const next = new URLSearchParams(searchParams);
    next.set('type', nextType);
    next.set('page', '1');
    setSearchParams(next);
  };

  const handleSortChange = (nextSort: CatalogSort): void => {
    const next = new URLSearchParams(searchParams);
    next.set('sort', nextSort);
    next.set('page', '1');
    setSearchParams(next);
  };

  const handlePageChange = (nextPage: number): void => {
    const next = new URLSearchParams(searchParams);
    next.set('page', String(Math.max(1, nextPage)));
    setSearchParams(next);
  };

  const handleClearSearch = (): void => {
    setSearchInput('');
    const next = new URLSearchParams(searchParams);
    next.delete('q');
    next.set('page', '1');
    setSearchParams(next);
  };

  /* Menentukan daftar item, loading, dan error sesuai tab sorotan yang aktif */
  const animeItems = featuredAnimeState.data || [];
  const bookItems = featuredBooksState.data || [];

  const visibleFeaturedItems: CatalogItem[] =
    featuredTab === 'anime'
      ? animeItems
      : featuredTab === 'book'
      ? bookItems
      : [...animeItems, ...bookItems];

  const isFeaturedLoading: boolean =
    featuredTab === 'anime'
      ? featuredAnimeState.isLoading
      : featuredTab === 'book'
      ? featuredBooksState.isLoading
      : featuredAnimeState.isLoading &&
        featuredBooksState.isLoading &&
        visibleFeaturedItems.length === 0;

  const featuredError: string | null =
    featuredTab === 'anime'
      ? featuredAnimeState.error
      : featuredTab === 'book'
      ? featuredBooksState.error
      : visibleFeaturedItems.length === 0
      ? featuredAnimeState.error || featuredBooksState.error
      : null;

  const handleRetryFeatured = (): void => {
    if (featuredTab === 'anime' || featuredAnimeState.error) {
      featuredAnimeState.refetch();
    }
    if (featuredTab === 'book' || featuredBooksState.error) {
      featuredBooksState.refetch();
    }
  };

  return (
    <div className="catalog-explore">
      {/* ── SECTION 1: SOROTAN 3 ANIME & 3 BUKU FAVORIT PILIHAN ── */}
      <section
        className="catalog-featured-section"
        aria-label="Sorotan Anime dan Buku Favorit Pilihan"
      >
        <div className="catalog-section-header">
          <div>
            <span className="catalog-section-header__tag">
              KOLEKSI REKOMENDASI UTAMA
            </span>
            <h2 className="catalog-section-header__title">
              3 Anime &amp; 3 Buku Favorit Pilihan
            </h2>
          </div>

          <div
            className="catalog-featured-tabs"
            role="tablist"
            aria-label="Filter koleksi rekomendasi"
          >
            <button
              type="button"
              role="tab"
              aria-selected={featuredTab === 'all'}
              className={`catalog-featured-tab ${
                featuredTab === 'all' ? 'is-active' : ''
              }`}
              onClick={() => setFeaturedTab('all')}
            >
              Semua Pilihan ({animeItems.length + bookItems.length || 6})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={featuredTab === 'anime'}
              className={`catalog-featured-tab ${
                featuredTab === 'anime' ? 'is-active' : ''
              }`}
              onClick={() => setFeaturedTab('anime')}
            >
              3 Anime Favorit
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={featuredTab === 'book'}
              className={`catalog-featured-tab ${
                featuredTab === 'book' ? 'is-active' : ''
              }`}
              onClick={() => setFeaturedTab('book')}
            >
              3 Buku Favorit
            </button>
          </div>
        </div>

        {isFeaturedLoading && (
          <StateFeedback
            variant="loading"
            title="Memuat Koleksi Favorit Pilihan dari API..."
            description="Mengambil data real-time dari Public API..."
          />
        )}

        {!isFeaturedLoading && featuredError && (
          <StateFeedback
            variant="error"
            title="Gagal memuat koleksi rekomendasi"
            description={featuredError}
            actionLabel="Coba Lagi"
            onAction={handleRetryFeatured}
          />
        )}

        {visibleFeaturedItems.length > 0 && (
          <div className="catalog-grid">
            {visibleFeaturedItems.map((item) => (
              <CatalogCard
                key={`featured-${item.type}-${item.id}`}
                item={item}
                isFavorite={isFavorite(item.id, item.type)}
                onToggleFavorite={toggleFavorite}
              />
            ))}
          </div>
        )}
      </section>

      {/* ── SECTION 2: KATALOG INTERAKTIF UTAMA (SEARCH, FILTER, SORT, PAGINATION) ── */}
      <section
        className="catalog-directory-section"
        aria-label="Direktori Katalog Pencarian"
      >
        <div className="catalog-section-header">
          <div>
            <span className="catalog-section-header__tag">
              DIREKTORI PUBLIK INTERAKTIF
            </span>
            <h2 className="catalog-section-header__title">
              Jelajahi Katalog {activeType === 'anime' ? 'Anime' : 'Buku'}
            </h2>
          </div>
        </div>

        {/* Reusable Component: SearchFilterBar */}
        <SearchFilterBar
          activeType={activeType}
          searchQuery={searchInput}
          sortBy={sortBy}
          onTypeChange={handleTypeChange}
          onQueryChange={setSearchInput}
          onSortChange={handleSortChange}
          onClearSearch={handleClearSearch}
        />

        {/* Conditional Rendering: Loading / Error / Empty / Data Grid */}
        {catalogState.isLoading && (
          <StateFeedback
            variant="loading"
            title={`Sedang memuat data ${
              activeType === 'anime' ? 'anime' : 'buku'
            }...`}
            description="Menghubungi endpoint API publik..."
          />
        )}

        {!catalogState.isLoading && catalogState.error && (
          <StateFeedback
            variant="error"
            title="Gagal memuat katalog"
            description={catalogState.error}
            actionLabel="Coba Lagi"
            onAction={catalogState.refetch}
          />
        )}

        {!catalogState.isLoading &&
          !catalogState.error &&
          catalogState.data &&
          catalogState.data.items.length === 0 && (
            <StateFeedback
              variant="empty"
              title="Tidak ada hasil yang ditemukan"
              description={`Pencarian "${queryParam}" pada katalog ${
                activeType === 'anime' ? 'Anime' : 'Buku'
              } tidak menemukan hasil yang cocok.`}
              actionLabel="Reset Pencarian"
              onAction={handleClearSearch}
            />
          )}

        {!catalogState.isLoading &&
          !catalogState.error &&
          catalogState.data &&
          catalogState.data.items.length > 0 && (
            <>
              <div className="catalog-grid">
                {catalogState.data.items.map((item) => (
                  <CatalogCard
                    key={`${item.type}-${item.id}`}
                    item={item}
                    isFavorite={isFavorite(item.id, item.type)}
                    onToggleFavorite={toggleFavorite}
                  />
                ))}
              </div>

              {/* Reusable Component: PaginationBar */}
              <PaginationBar
                currentPage={catalogState.data.currentPage}
                totalPages={catalogState.data.totalPages}
                hasNextPage={catalogState.data.hasNextPage}
                onPageChange={handlePageChange}
              />
            </>
          )}
      </section>
    </div>
  );
}
