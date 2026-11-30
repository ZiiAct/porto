/**
 * src/services/bookService.ts
 * ============================================================================
 * Service Pemanggilan Open Library API (https://openlibrary.org tanpa API key)
 * Dilengkapi dengan:
 * - fetchWithTimeout (AbortController 8000ms) agar tidak pernah hang
 * - Caching berlapis (In-Memory + sessionStorage) & In-Flight Request Deduplication
 * ============================================================================
 */

import {
  CatalogDetail,
  CatalogItem,
  CatalogSort,
  PaginatedCatalogResponse,
} from '../types/catalog';
import { fetchWithTimeout } from './animeService';

const OPEN_LIBRARY_BASE = 'https://openlibrary.org';
const SESSION_PREFIX = 'portoziyad_book_cache_v2_';

interface OpenLibrarySearchDoc {
  key: string; // e.g. "/works/OL12345W"
  title: string;
  author_name?: string[];
  first_publish_year?: number;
  cover_i?: number;
  ratings_average?: number;
  subject?: string[];
  edition_count?: number;
  number_of_pages_median?: number;
}

interface OpenLibraryWorkRaw {
  key: string;
  title: string;
  description?: string | { type?: string; value?: string };
  covers?: number[];
  subjects?: string[];
  first_publish_date?: string;
}

const bookMemoryCache = new Map<string, unknown>();
const bookSummaryLookup = new Map<string, CatalogItem>();
const inFlightBookRequests = new Map<string, Promise<unknown>>();

function getBookCache<T>(key: string): T | null {
  if (bookMemoryCache.has(key)) {
    return bookMemoryCache.get(key) as T;
  }
  try {
    const raw = window.sessionStorage.getItem(SESSION_PREFIX + key);
    if (raw) {
      const parsed = JSON.parse(raw) as T;
      bookMemoryCache.set(key, parsed);
      return parsed;
    }
  } catch {
    // Abaikan jika sessionStorage tidak tersedia
  }
  return null;
}

function setBookCache<T>(key: string, data: T): void {
  bookMemoryCache.set(key, data);
  try {
    window.sessionStorage.setItem(SESSION_PREFIX + key, JSON.stringify(data));
  } catch {
    // Abaikan jika sessionStorage penuh
  }
}

async function withBookDeduplication<T>(
  key: string,
  fn: () => Promise<T>
): Promise<T> {
  const cached = getBookCache<T>(key);
  if (cached !== null) {
    return cached;
  }

  if (inFlightBookRequests.has(key)) {
    return inFlightBookRequests.get(key) as Promise<T>;
  }

  const promise = fn()
    .then((result) => {
      setBookCache(key, result);
      inFlightBookRequests.delete(key);
      return result;
    })
    .catch((err) => {
      inFlightBookRequests.delete(key);
      throw err;
    });

  inFlightBookRequests.set(key, promise);
  return promise;
}

/**
 * Membuat SVG placeholder cover yang rapi apabila buku tidak memiliki cover_i di Open Library.
 */
