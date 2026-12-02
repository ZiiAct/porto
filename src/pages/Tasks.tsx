/**
 * src/pages/Tasks.tsx
 * ============================================================================
 * Halaman Aplikasi Web "Manajemen Daftar Tugas Kuliah" + Dokumentasi Teknis
 * Dibuat menggunakan React + TypeScript + Vite.
 * ============================================================================
 */

import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Task,
  TaskFormInput,
  TaskFilter,
  TaskPriority,
  TaskStatus,
  TaskStats,
  OperationResult,
  DEFAULT_COURSES,
} from '../types/task';
import {
  loadFromStorage,
  saveToStorage,
  filterByProperty,
  calculateTaskStats,
} from '../utils/storage';
import TechDocDeck from '../components/ui/TechDocDeck';
import { TASKS_TECH_DOCS } from '../utils/techDocsData';
import './Tasks.css';

/* ──────────────────────────────────────────────────────────────────────────
 * KONFIGURASI ENVIRONMENT VARIABLES (.env)
 * Diakses menggunakan import.meta.env sesuai standar Vite.
 * ────────────────────────────────────────────────────────────────────────── */
const APP_NAME: string =
  import.meta.env.VITE_APP_NAME || 'Sistem Manajemen Tugas Kuliah';
const APP_VERSION: string = import.meta.env.VITE_APP_VERSION || '1.0.0';

const STORAGE_KEY: string = 'portoziyad_tasks_v1';

/* ──────────────────────────────────────────────────────────────────────────
 * DATA AWAL (Typed Array: Task[])
 * Ditampilkan saat pengguna pertama kali membuka aplikasi.
 * ────────────────────────────────────────────────────────────────────────── */
const INITIAL_TASKS: Task[] = [
  {
    id: 'task-101',
    title: 'Implementasi Aplikasi Manajemen Tugas Kuliah (TypeScript + Vite)',
    course: 'Pengembangan Aplikasi Web',
    deadline: '2026-12-05',
    notes:
      'Menerapkan primitive types, array, interface, union type, generics, serta environment variables (.env) pada website portofolio pribadi.',
    priority: 'Tinggi',
    status: 'Selesai',
    isCompleted: true,
    estimatedHours: 6,
    createdAt: 1732900000000,
  },
  {
    id: 'task-102',
    title: 'Praktikum Git Branching, Merge Conflict & Pull Request',
    course: 'Pengembangan Aplikasi Web',
    deadline: '2026-12-06',
    notes:
      'Membuat minimal 5 commit, 2 branch fitur, menyelesaikan merge conflict, dan mendokumentasikan Pull Request di GitHub.',
    priority: 'Tinggi',
    status: 'Belum Selesai',
    isCompleted: false,
    estimatedHours: 4,
    createdAt: 1732910000000,
  },
  {
    id: 'task-103',
    title: 'Analisis Kompleksitas Algoritma Graph & Shortest Path',
    course: 'Struktur Data & Algoritma',
    deadline: '2026-12-10',
    notes:
      'Menyusun laporan perbandingan algoritma Dijkstra dan Bellman-Ford beserta uji kasus dalam TypeScript.',
    priority: 'Sedang',
    status: 'Belum Selesai',
    isCompleted: false,
    estimatedHours: 5,
    createdAt: 1732920000000,
  },
  {
    id: 'task-104',
    title: 'Perancangan Skema Normalisasi 3NF & Query Optimasi',
    course: 'Basis Data',
    deadline: '2026-12-12',
    notes:
      'Membuat ERD dan indeks komposit untuk studi kasus sistem akademik.',
    priority: 'Rendah',
    status: 'Selesai',
    isCompleted: true,
    estimatedHours: 3,
    createdAt: 1732930000000,
  },
];

const EMPTY_FORM: TaskFormInput = {
  title: '',
  course: DEFAULT_COURSES[0],
  deadline: '2026-12-15',
  notes: '',
  priority: 'Sedang',
  status: 'Belum Selesai',
  estimatedHours: 3,
};

