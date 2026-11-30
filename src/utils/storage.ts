/**
 * src/utils/storage.ts
 * ============================================================================
 * Utilitas Penyimpanan LocalStorage & Pemrosesan Data Menggunakan GENERICS (<T>)
 *
 * File ini mendemonstrasikan penggunaan konsep TypeScript:
 * - Generic Functions: saveToStorage<T>, loadFromStorage<T>, filterByProperty<T, K>
 * - Primitive Types: string, number, boolean
 * - Array: T[], Task[]
 * ============================================================================
 */

import { Task, TaskStats } from '../types/task';

/**
 * Fungsi Generic untuk menyimpan data bertipe apa pun <T> ke dalam localStorage.
 * @template T Tipe data yang akan disimpan (misalnya Task[], string, atau object)
 * @param key Kunci penyimpanan di localStorage (Primitive: string)
 * @param data Nilai bertipe T yang akan diserialisasi ke JSON
 * @returns boolean — true jika penyimpanan berhasil, false jika gagal
 */
export function saveToStorage<T>(key: string, data: T): boolean {
  try {
    const serialized: string = JSON.stringify(data);
    window.localStorage.setItem(key, serialized);
    return true;
  } catch (error) {
    console.error(`[Storage] Gagal menyimpan key "${key}":`, error);
    return false;
  }
}

/**
 * Fungsi Generic untuk memuat data bertipe <T> dari localStorage dengan nilai fallback.
 * @template T Tipe data kembalian yang diharapkan
 * @param key Kunci penyimpanan di localStorage (Primitive: string)
 * @param fallback Nilai default bertipe T apabila data belum ada di localStorage
 * @returns Data bertipe T
 */
export function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const rawValue: string | null = window.localStorage.getItem(key);
    if (!rawValue) {
      return fallback;
    }
    return JSON.parse(rawValue) as T;
  } catch (error) {
    console.error(`[Storage] Gagal memuat key "${key}":`, error);
    return fallback;
  }
}

/**
 * Fungsi Generic untuk menyaring (filter) Array berdasarkan properti tertentu.
 * @template T Tipe elemen di dalam array
 * @template K Key properti dari tipe T
 */
export function filterByProperty<T, K extends keyof T>(
  items: T[],
  property: K,
  expectedValue: T[K]
): T[] {
  return items.filter((item: T): boolean => item[property] === expectedValue);
}

/**
 * Menghitung statistik daftar tugas kuliah (contoh pemanfaatan Array Task[] & Primitive types)
 */
export function calculateTaskStats(tasks: Task[]): TaskStats {
  const totalTasks: number = tasks.length;
  const completedTasks: number = tasks.filter((t: Task): boolean => t.isCompleted).length;
  const pendingTasks: number = totalTasks - completedTasks;
  const totalEstimatedHours: number = tasks.reduce(
    (sum: number, t: Task): number => sum + Number(t.estimatedHours || 0),
    0
  );
  const completionRate: number =
    totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
  const allCompleted: boolean = totalTasks > 0 && completedTasks === totalTasks;

  return {
    totalTasks,
    completedTasks,
    pendingTasks,
    totalEstimatedHours,
    completionRate,
    allCompleted,
  };
}
