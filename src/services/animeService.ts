/**
 * src/services/animeService.ts
 * ============================================================================
 * Service Pemanggilan Public API Anime:
 * - Primary API : Jikan API v4 (https://api.jikan.moe/v4)
 * - Fallback API: AniList GraphQL API (https://graphql.anilist.co)
 *
 * Fitur Ketahanan (Resilience):
 * 1. fetchWithTimeout menggunakan AbortController (batas 8000ms) agar tidak
 *    pernah mengalami infinite loading.
 * 2. Caching berlapis (In-Memory + sessionStorage) & In-Flight Request
 *    Deduplication agar React StrictMode tidak memicu double request.
 * 3. Eksekusi berurutan (sequential) dengan jeda 500ms pada getFeaturedFavoriteAnime()
 *    agar terhindar dari rate-limit HTTP 429 Jikan API.
 * 4. Fallback otomatis ke AniList GraphQL API (by idMal / search) jika Jikan
 *    mengalami rate-limit atau gangguan jaringan.
 * ============================================================================
 */

import {
  CatalogDetail,
  CatalogItem,
  CatalogSort,
  PaginatedCatalogResponse,
} from '../types/catalog';

const JIKAN_BASE_URL = 'https://api.jikan.moe/v4';
const ANILIST_GRAPHQL_URL = 'https://graphql.anilist.co';
const SESSION_PREFIX = 'portoziyad_anime_cache_v2_';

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

interface AniListMediaRaw {
  id: number;
  idMal?: number | null;
  siteUrl?: string | null;
  title?: {
    romaji?: string | null;
    english?: string | null;
    native?: string | null;
  };
  description?: string | null;
  averageScore?: number | null;
  seasonYear?: number | null;
  startDate?: {
    year?: number | null;
  };
  status?: string | null;
  episodes?: number | null;
  genres?: string[];
  coverImage?: {
    extraLarge?: string | null;
    large?: string | null;
  };
  studios?: {
    nodes?: { name: string }[];
  };
}

const memoryCache = new Map<string, unknown>();
const inFlightRequests = new Map<string, Promise<unknown>>();

const delay = (ms: number): Promise<void> =>
  new Promise((resolve) => window.setTimeout(resolve, ms));

/**
 * Helper fetch dengan batas waktu (timeout) menggunakan AbortController.
 */
export async function fetchWithTimeout(
  url: string,
  options: RequestInit = {},
  timeoutMs: number = 8000
): Promise<Response> {
  const controller = new AbortController();
  const timerId = window.setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
    });
    return response;
  } catch (err: unknown) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new Error(
        `Waktu koneksi habis (${timeoutMs / 1000} detik) saat menghubungi server API.`
      );
    }
    throw err;
  } finally {
    window.clearTimeout(timerId);
  }
}

function getCachedData<T>(key: string): T | null {
  if (memoryCache.has(key)) {
    return memoryCache.get(key) as T;
  }
  try {
    const raw = window.sessionStorage.getItem(SESSION_PREFIX + key);
    if (raw) {
      const parsed = JSON.parse(raw) as T;
      memoryCache.set(key, parsed);
      return parsed;
    }
  } catch {
    // Abaikan jika sessionStorage penuh atau diblokir
  }
  return null;
}

function setCachedData<T>(key: string, data: T): void {
  memoryCache.set(key, data);
  try {
    window.sessionStorage.setItem(SESSION_PREFIX + key, JSON.stringify(data));
  } catch {
    // Abaikan jika sessionStorage penuh
  }
}

/**
 * Menjalankan fungsi async dengan deduplikasi in-flight request
 * agar React StrictMode tidak memicu 2 request identik secara bersamaan.
 */
async function withDeduplication<T>(
  key: string,
  fn: () => Promise<T>
): Promise<T> {
  const cached = getCachedData<T>(key);
  if (cached !== null) {
    return cached;
  }

  if (inFlightRequests.has(key)) {
    return inFlightRequests.get(key) as Promise<T>;
  }

  const promise = fn()
    .then((result) => {
      setCachedData(key, result);
      inFlightRequests.delete(key);
      return result;
    })
    .catch((err) => {
      inFlightRequests.delete(key);
      throw err;
    });

  inFlightRequests.set(key, promise);
  return promise;
}

/**
 * Memanggil endpoint Jikan API v4 dengan retry jika terkena HTTP 429.
 */