function createFallbackBookCover(title: string, subtitle: string): string {
  const safeTitle = title.slice(0, 28).replace(/[<>&"']/g, '');
  const safeAuthor = subtitle.slice(0, 24).replace(/[<>&"']/g, '');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="600" viewBox="0 0 400 600">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#1e1b4b"/>
        <stop offset="100%" stop-color="#312e81"/>
      </linearGradient>
    </defs>
    <rect width="400" height="600" fill="url(#bg)"/>
    <rect x="28" y="28" width="344" height="544" rx="12" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="2"/>
    <text x="200" y="260" text-anchor="middle" fill="#f8fafc" font-family="Georgia, serif" font-size="22" font-weight="bold">${safeTitle}</text>
    <text x="200" y="310" text-anchor="middle" fill="#a5b4fc" font-family="sans-serif" font-size="15">${safeAuthor}</text>
    <text x="200" y="520" text-anchor="middle" fill="rgba(255,255,255,0.45)" font-family="monospace" font-size="12">OPEN LIBRARY ARCHIVE</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function cleanWorkId(rawKey: string): string {
  return rawKey.replace('/works/', '').replace(/\//g, '').trim();
}

function mapDocToCatalogItem(
  doc: OpenLibrarySearchDoc,
  badgeText?: string
): CatalogItem {
  const workId = cleanWorkId(doc.key);
  const author =
    doc.author_name && doc.author_name.length > 0
      ? doc.author_name.slice(0, 2).join(', ')
      : 'Penulis Tidak Diketahui';

  const imageUrl = doc.cover_i
    ? `https://covers.openlibrary.org/b/id/${doc.cover_i}-M.jpg`
    : createFallbackBookCover(doc.title, author);

  const normalizedScore =
    typeof doc.ratings_average === 'number'
      ? Math.round(doc.ratings_average * 2 * 10) / 10
      : null;

  const subjects = (doc.subject || []).slice(0, 4);

  const item: CatalogItem = {
    id: workId,
    type: 'book',
    title: doc.title,
    subtitle: author,
    imageUrl,
    score: normalizedScore,
    year: doc.first_publish_year || 'N/A',
    tags: subjects.length > 0 ? subjects : ['Literature', 'Book'],
    synopsis: `Karya literatur oleh ${author}${
      doc.first_publish_year
        ? ` (terbit pertama tahun ${doc.first_publish_year})`
        : ''
    }${
      doc.number_of_pages_median
        ? ` • sekitar ${doc.number_of_pages_median} halaman`
        : ''
    }.`,
    badgeText,
  };

  bookSummaryLookup.set(workId, item);
  return item;
}

/**
 * Mencari daftar buku dari Open Library API dengan pagination dan sorting.
 */
export async function searchBooks(
  query: string,
  page: number = 1,
  sort: CatalogSort = 'popularity'
): Promise<PaginatedCatalogResponse> {
  const safePage = Math.max(1, page);
  const effectiveQuery = query.trim() || 'subject:fiction';
  const cacheKey = `search_${effectiveQuery}_${safePage}_${sort}`;

  return withBookDeduplication<PaginatedCatalogResponse>(cacheKey, async () => {
    const params = new URLSearchParams();
    params.set('q', effectiveQuery);
    params.set('page', String(safePage));
    params.set('limit', '12');
    params.set(
      'fields',
      'key,title,author_name,first_publish_year,cover_i,ratings_average,subject,edition_count,number_of_pages_median'
    );

    if (sort === 'year') {
      params.set('sort', 'new');
    } else if (sort === 'score') {
      params.set('sort', 'rating');
    }

    const endpoint = `${OPEN_LIBRARY_BASE}/search.json?${params.toString()}`;

    interface OpenLibrarySearchResponse {
      numFound: number;
      docs: OpenLibrarySearchDoc[];
    }

    const response = await fetchWithTimeout(endpoint, {}, 8000);
    if (!response.ok) {
      throw new Error(
        `Gagal memuat data dari Open Library API (HTTP ${response.status}).`
      );
    }

    const data = (await response.json()) as OpenLibrarySearchResponse;
    const mapped = (data.docs || []).map((doc) => mapDocToCatalogItem(doc));

    const sortedItems = [...mapped].sort((a, b) => {
      if (sort === 'title') {
        return a.title.localeCompare(b.title);
      }
      if (sort === 'score') {
        return (b.score || 0) - (a.score || 0);
      }
      if (sort === 'year') {
        return (Number(b.year) || 0) - (Number(a.year) || 0);
      }
      return 0;
    });

    const totalItems = data.numFound || sortedItems.length;
    const totalPages = Math.max(1, Math.min(100, Math.ceil(totalItems / 12)));

    return {
      items: sortedItems,
      currentPage: safePage,
      totalPages,
      totalItems,
      hasNextPage: safePage < totalPages,
    };
  });
}

/**
 * Mengambil detail lengkap buku dari Open Library Works API (/works/{workId}.json).
 */
export async function getBookById(workId: string): Promise<CatalogDetail> {
  const cleanId = cleanWorkId(workId);
  const cacheKey = `detail_${cleanId}`;

  return withBookDeduplication<CatalogDetail>(cacheKey, async () => {
    const endpoint = `${OPEN_LIBRARY_BASE}/works/${encodeURIComponent(
      cleanId
    )}.json`;

    const response = await fetchWithTimeout(endpoint, {}, 8000);
    if (!response.ok) {
      throw new Error(
        `Gagal memuat detail buku dari Open Library (HTTP ${response.status}).`
      );
    }

    const raw = (await response.json()) as OpenLibraryWorkRaw;
    const cachedSummary = bookSummaryLookup.get(cleanId);

    const descriptionText =
      typeof raw.description === 'string'
        ? raw.description
        : raw.description?.value ||
          cachedSummary?.synopsis ||
          'Deskripsi detail belum tersedia di arsip Open Library untuk edisi buku ini.';

    const coverId = raw.covers && raw.covers.length > 0 ? raw.covers[0] : null;
    const imageUrl = coverId
      ? `https://covers.openlibrary.org/b/id/${coverId}-L.jpg`
      : cachedSummary?.imageUrl ||
        createFallbackBookCover(
          raw.title || 'Book',
          cachedSummary?.subtitle || 'Open Library'
        );

    const subjects = (
      raw.subjects ||
      cachedSummary?.tags || ['Literature']
    ).slice(0, 8);

    return {
      id: cleanId,
      type: 'book',
      title: raw.title || cachedSummary?.title || 'Judul Buku',
      subtitle: cachedSummary?.subtitle || 'Open Library Author',
      imageUrl,
      score: cachedSummary?.score ?? null,
      year:
        raw.first_publish_date ||
        cachedSummary?.year ||
        'Arsip Klasik / Modern',
      tags: subjects,
      synopsis: descriptionText,
      fullSynopsis: descriptionText,
      status: 'Published Work',
      episodesOrPages: 'Buku / Literatur',
      publisherOrStudio: cachedSummary?.subtitle || 'Open Library Works',
      externalUrl: `https://openlibrary.org/works/${cleanId}`,
      additionalInfo: [
        { label: 'Open Library Work ID', value: cleanId },
        {
          label: 'Penulis',
          value: cachedSummary?.subtitle || 'Tercatat di Open Library',
        },
        {
          label: 'Tahun / Tanggal Terbit',
          value: String(raw.first_publish_date || cachedSummary?.year || '-'),
        },
        {
          label: 'Subjek / Kategori',
          value: subjects.slice(0, 4).join(', ') || '-',
        },
      ],
    };
  });
}

/**
 * Mengambil 3 Buku Favorit Pilihan langsung dari Open Library API (search.json):
 * 1) Three Days of Happiness (Sugaru Miaki)
 * 2) Le Petit Prince (Antoine de Saint-Exupéry)
 * 3) Confessions (Kanae Minato)
 */
export async function getFeaturedFavoriteBooks(): Promise<CatalogItem[]> {
  const FAVORITE_BOOK_QUERIES: {
    query: string;
    fallbackId: string;
    fallbackTitle: string;
    fallbackAuthor: string;
    badge: string;
  }[] = [
    {
      query: 'Three Days of Happiness Sugaru Miaki',
      fallbackId: 'OL20876419W',
      fallbackTitle: 'Three Days of Happiness',
      fallbackAuthor: 'Sugaru Miaki',
      badge: 'Buku Favorit #1 • Philosophical Fiction & Light Novel',
    },
    {
      query: 'Le Petit Prince Antoine de Saint-Exupery',
      fallbackId: 'OL1095462W',
      fallbackTitle: 'Le Petit Prince',
      fallbackAuthor: 'Antoine de Saint-Exupéry',
      badge: 'Buku Favorit #2 • Classic Novella & Fable',
    },
    {
      query: 'Confessions Kanae Minato',
      fallbackId: 'OL17352669W',
      fallbackTitle: 'Confessions (Kokuhaku)',
      fallbackAuthor: 'Kanae Minato',
      badge: 'Buku Favorit #3 • Psychological Mystery Thriller',
    },
  ];

  const cacheKey = 'featured_favorite_books_3';

  return withBookDeduplication<CatalogItem[]>(cacheKey, async () => {
    interface OpenLibrarySearchResponse {
      docs: OpenLibrarySearchDoc[];
    }

    const settled = await Promise.allSettled(
      FAVORITE_BOOK_QUERIES.map(async (target) => {
        const params = new URLSearchParams({
          q: target.query,
          limit: '3',
          fields:
            'key,title,author_name,first_publish_year,cover_i,ratings_average,subject,number_of_pages_median',
        });
        const endpoint = `${OPEN_LIBRARY_BASE}/search.json?${params.toString()}`;

        const res = await fetchWithTimeout(endpoint, {}, 8000);
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        const data = (await res.json()) as OpenLibrarySearchResponse;
        const bestDoc =
          data.docs?.find((d) => d.cover_i) || data.docs?.[0];

        if (bestDoc) {
          return mapDocToCatalogItem(bestDoc, target.badge);
        }

        throw new Error('Doc not found');
      })
    );

    return settled.map((result, idx) => {
      if (result.status === 'fulfilled') {
        return result.value;
      }
      const fb = FAVORITE_BOOK_QUERIES[idx];
      return {
        id: fb.fallbackId,
        type: 'book' as const,
        title: fb.fallbackTitle,
        subtitle: fb.fallbackAuthor,
        imageUrl: createFallbackBookCover(fb.fallbackTitle, fb.fallbackAuthor),
        score: 9.0,
        year: '2013',
        tags: ['Fiction', 'Literature'],
        synopsis: `Karya literatur pilihan oleh ${fb.fallbackAuthor}.`,
        badgeText: fb.badge,
      };
    });
  });
}
