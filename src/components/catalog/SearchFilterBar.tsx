/**
 * src/components/catalog/SearchFilterBar.tsx
 * Komponen Reusable #2: Kontrol pencarian kata kunci, tab kategori (Anime / Buku),
 * serta dropdown pengurutan (Sorting) yang terhubung ke URL State.
 */

import { CatalogSort, CatalogType } from '../../types/catalog';

export interface SearchFilterBarProps {
  activeType: CatalogType;
  searchQuery: string;
  sortBy: CatalogSort;
  onTypeChange: (nextType: CatalogType) => void;
  onQueryChange: (nextQuery: string) => void;
  onSortChange: (nextSort: CatalogSort) => void;
  onClearSearch: () => void;
}

export default function SearchFilterBar({
  activeType,
  searchQuery,
  sortBy,
  onTypeChange,
  onQueryChange,
  onSortChange,
  onClearSearch,
}: SearchFilterBarProps) {
  return (
    <div className="catalog-filter-bar">
      {/* Pilihan Kategori: Anime vs Buku */}
      <div
        className="catalog-type-tabs"
        role="tablist"
        aria-label="Pilih kategori katalog"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeType === 'anime'}
          className={`catalog-type-tab ${
            activeType === 'anime' ? 'is-active' : ''
          }`}
          onClick={() => onTypeChange('anime')}
        >
          🎬 Katalog Anime (Jikan API)
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeType === 'book'}
          className={`catalog-type-tab ${
            activeType === 'book' ? 'is-active' : ''
          }`}
          onClick={() => onTypeChange('book')}
        >
          📚 Katalog Buku (Open Library)
        </button>
      </div>

      {/* Input Pencarian & Dropdown Sorting */}
      <div className="catalog-controls-row">
        <div className="catalog-search-wrap">
          <input
            type="search"
            className="catalog-search-input"
            placeholder={
              activeType === 'anime'
                ? 'Cari judul anime (contoh: Hyouka, Steins Gate, Naruto)...'
                : 'Cari judul buku atau penulis (contoh: Three Days of Happiness, Petit Prince)...'
            }
            value={searchQuery}
            onChange={(e) => onQueryChange(e.target.value)}
            aria-label="Cari judul di katalog"
          />
          {searchQuery && (
            <button
              type="button"
              className="catalog-search-clear"
              onClick={onClearSearch}
              aria-label="Bersihkan kata kunci pencarian"
            >
              Reset
            </button>
          )}
        </div>

        <div className="catalog-sort-wrap">
          <label htmlFor="catalog-sort-select" className="catalog-sort-label">
            Urutkan:
          </label>
          <select
            id="catalog-sort-select"
            className="catalog-sort-select"
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value as CatalogSort)}
          >
            <option value="popularity">Terpopuler</option>
            <option value="score">Rating / Skor Tertinggi</option>
            <option value="title">Judul (A - Z)</option>
            <option value="year">Tahun Terbit Terbaru</option>
          </select>
        </div>
      </div>
    </div>
  );
}