async function fetchJikanJson<T>(
  endpoint: string,
  retries: number = 2
): Promise<T> {
  for (let attempt = 0; attempt <= retries; attempt++) {
    const response = await fetchWithTimeout(
      `${JIKAN_BASE_URL}${endpoint}`,
      {},
      7500
    );

    if (response.status === 429 && attempt < retries) {
      await delay(700 * (attempt + 1));
      continue;
    }

    if (!response.ok) {
      throw new Error(`Jikan API HTTP ${response.status}`);
    }

    return (await response.json()) as T;
  }

  throw new Error('Jikan API tidak merespons setelah beberapa percobaan.');
}

/**
 * Membersihkan tag HTML dari deskripsi AniList GraphQL.
 */
function stripHtmlTags(raw?: string | null): string {
  if (!raw) return 'Sinopsis belum tersedia untuk judul anime ini.';
  return raw
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .trim();
}

function mapJikanToCatalogItem(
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

  const releaseYear = raw.year || raw.aired?.prop?.from?.year || 'N/A';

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
      raw.synopsis || 'Sinopsis belum tersedia untuk judul anime ini.',
    badgeText,
  };
}

function mapAniListToCatalogItem(
  media: AniListMediaRaw,
  badgeText?: string
): CatalogItem {
  const malOrAnilistId = String(media.idMal || media.id);
  const title =
    media.title?.romaji ||
    media.title?.english ||
    media.title?.native ||
    'Judul Anime';
  const studios =
    media.studios?.nodes && media.studios.nodes.length > 0
      ? media.studios.nodes.map((s) => s.name).join(', ')
      : 'Anime Studio';
  const score =
    typeof media.averageScore === 'number'
      ? Math.round((media.averageScore / 10) * 10) / 10
      : null;
  const year = media.seasonYear || media.startDate?.year || 'N/A';
  const tags = (media.genres || ['Anime']).slice(0, 4);

  return {
    id: malOrAnilistId,
    type: 'anime',
    title,
    subtitle: studios,
    imageUrl:
      media.coverImage?.extraLarge || media.coverImage?.large || '',
    score,
    year,
    tags,
    synopsis: stripHtmlTags(media.description),
    badgeText,
  };
}

/**
 * Fallback ke AniList GraphQL API untuk pencarian & daftar katalog anime.
 */
async function searchAnimeViaAniList(
  query: string,
  page: number,
  sort: CatalogSort
): Promise<PaginatedCatalogResponse> {
  const gqlSort =
    sort === 'score'
      ? ['SCORE_DESC']
      : sort === 'title'
      ? ['TITLE_ROMAJI']
      : sort === 'year'
      ? ['START_DATE_DESC']
      : ['POPULARITY_DESC'];

  const graphqlQuery = `
    query ($page: Int, $perPage: Int, $search: String, $sort: [MediaSort]) {
      Page(page: $page, perPage: $perPage) {
        pageInfo {
          total
          currentPage
          lastPage
          hasNextPage
        }
        media(type: ANIME, isAdult: false, search: $search, sort: $sort) {
          id
          idMal
          title {
            romaji
            english
            native
          }
          description(asHtml: false)
          averageScore
          seasonYear
          startDate {
            year
          }
          genres
          coverImage {
            extraLarge
            large
          }
          studios(isMain: true) {
            nodes {
              name
            }
          }
        }
      }
    }
  `;

  const variables: Record<string, unknown> = {
    page: Math.max(1, page),
    perPage: 12,
    sort: gqlSort,
  };

  if (query.trim()) {
    variables.search = query.trim();
  }

  const response = await fetchWithTimeout(
    ANILIST_GRAPHQL_URL,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({ query: graphqlQuery, variables }),
    },
    8000
  );

  if (!response.ok) {
    throw new Error(
      `Gagal memuat katalog anime dari Jikan maupun AniList (HTTP ${response.status}).`
    );
  }

  interface AniListPageResponse {
    data?: {
      Page?: {
        pageInfo?: {
          total?: number;
          currentPage?: number;
          lastPage?: number;
          hasNextPage?: boolean;
        };
        media?: AniListMediaRaw[];
      };
    };
  }

  const json = (await response.json()) as AniListPageResponse;
  const pageData = json.data?.Page;
  const items = (pageData?.media || []).map((m) =>
    mapAniListToCatalogItem(m)
  );

  return {
    items,
    currentPage: pageData?.pageInfo?.currentPage || page,
    totalPages: Math.max(1, Math.min(100, pageData?.pageInfo?.lastPage || 1)),
    totalItems: pageData?.pageInfo?.total || items.length,
    hasNextPage: Boolean(pageData?.pageInfo?.hasNextPage),
  };
}

/**
 * Fallback ke AniList GraphQL API untuk mengambil 1 atau beberapa anime berdasarkan MAL ID.
 */