export default function Tasks() {
  // State daftar tugas dengan tipe eksplisit Task[] yang dimuat menggunakan fungsi Generic
  const [tasks, setTasks] = useState<Task[]>(() =>
    loadFromStorage<Task[]>(STORAGE_KEY, INITIAL_TASKS)
  );

  // State form input (Interface: TaskFormInput)
  const [formData, setFormData] = useState<TaskFormInput>(EMPTY_FORM);

  // State ID tugas yang sedang diedit (Union Type: string | null)
  const [editingId, setEditingId] = useState<string | null>(null);

  // State filter status (Union Type: TaskFilter = 'Semua' | 'Belum Selesai' | 'Selesai')
  const [statusFilter, setStatusFilter] = useState<TaskFilter>('Semua');

  // State kata kunci pencarian (Primitive: string)
  const [searchQuery, setSearchQuery] = useState<string>('');

  // State umpan balik operasi menggunakan Generic Interface OperationResult<string | null>
  const [feedback, setFeedback] = useState<OperationResult<string | null> | null>(
    null
  );

  // Simpan otomatis ke localStorage menggunakan fungsi Generic saveToStorage<Task[]>
  useEffect(() => {
    saveToStorage<Task[]>(STORAGE_KEY, tasks);
  }, [tasks]);

  // Hitung statistik tugas menggunakan fungsi bertipe TaskStats
  const stats: TaskStats = useMemo(() => calculateTaskStats(tasks), [tasks]);

  // Filter daftar tugas berdasarkan status (menggunakan Generic filterByProperty) & pencarian
  const filteredTasks: Task[] = useMemo(() => {
    const byStatus: Task[] =
      statusFilter === 'Semua'
        ? tasks
        : filterByProperty<Task, 'status'>(tasks, 'status', statusFilter);

    const trimmedQuery: string = searchQuery.trim().toLowerCase();
    if (!trimmedQuery) {
      return byStatus;
    }

    return byStatus.filter(
      (task: Task): boolean =>
        task.title.toLowerCase().includes(trimmedQuery) ||
        task.course.toLowerCase().includes(trimmedQuery) ||
        task.notes.toLowerCase().includes(trimmedQuery)
    );
  }, [tasks, statusFilter, searchQuery]);

  // Handler perubahan input form
  const handleInputChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ): void => {
    const { name, value } = e.target;
    setFormData((prev: TaskFormInput) => ({
      ...prev,
      [name]:
        name === 'estimatedHours'
          ? Math.max(1, Number(value) || 1)
          : value,
    }));
  };

  // Handler tambah atau simpan perubahan tugas
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>): void => {
    e.preventDefault();
    const cleanTitle: string = formData.title.trim();
    const cleanCourse: string = formData.course.trim();

    if (!cleanTitle || !cleanCourse || !formData.deadline) {
      setFeedback({
        success: false,
        message: 'Judul tugas, mata kuliah, dan tenggat waktu wajib diisi.',
        data: null,
      });
      return;
    }

    const isCompletedBool: boolean = formData.status === 'Selesai';

    if (editingId) {
      // Update tugas yang sedang diedit
      setTasks((prev: Task[]) =>
        prev.map((item: Task): Task =>
          item.id === editingId
            ? {
                ...item,
                title: cleanTitle,
                course: cleanCourse,
                deadline: formData.deadline,
                notes: formData.notes.trim(),
                priority: formData.priority,
                status: formData.status,
                isCompleted: isCompletedBool,
                estimatedHours: Number(formData.estimatedHours),
              }
            : item
        )
      );
      setFeedback({
        success: true,
        message: `Tugas "${cleanTitle}" berhasil diperbarui.`,
        data: editingId,
      });
      setEditingId(null);
    } else {
      // Tambah tugas baru
      const newId: string = `task-${Date.now()}`;
      const newTask: Task = {
        id: newId,
        title: cleanTitle,
        course: cleanCourse,
        deadline: formData.deadline,
        notes: formData.notes.trim(),
        priority: formData.priority,
        status: formData.status,
        isCompleted: isCompletedBool,
        estimatedHours: Number(formData.estimatedHours),
        createdAt: Date.now(),
      };

      setTasks((prev: Task[]) => [newTask, ...prev]);
      setFeedback({
        success: true,
        message: `Tugas baru "${cleanTitle}" berhasil ditambahkan.`,
        data: newId,
      });
    }

    setFormData(EMPTY_FORM);
  };

  // Handler mulai mengedit tugas
  const handleStartEdit = (task: Task): void => {
    setEditingId(task.id);
    setFormData({
      title: task.title,
      course: task.course,
      deadline: task.deadline,
      notes: task.notes,
      priority: task.priority,
      status: task.status,
      estimatedHours: task.estimatedHours,
    });
    setFeedback({
      success: true,
      message: `Mode edit aktif untuk tugas: "${task.title}"`,
      data: task.id,
    });
  };

  // Handler batal mengedit
  const handleCancelEdit = (): void => {
    setEditingId(null);
    setFormData(EMPTY_FORM);
    setFeedback(null);
  };

  // Handler ubah status tugas cepat (Belum Selesai <-> Selesai)
  const handleToggleStatus = (id: string): void => {
    setTasks((prev: Task[]) =>
      prev.map((item: Task): Task => {
        if (item.id !== id) return item;
        const nextStatus: TaskStatus =
          item.status === 'Selesai' ? 'Belum Selesai' : 'Selesai';
        return {
          ...item,
          status: nextStatus,
          isCompleted: nextStatus === 'Selesai',
        };
      })
    );
  };

  // Handler hapus tugas
  const handleDeleteTask = (id: string, title: string): void => {
    setTasks((prev: Task[]) => prev.filter((item: Task): boolean => item.id !== id));
    if (editingId === id) {
      setEditingId(null);
      setFormData(EMPTY_FORM);
    }
    setFeedback({
      success: true,
      message: `Tugas "${title}" telah dihapus.`,
      data: id,
    });
  };

  // Handler reset ke data contoh awal
  const handleResetDemo = (): void => {
    setTasks(INITIAL_TASKS);
    setEditingId(null);
    setFormData(EMPTY_FORM);
    setStatusFilter('Semua');
    setSearchQuery('');
    setFeedback({
      success: true,
      message: 'Data tugas contoh berhasil dimuat ulang.',
      data: null,
    });
  };

  return (
    <div className="tasks-page">
      <div className="tasks-container">
        {/* ── HEADER & ENVIRONMENT VARIABLES BANNER ── */}
        <header className="tasks-header">
          <div className="tasks-header__top">
            <div className="tasks-env-pill" title="Dimuat dari file .env melalui import.meta.env">
              <span className="tasks-env-pill__dot" />
              <span className="tasks-env-pill__name">{APP_NAME}</span>
              <span className="tasks-env-pill__version">v{APP_VERSION}</span>
            </div>

            <div className="tasks-header__nav">
              <Link to="/katalog" className="tasks-nav-chip">
                Katalog Buku &amp; Anime →
              </Link>
              <Link to="/katalog/favorit" className="tasks-nav-chip">
                ★ Favorit Katalog
              </Link>
              <Link to="/portfolio" className="tasks-nav-chip tasks-nav-chip--outline">
                Lihat Portofolio
              </Link>
              <Link to="/about" className="tasks-nav-chip tasks-nav-chip--outline">
                Profil
              </Link>
              <Link to="/" className="tasks-nav-chip tasks-nav-chip--outline">
                ← Menu Utama
              </Link>
            </div>
          </div>

          <motion.div
            className="tasks-hero"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <p className="tasks-hero__eyebrow">
              Pengembangan Aplikasi Web — React 19 + TypeScript + Vite
            </p>
            <h1 className="tasks-hero__title">{APP_NAME}</h1>
            <p className="tasks-hero__subtitle">
              Kelola jadwal tugas perkuliahan secara terstruktur dengan validasi tipe statis{' '}
              <code>TypeScript</code>, penyimpanan lokal berbasis <code>Generics &lt;T&gt;</code>,
              dan konfigurasi <code>Environment Variables (.env)</code>.
            </p>
          </motion.div>

          {/* ── RINGKASAN STATISTIK TUGAS ── */}
          <div className="tasks-stats-grid" aria-label="Ringkasan Statistik Tugas">
            <div className="tasks-stat-card">
              <span className="tasks-stat-card__label">Total Tugas</span>
              <strong className="tasks-stat-card__value">{stats.totalTasks}</strong>
              <span className="tasks-stat-card__meta">
                Total beban: {stats.totalEstimatedHours} jam belajar
              </span>
            </div>
            <div className="tasks-stat-card">
              <span className="tasks-stat-card__label">Belum Selesai</span>
              <strong className="tasks-stat-card__value tasks-stat-card__value--pending">
                {stats.pendingTasks}
              </strong>
              <span className="tasks-stat-card__meta">Menunggu penyelesaian</span>
            </div>
            <div className="tasks-stat-card">
              <span className="tasks-stat-card__label">Selesai</span>
              <strong className="tasks-stat-card__value tasks-stat-card__value--done">
                {stats.completedTasks}
              </strong>
              <span className="tasks-stat-card__meta">
                {stats.allCompleted ? 'Semua tugas tuntas!' : 'Telah dikumpulkan'}
              </span>
            </div>
            <div className="tasks-stat-card">
              <span className="tasks-stat-card__label">Progress Penyelesaian</span>
              <strong className="tasks-stat-card__value">{stats.completionRate}%</strong>
              <div className="tasks-progress-bar">
                <div
                  className="tasks-progress-bar__fill"
                  style={{ width: `${stats.completionRate}%` }}
                />
              </div>
            </div>
          </div>
        </header>

        {/* ── SECTION 1: APLIKASI MANAJEMEN DAFTAR TUGAS KULIAH ── */}
        <section id="aplikasi-tugas" className="tasks-workspace">
          {/* Kolom Kiri: Form Tambah / Edit Tugas */}
          <div className="tasks-form-panel">
            <div className="tasks-panel-header">
              <span className="tasks-panel-header__num">
                {editingId ? 'MODE EDIT' : 'FORM INPUT'}
              </span>
              <h2 className="tasks-panel-header__title">
                {editingId ? 'Edit Tugas Kuliah' : 'Tambah Tugas Baru'}
              </h2>
            </div>

            {feedback && (
              <div
                className={`tasks-feedback ${
                  feedback.success ? 'tasks-feedback--ok' : 'tasks-feedback--err'
                }`}
                role="status"
              >
                <span>{feedback.message}</span>
                <button
                  type="button"
                  className="tasks-feedback__close"
                  onClick={() => setFeedback(null)}
                  aria-label="Tutup notifikasi"
                >
                  ×
                </button>
              </div>
            )}

            <form onSubmit={handleSubmit} className="tasks-form">
              <div className="tasks-field">
                <label htmlFor="task-title">Judul Tugas Kuliah *</label>
                <input
                  id="task-title"
                  name="title"
                  type="text"
                  placeholder="Contoh: Membuat REST API dengan TypeScript"
                  value={formData.title}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="tasks-field">
                <label htmlFor="task-course">Mata Kuliah *</label>
                <input
                  id="task-course"
                  name="course"
                  type="text"
                  list="course-suggestions"
                  placeholder="Pilih atau ketik nama mata kuliah"
                  value={formData.course}
                  onChange={handleInputChange}
                  required
                />
                <datalist id="course-suggestions">
                  {DEFAULT_COURSES.map((courseName: string) => (
                    <option key={courseName} value={courseName} />
                  ))}
                </datalist>
              </div>

              <div className="tasks-field-row">
                <div className="tasks-field">
                  <label htmlFor="task-deadline">Tenggat Waktu *</label>
                  <input
                    id="task-deadline"
                    name="deadline"
                    type="date"
                    value={formData.deadline}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="tasks-field">
                  <label htmlFor="task-hours">Estimasi (Jam)</label>
                  <input
                    id="task-hours"
                    name="estimatedHours"
                    type="number"
                    min={1}
                    max={100}
                    value={formData.estimatedHours}
                    onChange={handleInputChange}
                  />
                </div>
              </div>

              <div className="tasks-field-row">
                <div className="tasks-field">
                  <label htmlFor="task-priority">Prioritas</label>
                  <select
                    id="task-priority"
                    name="priority"
                    value={formData.priority}
                    onChange={handleInputChange}
                  >
                    {(['Rendah', 'Sedang', 'Tinggi'] as TaskPriority[]).map(
                      (prio: TaskPriority) => (
                        <option key={prio} value={prio}>
                          {prio}
                        </option>
                      )
                    )}
                  </select>
                </div>

                <div className="tasks-field">
                  <label htmlFor="task-status">Status Tugas</label>
                  <select
                    id="task-status"
                    name="status"
                    value={formData.status}
                    onChange={handleInputChange}
                  >
                    {(['Belum Selesai', 'Selesai'] as TaskStatus[]).map(
                      (st: TaskStatus) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      )
                    )}
                  </select>
                </div>
              </div>

              <div className="tasks-field">
                <label htmlFor="task-notes">Deskripsi / Catatan Tugas</label>
                <textarea
                  id="task-notes"
                  name="notes"
                  rows={3}
                  placeholder="Rincian ketentuan tugas, link referensi, atau catatan kelompok..."
                  value={formData.notes}
                  onChange={handleInputChange}
                />
              </div>

              <div className="tasks-form-actions">
                <button
                  type="submit"
                  className="tasks-btn tasks-btn--primary"
                  id="submit-task-btn"
                >
                  {editingId ? 'Simpan Perubahan' : '+ Tambah Tugas Kuliah'}
                </button>

                {editingId && (
                  <button
                    type="button"
                    className="tasks-btn tasks-btn--ghost"
                    onClick={handleCancelEdit}
                  >
                    Batal Edit
                  </button>
                )}
              </div>
            </form>

            {/* Info Box Environment Variables */}
            <div className="tasks-env-box">
              <div className="tasks-env-box__title">
                Konfigurasi Environment Variables Aktif
              </div>
              <div className="tasks-env-box__row">
                <code>VITE_APP_NAME</code>
                <span>{APP_NAME}</span>
              </div>
              <div className="tasks-env-box__row">
                <code>VITE_APP_VERSION</code>
                <span>{APP_VERSION}</span>
              </div>
            </div>
          </div>

          {/* Kolom Kanan: Daftar Tugas Kuliah, Filter, dan Pencarian */}
          <div className="tasks-list-panel">
            <div className="tasks-list-toolbar">
              <div className="tasks-panel-header">
                <span className="tasks-panel-header__num">
                  FILTER: {statusFilter.toUpperCase()} • {stats.completedTasks} SELESAI / {stats.pendingTasks} BELUM SELESAI ({stats.completionRate}%)
                </span>
                <h2 className="tasks-panel-header__title">
                  Daftar Tugas Kuliah ({filteredTasks.length} dari {stats.totalTasks} Tugas)
                </h2>
              </div>

              <div className="tasks-toolbar-controls">
                <div className="tasks-filter-group" role="tablist" aria-label="Filter status tugas">
                  {(['Semua', 'Belum Selesai', 'Selesai'] as TaskFilter[]).map(
                    (filterOption: TaskFilter) => (
                      <button
                        key={filterOption}
                        type="button"
                        className={`tasks-filter-btn ${
                          statusFilter === filterOption
                            ? 'tasks-filter-btn--active'
                            : ''
                        }`}
                        onClick={() => setStatusFilter(filterOption)}
                      >
                        {filterOption}
                      </button>
                    )
                  )}
                </div>

                <div className="tasks-search-row">
                  <input
                    type="search"
                    className="tasks-search-input"
                    placeholder="Cari judul tugas atau mata kuliah..."
                    value={searchQuery}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      setSearchQuery(e.target.value)
                    }
                    aria-label="Cari tugas kuliah"
                  />
                  <button
                    type="button"
                    className="tasks-btn tasks-btn--small"
                    onClick={handleResetDemo}
                    title="Muat ulang daftar tugas contoh awal"
                  >
                    Reset Contoh
                  </button>
                </div>
              </div>
            </div>

            {filteredTasks.length === 0 ? (
              <div className="tasks-empty">
                <p className="tasks-empty__title">Tidak ada tugas yang ditemukan</p>
                <p className="tasks-empty__desc">
                  Tambahkan tugas kuliah baru melalui formulir di samping atau ubah filter pencarian Anda.
                </p>
              </div>
            ) : (
              <div className="tasks-cards">
                {filteredTasks.map((task: Task) => (
                  <article
                    key={task.id}
                    className={`task-card ${
                      task.isCompleted ? 'task-card--completed' : ''
                    } ${editingId === task.id ? 'task-card--editing' : ''}`}
                  >
                    <div className="task-card__top">
                      <div className="task-card__badges">
                        <span
                          className={`task-badge ${
                            task.isCompleted
                              ? 'task-badge--done'
                              : 'task-badge--pending'
                          }`}
                        >
                          {task.status}
                        </span>
                        <span
                          className={`task-priority task-priority--${task.priority.toLowerCase()}`}
                        >
                          Prioritas: {task.priority}
                        </span>
                        <span className="task-course-tag">{task.course}</span>
                      </div>

                      <div className="task-card__deadline">
                        <span>Tenggat: {task.deadline}</span>
                        <span>• {task.estimatedHours} jam</span>
                      </div>
                    </div>

                    <h3 className="task-card__title">{task.title}</h3>

                    {task.notes && (
                      <p className="task-card__notes">{task.notes}</p>
                    )}

                    <div className="task-card__actions">
                      <button
                        type="button"
                        className={`task-action-btn ${
                          task.isCompleted
                            ? 'task-action-btn--undo'
                            : 'task-action-btn--complete'
                        }`}
                        onClick={() => handleToggleStatus(task.id)}
                      >
                        {task.isCompleted
                          ? '↺ Tandai Belum Selesai'
                          : '✓ Tandai Selesai'}
                      </button>

                      <div className="task-card__actions-right">
                        <button
                          type="button"
                          className="task-action-btn task-action-btn--edit"
                          onClick={() => handleStartEdit(task)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="task-action-btn task-action-btn--delete"
                          onClick={() => handleDeleteTask(task.id, task.title)}
                        >
                          Hapus
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* ── KARTU PENJELASAN TEKNOLOGI (MONOCHROME + EFEK CORETAN -> OVERLAY) ── */}
        <TechDocDeck
          sectionId="dokumentasi-teknis"
          eyebrow="ARSITEKTUR & EKOSISTEM PENGEMBANGAN"
          heading="Teknologi yang Digunakan pada Aplikasi Ini"
          description="Klik pada kartu di bawah untuk membaca penjelasan singkat mengenai Git, npm, TypeScript, Vite, Environment Variables, serta peran Compiler, Transpiler, dan Bundler."
          items={TASKS_TECH_DOCS}
          columns={3}
        />
      </div>
    </div>
  );
}
