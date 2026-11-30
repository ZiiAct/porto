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
              <a href="#aplikasi-tugas" className="tasks-nav-chip">
                Aplikasi Tugas
              </a>
              <a href="#dokumentasi-teknis" className="tasks-nav-chip">
                Dokumentasi Teknis
              </a>
              <Link to="/porto" className="tasks-nav-chip tasks-nav-chip--outline">
                Lihat Portofolio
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

        {/* ── SECTION 2: DOKUMENTASI & ARSITEKTUR PENGEMBANGAN ── */}
        <section id="dokumentasi-teknis" className="tasks-docs">
          <div className="tasks-docs__header">
            <span className="tasks-panel-header__num">
              DOKUMENTASI &amp; ARSITEKTUR PENGEMBANGAN
            </span>
            <h2 className="tasks-docs__title">
              Penjelasan Teknis Ekosistem Modern Web Development
            </h2>
            <p className="tasks-docs__lead">
              Ringkasan arsitektur dan implementasi teknis penggunaan{' '}
              <strong>Git &amp; GitHub</strong>, <strong>npm</strong>,{' '}
              <strong>TypeScript</strong>, <strong>Vite</strong>,{' '}
              <strong>Environment Variables</strong>, serta perbedaan peran{' '}
              <strong>Compiler, Transpiler, dan Bundler</strong> pada proyek ini.
            </p>
          </div>

          <div className="tasks-docs-grid">
            {/* 1. GIT & GITHUB */}
            <article className="doc-card">
              <div className="doc-card__index">01 / VERSION CONTROL</div>
              <h3 className="doc-card__title">Git &amp; GitHub Workflow</h3>
              <p className="doc-card__text">
                <strong>Git</strong> digunakan sebagai sistem kontrol versi terdistribusi untuk
                mencatat riwayat perubahan kode secara terstruktur, sedangkan{' '}
                <strong>GitHub</strong> menjadi repositori remote untuk kolaborasi dan deployment.
              </p>
              <ul className="doc-card__list">
                <li>
                  <strong>Commit &amp; Branching:</strong> Pengembangan dibagi ke dalam branch
                  terpisah (misalnya <code>main</code>, <code>feature/typescript-task-app</code>,
                  dan <code>feature/technical-docs</code>) dengan riwayat commit bertahap agar
                  fitur baru tidak merusak kode produksi.
                </li>
                <li>
                  <strong>Merge, Pull Request &amp; Conflict Resolution:</strong> Penggabungan
                  branch dilakukan melalui <code>git merge</code> dan <em>Pull Request</em>. Jika
                  dua branch mengubah baris yang sama, <em>merge conflict</em> diselesaikan dengan
                  meninjau blok penanda <code>&lt;&lt;&lt;&lt;&lt;&lt;&lt; HEAD</code> hingga{' '}
                  <code>&gt;&gt;&gt;&gt;&gt;&gt;&gt;</code>, memilih kode yang valid, lalu melakukan
                  commit hasil resolusi.
                </li>
                <li>
                  <strong>Peran <code>.gitignore</code>:</strong> Mencegah direktori berat seperti{' '}
                  <code>node_modules/</code>, hasil build <code>dist/</code>, dan file konfigurasi
                  lokal <code>.env</code> ikut terunggah ke repositori publik.
                </li>
              </ul>
            </article>

            {/* 2. NPM & SEMANTIC VERSIONING */}
            <article className="doc-card">
              <div className="doc-card__index">02 / PACKAGE MANAGEMENT</div>
              <h3 className="doc-card__title">npm, package.json &amp; SemVer</h3>
              <p className="doc-card__text">
                <strong>npm (Node Package Manager)</strong> mengelola pustaka pihak ketiga dan
                otomasi skrip proyek yang didefinisikan di dalam <code>package.json</code>.
              </p>
              <ul className="doc-card__list">
                <li>
                  <strong>npm Scripts:</strong> Menyediakan pintasan perintah standar seperti{' '}
                  <code>npm run dev</code> (menjalankan server Vite), <code>npm run build</code>{' '}
                  (membuat bundel produksi), dan <code>npx tsc --noEmit</code> (verifikasi tipe).
                </li>
                <li>
                  <strong><code>dependencies</code> vs <code>devDependencies</code>:</strong>{' '}
                  <code>dependencies</code> berisi paket yang wajib ada saat aplikasi berjalan di
                  browser (seperti <code>react</code>, <code>react-dom</code>,{' '}
                  <code>react-router-dom</code>, <code>framer-motion</code>). Sedangkan{' '}
                  <code>devDependencies</code> hanya dibutuhkan pada tahap pengembangan dan proses
                  build (seperti <code>typescript</code>, <code>vite</code>,{' '}
                  <code>@types/react</code>).
                </li>
                <li>
                  <strong>Semantic Versioning (SemVer):</strong> Menggunakan format{' '}
                  <code>MAJOR.MINOR.PATCH</code> (contoh: <code>^19.2.8</code>). Simbol caret{' '}
                  <code>^</code> mengizinkan pembaruan <em>MINOR</em> dan <em>PATCH</em> yang
                  kompatibel tanpa merusak <em>MAJOR</em> version.
                </li>
              </ul>
            </article>

            {/* 3. TYPESCRIPT */}
            <article className="doc-card">
              <div className="doc-card__index">03 / STATIC TYPING</div>
              <h3 className="doc-card__title">Implementasi Konsep TypeScript</h3>
              <p className="doc-card__text">
                <strong>TypeScript</strong> menambahkan sistem tipe statis di atas JavaScript
                sehingga kesalahan struktur data dapat dideteksi sejak penulisan kode. Seluruh
                konsep wajib telah diterapkan secara eksplisit di{' '}
                <code>src/types/task.ts</code> dan <code>src/utils/storage.ts</code>:
              </p>
              <ul className="doc-card__list">
                <li>
                  <strong>Primitive Types:</strong> <code>string</code> (judul, mata kuliah),{' '}
                  <code>number</code> (estimasi jam, timestamp), dan <code>boolean</code> (flag{' '}
                  <code>isCompleted</code>).
                </li>
                <li>
                  <strong>Array:</strong> Koleksi bertipe ketat seperti <code>Task[]</code> dan{' '}
                  <code>string[]</code>.
                </li>
                <li>
                  <strong>Interface:</strong> Kontrak struktur objek melalui{' '}
                  <code>interface Task</code>, <code>interface TaskFormInput</code>, dan{' '}
                  <code>interface TaskStats</code>.
                </li>
                <li>
                  <strong>Type Alias &amp; Union Type:</strong> Membatasi nilai status dengan{' '}
                  <code>type TaskStatus = &apos;Belum Selesai&apos; | &apos;Selesai&apos;</code>.
                </li>
                <li>
                  <strong>Generics Sederhana:</strong> Fungsi reusable{' '}
                  <code>saveToStorage&lt;T&gt;(key: string, data: T): boolean</code> dan{' '}
                  <code>loadFromStorage&lt;T&gt;(key: string, fallback: T): T</code>.
                </li>
              </ul>
            </article>

            {/* 4. VITE */}
            <article className="doc-card">
              <div className="doc-card__index">04 / FRONTEND TOOLING</div>
              <h3 className="doc-card__title">Arsitektur Vite Dev Server &amp; Build</h3>
              <p className="doc-card__text">
                <strong>Vite</strong> adalah build tool modern yang memisahkan proses pengembangan
                berbasis <em>Native ES Modules (ESM)</em> dengan proses bundling produksi.
              </p>
              <ul className="doc-card__list">
                <li>
                  <strong>Instant Server Start &amp; HMR:</strong> Saat menjalankan{' '}
                  <code>vite</code>, kode tidak perlu di-bundle seluruhnya terlebih dahulu. Browser
                  meminta modul sesuai kebutuhan dan <em>Hot Module Replacement (HMR)</em>{' '}
                  memperbarui komponen React secara instan ketika file <code>.tsx</code> disimpan.
                </li>
                <li>
                  <strong>Optimized Production Build:</strong> Saat menjalankan{' '}
                  <code>vite build</code>, seluruh aset dikompilasi, di-minify, dan dipecah menjadi
                  chunk statis yang siap diunggah ke hosting website pribadi.
                </li>
              </ul>
            </article>

            {/* 5. ENVIRONMENT VARIABLES */}
            <article className="doc-card">
              <div className="doc-card__index">05 / CONFIGURATION &amp; SECURITY</div>
              <h3 className="doc-card__title">Environment Variables (.env)</h3>
              <p className="doc-card__text">
                Konfigurasi aplikasi dipisahkan dari kode sumber menggunakan file{' '}
                <code>.env</code> dan didokumentasikan melalui <code>.env.example</code>.
              </p>
              <ul className="doc-card__list">
                <li>
                  <strong>Prefix <code>VITE_</code>:</strong> Demi keamanan, Vite hanya mengekspos
                  variabel berawalan <code>VITE_</code> ke kode client melalui{' '}
                  <code>import.meta.env</code> (seperti <code>VITE_APP_NAME</code> dan{' '}
                  <code>VITE_APP_VERSION</code> yang tampil di header halaman ini).
                </li>
                <li>
                  <strong>Keamanan Kredensial Rahasia:</strong> Password database atau secret API
                  key <em>tidak boleh</em> disimpan di kode frontend atau diunggah ke GitHub. File{' '}
                  <code>.env</code> wajib didaftarkan ke dalam <code>.gitignore</code>, sedangkan
                  tim pengembang cukup menyalin struktur key dari <code>.env.example</code>.
                </li>
              </ul>
            </article>

            {/* 6. COMPILER VS TRANSPILER VS BUNDLER */}
            <article className="doc-card doc-card--highlight">
              <div className="doc-card__index">06 / CORE ARCHITECTURE</div>
              <h3 className="doc-card__title">
                Peran Compiler, Transpiler, dan Bundler
              </h3>
              <p className="doc-card__text">
                Dalam ekosistem <strong>TypeScript + Vite</strong>, ketiga kakas ini bekerja saling
                melengkapi dengan tanggung jawab yang berbeda:
              </p>
              <ul className="doc-card__list">
                <li>
                  <strong>Compiler (<code>tsc</code> — TypeScript Compiler):</strong> Bertugas
                  menganalisis seluruh pohon sintaks dan memverifikasi kecocokan tipe data antar
                  file (<em>static type checking</em> melalui <code>npx tsc --noEmit</code>). Jika
                  ada properti <code>Task</code> yang salah tipe, Compiler akan menghentikan proses
                  dan melaporkan baris error secara akurat.
                </li>
                <li>
                  <strong>Transpiler (esbuild / SWC di dalam Vite):</strong> Bertugas menerjemahkan
                  kode dari satu bahasa/standar ke tingkat abstraksi yang setara—yakni mengubah
                  sintaks TypeScript (<code>.ts</code>/<code>.tsx</code>) dan JSX menjadi JavaScript
                  standar yang dimengerti browser dengan menghapus anotasi tipe (
                  <em>type stripping</em>) secara sangat cepat.
                </li>
                <li>
                  <strong>Bundler (Rollup / Rolldown pada <code>vite build</code>):</strong>{' '}
                  Bertugas menggabungkan puluhan file modul JavaScript, dependensi npm, dan CSS
                  menjadi paket file produksi (di folder <code>dist/</code>) lengkap dengan optimasi{' '}
                  <em>Tree-Shaking</em> (membuang kode yang tidak terpakai),{' '}
                  <em>Code-Splitting</em>, dan <em>Minification</em>.
                </li>
              </ul>
            </article>
          </div>
        </section>
      </div>
    </div>
  );
}
