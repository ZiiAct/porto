/**
 * src/types/task.ts
 * ============================================================================
 * Definisi Tipe Data TypeScript untuk Aplikasi Manajemen Daftar Tugas Kuliah.
 *
 * File ini mendemonstrasikan konsep wajib TypeScript:
 * 1. Primitive Types (string, number, boolean)
 * 2. Array (Task[], string[])
 * 3. Interface (interface Task, interface TaskFormInput, interface TaskStats)
 * 4. Type Alias & Union Type (TaskStatus, TaskFilter, TaskPriority)
 * 5. Generics Sederhana (ApiResponse<T>)
 * ============================================================================
 */

/* ──────────────────────────────────────────────────────────────────────────
 * 1. TYPE ALIAS & UNION TYPE
 * Membatasi nilai variabel hanya pada opsi literal yang valid.
 * ────────────────────────────────────────────────────────────────────────── */
export type TaskStatus = 'Belum Selesai' | 'Selesai';

export type TaskPriority = 'Rendah' | 'Sedang' | 'Tinggi';

export type TaskFilter = 'Semua' | TaskStatus;

export type TaskId = string;

/* ──────────────────────────────────────────────────────────────────────────
 * 2. PRIMITIVE TYPES & 3. INTERFACE
 * Menggunakan primitive types (string, number, boolean) di dalam struktur
 * kontrak objek (Interface).
 * ────────────────────────────────────────────────────────────────────────── */
export interface Task {
  /** ID unik tugas (Primitive: string) */
  id: TaskId;
  /** Judul tugas kuliah (Primitive: string) */
  title: string;
  /** Nama mata kuliah terkait (Primitive: string) */
  course: string;
  /** Tenggat waktu pengumpulan dalam format YYYY-MM-DD (Primitive: string) */
  deadline: string;
  /** Deskripsi atau catatan tambahan tugas (Primitive: string) */
  notes: string;
  /** Tingkat prioritas tugas (Union Type: 'Rendah' | 'Sedang' | 'Tinggi') */
  priority: TaskPriority;
  /** Status penyelesaian tugas (Union Type: 'Belum Selesai' | 'Selesai') */
  status: TaskStatus;
  /** Penanda boolean apakah tugas sudah selesai (Primitive: boolean) */
  isCompleted: boolean;
  /** Estimasi beban belajar dalam satuan jam/SKS (Primitive: number) */
  estimatedHours: number;
  /** Timestamp waktu pembuatan tugas dalam milidetik (Primitive: number) */
  createdAt: number;
}

/**
 * Interface untuk state form penambahan / pengeditan tugas
 */
export interface TaskFormInput {
  title: string;
  course: string;
  deadline: string;
  notes: string;
  priority: TaskPriority;
  status: TaskStatus;
  estimatedHours: number;
}

/**
 * Interface untuk ringkasan statistik tugas kuliah (menggunakan primitive number & boolean)
 */
export interface TaskStats {
  totalTasks: number;
  completedTasks: number;
  pendingTasks: number;
  totalEstimatedHours: number;
  completionRate: number;
  allCompleted: boolean;
}

/* ──────────────────────────────────────────────────────────────────────────
 * 4. ARRAY TYPE
 * Contoh penggunaan tipe Array (Task[] dan string[])
 * ────────────────────────────────────────────────────────────────────────── */
export type TaskList = Task[];

export const DEFAULT_COURSES: string[] = [
  'Pengembangan Aplikasi Web',
  'Struktur Data & Algoritma',
  'Basis Data',
  'Rekayasa Perangkat Lunak',
  'Jaringan Komputer',
  'Kecerdasan Buatan',
];

/* ──────────────────────────────────────────────────────────────────────────
 * 5. GENERICS SEDERHANA (Generic Interface)
 * Membungkus hasil operasi data dengan tipe parameter dinamis <T>
 * ────────────────────────────────────────────────────────────────────────── */
export interface OperationResult<T> {
  success: boolean;
  message: string;
  data: T;
}
