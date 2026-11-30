/**
 * src/services/animeService.ts
 * Service pemanggilan Jikan API v4 (MyAnimeList Public API tanpa API key).
 */

import {
  CatalogDetail,
  CatalogItem,
  CatalogSort,
  PaginatedCatalogResponse,
} from '../types/catalog';

const JIKAN_BASE_URL = 'https://api.jikan.moe/v4';

interface JikanAnimeRaw {
  mal_id: number;
  url?: string;
  title: string;
  title_english?: string | null;
  title_japanese?: string | null;
  synopsis?: string | null;
  score?: number | null;
  year?: number | null;
  status?: string | null;
  episodes?: number | null;
  rating?: string | null;
  aired?: {
    prop?: {
      from?: {
        year?: number | null;
      };
    };
    string?: string | null;
  };
  images?: {
    webp?: {
      image_url?: string;
      large_image_url?: string;
    };
    jpg?: {
      image_url?: string;
      large_image_url?: string;
    };
  };
  studios?: { name: string }[];
  genres?: { name: string }[];
  themes?: { name: string }[];
}

/** Cache in-memory agar navigasi dan featured anime tidak terkena rate-limit 429 berulang */
const animeCache = new Map<string, unknown>();

const delay = (ms: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Helper fetch dengan retry otomatis jika terkena rate-limit HTTP 429 dari Jikan API.
 */
async function fetchJikanWithRetry<T>(
  endpoint: string,
  retries: number = 3,
  backoffMs: number = 650
): Promise<T> {
  const cacheKey = endpoint;
  if (animeCache.has(cacheKey)) {
    return animeCache.get(cacheKey) as T;
  }

  for (let attempt = 0; attempt <= retries; attempt++) {
    const response = await fetch(`${JIKAN_BASE_URL}${endpoint}`);

    if (response.status === 429 && attempt < retries) {
      await delay(backoffMs * (attempt + 1));
      continue;
    }

    if (!response.ok) {
      throw new Error(
        `Gagal memuat data dari Jikan API (HTTP ${response.status}).`
      );
    }

    const json = (await response.json()) as T;
    animeCache.set(cacheKey, json);
    return json;
  }

  throw new Error('Batas percobaan koneksi ke Jikan API habis.');
}

function mapRawToCatalogItem(
  raw: JikanAnimeRaw,
  badgeText?: string
): CatalogItem {
  const imageUrl =
    raw.images?.webp?.large_image_url ||
    raw.images?.webp?.image_url ||
    raw.images?.jpg?.large_image_url ||
    raw.images?.jpg?.image_url ||
    '';

  const studioNames =
    raw.studios && raw.studios.length > 0
      ? raw.studios.map((s) => s.name).join(', ')
      : 'Anime Studio';

  const releaseYear =
    raw.year || raw.aired?.prop?.from?.year || 'N/A';

  const tags = [
    ...(raw.genres?.map((g) => g.name) || []),
    ...(raw.themes?.map((t) => t.name) || []),
  ].slice(0, 4);

  return {
    id: String(raw.mal_id),
    type: 'anime',
    title: raw.title,
    subtitle: studioNames,
    imageUrl,
    score: typeof raw.score === 'number' ? raw.score : null,
    year: releaseYear,
    tags: tags.length > 0 ? tags : ['Anime'],
    synopsis:
      raw.synopsis ||
      'Sinopsis belum tersedia untuk judul anime ini.',
    badgeText,
  };
}

/**
 * Mencari daftar anime dari Jikan API v4 dengan pagination dan sorting.
 */
export async function searchAnime(
  query: string,
  page: number = 1,
  sort: CatalogSort = 'popularity'
): Promise<PaginatedCatalogResponse> {
  const params = new URLSearchParams();
  params.set('page', String(Math.max(1, page)));
  params.set('limit', '12');
  params.set('sfw', 'true');

  const trimmedQuery = query.trim();
  if (trimmedQuery) {
    params.set('q', trimmedQuery);
  }

  switch (sort) {
    case 'score':
      params.set('order_by', 'score');
      params.set('sort', 'desc');
      break;
    case 'title':
      params.set('order_by', 'title');
      params.set('sort', 'asc');
      break;
    case 'year':
      params.set('order_by', 'start_date');
      params.set('sort', 'desc');
      break;
    case 'popularity':
    default:
      params.set('order_by', 'members');
      params.set('sort', 'desc');
      break;
  }

  interface JikanSearchResponse {
    data: JikanAnimeRaw[];
    pagination?: {
      last_visible_page?: number;
      has_next_page?: boolean;
      current_page?: number;
      items?: {
        total?: number;
      };
    };
  }

  const res = await fetchJikanWithRetry<JikanSearchResponse>(
    `/anime?${params.toString()}`
  );

  const items = (res.data || []).map((item) => mapRawToCatalogItem(item));

  return {
    items,
    currentPage: res.pagination?.current_page || page,
    totalPages: res.pagination?.last_visible_page || 1,
    totalItems: res.pagination?.items?.total || items.length,
    hasNextPage: Boolean(res.pagination?.has_next_page),
  };
}

/**
 * Mengambil detail lengkap satu anime berdasarkan MAL ID.
 */
export async function getAnimeById(id: string): Promise<CatalogDetail> {
  interface JikanSingleResponse {
    data: JikanAnimeRaw;
  }

  let raw: JikanAnimeRaw;
  try {
    const res = await fetchJikanWithRetry<JikanSingleResponse>(
      `/anime/${encodeURIComponent(id)}/full`
    );
    raw = res.data;
  } catch {
    const res = await fetchJikanWithRetry<JikanSingleResponse>(
      `/anime/${encodeURIComponent(id)}`
    );
    raw = res.data;
  }

  const base = mapRawToCatalogItem(raw);

  return {
    ...base,
    fullSynopsis:
      raw.synopsis ||
      'Sinopsis lengkap belum tersedia untuk judul anime ini.',
    status: raw.status || 'Unknown',
    episodesOrPages: raw.episodes ? `${raw.episodes} Episode` : 'Movie / Ongoing',
    publisherOrStudio: base.subtitle,
    externalUrl: raw.url || `https://myanimelist.net/anime/${raw.mal_id}`,
    additionalInfo: [
      { label: 'Judul Bahasa Inggris', value: raw.title_english || raw.title },
      { label: 'Judul Jepang', value: raw.title_japanese || '-' },
      { label: 'Status Tayang', value: raw.status || '-' },
      { label: 'Periode Tayang', value: raw.aired?.string || String(base.year) },
      { label: 'Rating Usia', value: raw.rating || '-' },
    ],
  };
}

/**
 * Mengambil 3 Anime Favorit Pilihan langsung dari Jikan API v4 berdasarkan MAL ID:
 * 1) Hyouka (12189)
 * 2) Boku no Hero Academia Final Season (60098)
 * 3) Seishun Buta Yarou wa Yumemiru Shoujo no Yume wo Minai (38329)
 */
export async function getFeaturedFavoriteAnime(): Promise<CatalogItem[]> {
  const FAVORITE_ANIME_Targets: { id: string; badge: string }[] = [
    { id: '12189', badge: 'Anime Favorit #1 • Mystery & Slice of Life' },
    { id: '60098', badge: 'Anime Favorit #2 • Action & Superhero' },
    { id: '38329', badge: 'Anime Favorit #3 • Drama & Supernatural Movie' },
  ];

  interface JikanSingleResponse {
    data: JikanAnimeRaw;
  }

  const results: CatalogItem[] = [];

  for (let i = 0; i < FAVORITE_ANIME_Targets.length; i++) {
    const target = FAVORITE_ANIME_Targets[i];
    const endpoint = `/anime/${target.id}`;
    const wasCached = animeCache.has(endpoint);

    if (i > 0 && !wasCached) {
      // Jeda 420ms antar request agar aman dari rate-limit Jikan API
      await delay(420);
    }

    const res = await fetchJikanWithRetry<JikanSingleResponse>(endpoint, 3, 600);
    if (res?.data) {
      results.push(mapRawToCatalogItem(res.data, target.badge));
    }
  }

  return results;
}
