/**
 * src/types/catalog.ts
 * Definisi tipe data TypeScript untuk fitur Katalog Buku & Anime.
 */

export type CatalogType = 'anime' | 'book';

export type CatalogSort = 'popularity' | 'score' | 'title' | 'year';

export interface CatalogItem {
  id: string;
  type: CatalogType;
  title: string;
  subtitle: string; // Studio / Author
  imageUrl: string;
  score: number | null;
  year: number | string | null;
  tags: string[];
  synopsis: string;
  badgeText?: string;
}

export interface CatalogDetail extends CatalogItem {
  fullSynopsis: string;
  status?: string;
  episodesOrPages?: string;
  publisherOrStudio?: string;
  externalUrl?: string;
  additionalInfo?: { label: string; value: string }[];
}

export interface PaginatedCatalogResponse {
  items: CatalogItem[];
  currentPage: number;
  totalPages: number;
  totalItems: number;
  hasNextPage: boolean;
}

export interface CatalogReview {
  id: string;
  itemId: string;
  itemType: CatalogType;
  itemTitle: string;
  itemImageUrl: string;
  rating: number; // 1 - 10
  reviewerName: string;
  comment: string;
  updatedAt: number;
}

export interface ReviewFormValues {
  reviewerName: string;
  rating: number;
  comment: string;
}
