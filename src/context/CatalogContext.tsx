/**
 * src/context/CatalogContext.tsx
 * Global State Management menggunakan React Context API + LocalStorage
 * Mengelola daftar item Favorit (Anime & Buku) serta Ulasan/Catatan Pribadi.
 */

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from 'react';
import {
  CatalogItem,
  CatalogReview,
  CatalogType,
} from '../types/catalog';
import { loadFromStorage, saveToStorage } from '../utils/storage';

const FAVORITES_STORAGE_KEY = 'portoziyad_catalog_favorites_v1';
const REVIEWS_STORAGE_KEY = 'portoziyad_catalog_reviews_v1';

const INITIAL_REVIEWS: CatalogReview[] = [
  {
    id: 'rev-hyouka-1',
    itemId: '12189',
    itemType: 'anime',
    itemTitle: 'Hyouka',
    itemImageUrl: 'https://cdn.myanimelist.net/images/anime/13/50521l.jpg',
    rating: 10,
    reviewerName: 'Ziyadul Quwwah Ahmad Yasin',
    comment:
      'Misteri kehidupan sehari-hari yang dikemas dengan sinematografi Kyoto Animation luar biasa dan perkembangan karakter Oreki Houtarou yang sangat berkesan.',
    updatedAt: 1732950000000,
  },
  {
    id: 'rev-aobuta-2',
    itemId: '38329',
    itemType: 'anime',
    itemTitle: 'Seishun Buta Yarou wa Yumemiru Shoujo no Yume wo Minai',
    itemImageUrl: 'https://cdn.myanimelist.net/images/anime/1613/102179l.jpg',
    rating: 10,
    reviewerName: 'Ziyadul Quwwah Ahmad Yasin',
    comment:
      'Konklusi emosional arc Shoko Makinohara dengan penulisan konflik waktu dan pengorbanan yang sangat menyentuh hati.',
    updatedAt: 1732960000000,
  },
];

export interface CatalogContextValue {
  favorites: CatalogItem[];
  reviews: CatalogReview[];
  toggleFavorite: (item: CatalogItem) => void;
  isFavorite: (id: string, type: CatalogType) => boolean;
  saveReview: (input: Omit<CatalogReview, 'id' | 'updatedAt'>) => void;
  deleteReview: (reviewId: string) => void;
  getReviewsForItem: (itemId: string, itemType: CatalogType) => CatalogReview[];
}

const CatalogContext = createContext<CatalogContextValue | undefined>(
  undefined
);

export function CatalogProvider({ children }: { children: React.ReactNode }) {
  const [favorites, setFavorites] = useState<CatalogItem[]>(() =>
    loadFromStorage<CatalogItem[]>(FAVORITES_STORAGE_KEY, [])
  );

  const [reviews, setReviews] = useState<CatalogReview[]>(() =>
    loadFromStorage<CatalogReview[]>(REVIEWS_STORAGE_KEY, INITIAL_REVIEWS)
  );

  useEffect(() => {
    saveToStorage<CatalogItem[]>(FAVORITES_STORAGE_KEY, favorites);
  }, [favorites]);

  useEffect(() => {
    saveToStorage<CatalogReview[]>(REVIEWS_STORAGE_KEY, reviews);
  }, [reviews]);

  const isFavorite = useCallback(
    (id: string, type: CatalogType): boolean => {
      return favorites.some((fav) => fav.id === id && fav.type === type);
    },
    [favorites]
  );

  const toggleFavorite = useCallback((item: CatalogItem): void => {
    setFavorites((prev) => {
      const exists = prev.some(
        (fav) => fav.id === item.id && fav.type === item.type
      );
      if (exists) {
        return prev.filter(
          (fav) => !(fav.id === item.id && fav.type === item.type)
        );
      }
      return [item, ...prev];
    });
  }, []);

  const saveReview = useCallback(
    (input: Omit<CatalogReview, 'id' | 'updatedAt'>): void => {
      const newReview: CatalogReview = {
        ...input,
        id: `rev-${Date.now()}`,
        updatedAt: Date.now(),
      };
      setReviews((prev) => [newReview, ...prev]);
    },
    []
  );

  const deleteReview = useCallback((reviewId: string): void => {
    setReviews((prev) => prev.filter((r) => r.id !== reviewId));
  }, []);

  const getReviewsForItem = useCallback(
    (itemId: string, itemType: CatalogType): CatalogReview[] => {
      return reviews.filter(
        (r) => r.itemId === itemId && r.itemType === itemType
      );
    },
    [reviews]
  );

  return (
    <CatalogContext.Provider
      value={{
        favorites,
        reviews,
        toggleFavorite,
        isFavorite,
        saveReview,
        deleteReview,
        getReviewsForItem,
      }}
    >
      {children}
    </CatalogContext.Provider>
  );
}

export function useCatalogContext(): CatalogContextValue {
  const context = useContext(CatalogContext);
  if (!context) {
    throw new Error(
      'useCatalogContext harus digunakan di dalam komponen CatalogProvider.'
    );
  }
  return context;
}