async function fetchAnimeByMalIdsViaAniList(
  malIds: number[]
): Promise<AniListMediaRaw[]> {
  const graphqlQuery = `
    query ($ids: [Int]) {
      Page(page: 1, perPage: 10) {
        media(idMal_in: $ids, type: ANIME) {
          id
          idMal
          siteUrl
          title {
            romaji
            english
            native
          }
          description(asHtml: false)
          averageScore
          seasonYear
          startDate {
            year
          }
          status
          episodes
          genres
          coverImage {
            extraLarge
            large
          }
          studios(isMain: true) {
            nodes {
              name
            }
          }
        }
      }
    }
  `;

  const response = await fetchWithTimeout(
    ANILIST_GRAPHQL_URL,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        query: graphqlQuery,
        variables: { ids: malIds },
      }),
    },
    8000
  );

  if (!response.ok) {
    throw new Error(`AniList API HTTP ${response.status}`);
  }

  interface AniListBatchResponse {
    data?: {
      Page?: {
        media?: AniListMediaRaw[];
      };
    };
  }

  const json = (await response.json()) as AniListBatchResponse;
  return json.data?.Page?.media || [];
}

/**
 * 1. Mencari daftar anime dari Jikan API v4 (dengan fallback otomatis ke AniList GraphQL).
 */
export async function searchAnime(
  query: string,
  page: number = 1,
  sort: CatalogSort = 'popularity'
): Promise<PaginatedCatalogResponse> {
  const safePage = Math.max(1, page);
  const trimmedQuery = query.trim();
  const cacheKey = `search_${trimmedQuery}_${safePage}_${sort}`;

  return withDeduplication<PaginatedCatalogResponse>(cacheKey, async () => {
    const params = new URLSearchParams();
    params.set('page', String(safePage));
    params.set('limit', '12');
    params.set('sfw', 'true');

    if (trimmedQuery) {
      params.set('q', trimmedQuery);
    }

    // Mapping sorting yang valid sesuai spesifikasi resmi Jikan API v4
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
        params.set('order_by', 'popularity');
        params.set('sort', 'asc');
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

    try {
      const res = await fetchJikanJson<JikanSearchResponse>(
        `/anime?${params.toString()}`,
        1
      );
      const items = (res.data || []).map((item) =>
        mapJikanToCatalogItem(item)
      );

      return {
        items,
        currentPage: res.pagination?.current_page || safePage,
        totalPages: res.pagination?.last_visible_page || 1,
        totalItems: res.pagination?.items?.total || items.length,
        hasNextPage: Boolean(res.pagination?.has_next_page),
      };
    } catch {
      // Fallback otomatis ke AniList GraphQL API apabila Jikan timeout / 429
      return searchAnimeViaAniList(trimmedQuery, safePage, sort);
    }
  });
}

/**
 * 2. Mengambil detail lengkap satu anime berdasarkan MAL ID (Jikan v4 + AniList fallback).
 */
export async function getAnimeById(id: string): Promise<CatalogDetail> {
  const cleanId = id.trim();
  const cacheKey = `detail_${cleanId}`;

  return withDeduplication<CatalogDetail>(cacheKey, async () => {
    interface JikanSingleResponse {
      data: JikanAnimeRaw;
    }

    try {
      let raw: JikanAnimeRaw;
      try {
        const res = await fetchJikanJson<JikanSingleResponse>(
          `/anime/${encodeURIComponent(cleanId)}/full`,
          1
        );
        raw = res.data;
      } catch {
        const res = await fetchJikanJson<JikanSingleResponse>(
          `/anime/${encodeURIComponent(cleanId)}`,
          1
        );
        raw = res.data;
      }

      const base = mapJikanToCatalogItem(raw);

      return {
        ...base,
        fullSynopsis:
          raw.synopsis ||
          'Sinopsis lengkap belum tersedia untuk judul anime ini.',
        status: raw.status || 'Finished Airing',
        episodesOrPages: raw.episodes
          ? `${raw.episodes} Episode`
          : 'Movie / TV Series',
        publisherOrStudio: base.subtitle,
        externalUrl: raw.url || `https://myanimelist.net/anime/${raw.mal_id}`,
        additionalInfo: [
          {
            label: 'Judul Bahasa Inggris',
            value: raw.title_english || raw.title,
          },
          { label: 'Judul Jepang', value: raw.title_japanese || '-' },
          { label: 'Status Tayang', value: raw.status || '-' },
          {
            label: 'Periode Tayang',
            value: raw.aired?.string || String(base.year),
          },
          { label: 'Rating Usia', value: raw.rating || '-' },
        ],
      };
    } catch {
      // Fallback ke AniList GraphQL berdasarkan MAL ID
      const numericId = parseInt(cleanId, 10);
      const list = await fetchAnimeByMalIdsViaAniList([numericId]);
      const media = list[0];
      if (!media) {
        throw new Error(`Detail anime dengan ID ${cleanId} tidak ditemukan.`);
      }

      const base = mapAniListToCatalogItem(media);
      return {
        ...base,
        fullSynopsis: base.synopsis,
        status: media.status || 'FINISHED',
        episodesOrPages: media.episodes
          ? `${media.episodes} Episode`
          : 'Anime',
        publisherOrStudio: base.subtitle,
        externalUrl:
          media.siteUrl || `https://myanimelist.net/anime/${cleanId}`,
        additionalInfo: [
          {
            label: 'Judul Bahasa Inggris',
            value: media.title?.english || base.title,
          },
          { label: 'Judul Jepang', value: media.title?.native || '-' },
          { label: 'Status Tayang', value: media.status || '-' },
          { label: 'Tahun Rilis', value: String(base.year) },
        ],
      };
    }
  });
}

