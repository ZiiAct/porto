/**
 * src/pages/catalog/CatalogExplorePage.tsx
 * Index Route (/katalog):
 * 1. Menampilkan Sorotan 3 Anime & 3 Buku Favorit Pilihan (live fetch dari API).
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

  // Sinkronkan searchInput jika URL berubah (misal tombol Back/Forward browser)
  useEffect(() => {
    setSearchInput(queryParam);
  }, [queryParam]);

  // Update URL searchParams ketika nilai debouncedQuery berubah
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

  /* ── 3. SERVER STATE #1: Fetch 3 Anime & 3 Buku Favorit Pilihan ── */
  const featuredState = useCatalogFetch<{
    anime: CatalogItem[];
    books: CatalogItem[];
  }>(async () => {
    const [animeList, bookList] = await Promise.all([
      getFeaturedFavoriteAnime(),
      getFeaturedFavoriteBooks(),
    ]);
    return { anime: animeList, books: bookList };
  }, []);

  /* ── 4. SERVER STATE #2: Fetch Katalog Utama sesuai URL State ── */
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

  /* Filter daftar item sorotan (3 Anime & 3 Buku Favorit) */
  const featuredItems: CatalogItem[] = (() => {
    if (!featuredState.data) return [];
    if (featuredTab === 'anime') return featuredState.data.anime;
    if (featuredTab === 'book') return featuredState.data.books;
    return [...featuredState.data.anime, ...featuredState.data.books];
  })();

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
              Semua Pilihan (6)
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

        {featuredState.isLoading && (
          <StateFeedback
            variant="loading"
            title="Memuat 3 Anime & 3 Buku Favorit Pilihan dari API..."
            description="Mengambil data real-time dari Jikan API v4 dan Open Library API."
          />
        )}

        {!featuredState.isLoading && featuredState.error && (
          <StateFeedback
            variant="error"
            title="Gagal memuat koleksi rekomendasi"
            description={featuredState.error}
            actionLabel="Coba Lagi"
            onAction={featuredState.refetch}
          />
        )}

        {!featuredState.isLoading &&
          !featuredState.error &&
          featuredItems.length > 0 && (
            <div className="catalog-grid">
              {featuredItems.map((item) => (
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
            title={`Sedang mencari data ${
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