/**
 * 3. Mengambil 3 Anime Favorit Pilihan langsung dari API berdasarkan MAL ID:
 *    - Hyouka (12189)
 *    - Boku no Hero Academia Final Season (60098)
 *    - Seishun Buta Yarou wa Yumemiru Shoujo no Yume wo Minai (38329)
 *
 * Berjalan secara SEQUENTIAL (berurutan) dengan jeda 500ms antar request Jikan,
 * disimpan di sessionStorage, dan dilengkapi fallback otomatis ke AniList GraphQL.
 */
export async function getFeaturedFavoriteAnime(): Promise<CatalogItem[]> {
  const FAVORITE_TARGETS: { malId: number; badge: string }[] = [
    { malId: 12189, badge: 'Anime Favorit #1 • Mystery & Slice of Life' },
    { malId: 60098, badge: 'Anime Favorit #2 • Action & Superhero' },
    { malId: 38329, badge: 'Anime Favorit #3 • Drama & Supernatural Movie' },
  ];

  const cacheKey = 'featured_favorite_anime_3';

  return withDeduplication<CatalogItem[]>(cacheKey, async () => {
    interface JikanSingleResponse {
      data: JikanAnimeRaw;
    }

    const results: CatalogItem[] = [];
    const missingTargets: { malId: number; badge: string }[] = [];

    // Eksekusi SEQUENTIAL dengan jeda 500ms antar request ke Jikan API
    for (let i = 0; i < FAVORITE_TARGETS.length; i++) {
      const target = FAVORITE_TARGETS[i];
      const itemCacheKey = `single_anime_${target.malId}`;
      const cachedSingle = getCachedData<CatalogItem>(itemCacheKey);

      if (cachedSingle) {
        results.push(cachedSingle);
        continue;
      }

      if (i > 0) {
        await delay(500);
      }

      try {
        const res = await fetchJikanJson<JikanSingleResponse>(
          `/anime/${target.malId}`,
          1
        );
        if (res?.data) {
          const mapped = mapJikanToCatalogItem(res.data, target.badge);
          setCachedData(itemCacheKey, mapped);
          results.push(mapped);
        } else {
          missingTargets.push(target);
        }
      } catch {
        missingTargets.push(target);
      }
    }

    // Jika ada yang terkena rate-limit 429 atau timeout di Jikan, ambil dari AniList GraphQL
    if (missingTargets.length > 0) {
      try {
        const anilistMedia = await fetchAnimeByMalIdsViaAniList(
          missingTargets.map((t) => t.malId)
        );

        for (const target of missingTargets) {
          const found = anilistMedia.find((m) => m.idMal === target.malId);
          if (found) {
            const mapped = mapAniListToCatalogItem(found, target.badge);
            setCachedData(`single_anime_${target.malId}`, mapped);
            results.push(mapped);
          }
        }
      } catch {
        // Jika keduanya gagal dan belum ada hasil sama sekali, lempar error
        if (results.length === 0) {
          throw new Error(
            'Gagal memuat 3 Anime Favorit dari Jikan API maupun AniList API.'
          );
        }
      }
    }

    // Urutkan sesuai urutan FAVORITE_TARGETS (12189, 60098, 38329)
    const orderMap = new Map(
      FAVORITE_TARGETS.map((t, idx) => [String(t.malId), idx])
    );
    results.sort(
      (a, b) => (orderMap.get(a.id) ?? 99) - (orderMap.get(b.id) ?? 99)
    );

    if (results.length === 0) {
      throw new Error('Tidak dapat memuat data 3 Anime Favorit dari API.');
    }

    return results;
  });
}
