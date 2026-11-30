/**
 * src/pages/Portfolio.tsx
 * ============================================================================
 * Halaman Portofolio Interaktif — Component-Based UI Development with React
 * Mahasiswa: Ziyadul Quwwah Ahmad Yasin (NIM: 1247050053)
 *
 * Menerapkan konsep wajib React:
 * - Components (menggunakan 5 komponen reusable dari src/components/portfolio/)
 * - Props (mengirim data & callback antar komponen)
 * - useState (mengelola daftar karya, filter, pencarian, form upload WebP, modal, & docs)
 * - Event Handling (onClick, onChange, onSubmit, file upload & WebP compression)
 * - Conditional Rendering (modal detail, form tambah karya, docs arsitektur, empty state)
 * - List Rendering (.map() dengan key unik pada FilterPill, ProjectCard, dan TechBadge)
 * ============================================================================
 */

import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  MediaType,
  PortfolioCategory,
  PortfolioFilter,
  ProjectItem,
} from '../types/portfolio';
import { loadFromStorage, saveToStorage } from '../utils/storage';
import {
  compressImageToWebP,
  WebPCompressionResult,
} from '../utils/webpCompressor';
import {
  INITIAL_PORTFOLIO_PROJECTS,
  PORTFOLIO_STORAGE_KEY,
} from '../utils/portfolioData';

import FilterPill from '../components/portfolio/FilterPill';
import ProjectCard from '../components/portfolio/ProjectCard';
import DetailModal from '../components/portfolio/DetailModal';
import TechBadge from '../components/portfolio/TechBadge';
import MediaRenderer from '../components/portfolio/MediaRenderer';
import './Portfolio.css';

const FILTER_OPTIONS: PortfolioFilter[] = [
  'Semua',
  'Unggulan',
  'Video & AMV',
  'Design',
];

export default function Portfolio() {
  /* ── 1. STATE: Daftar Karya Portofolio (disimpan di localStorage) ── */
  const [projects, setProjects] = useState<ProjectItem[]>(() =>
    loadFromStorage<ProjectItem[]>(
      PORTFOLIO_STORAGE_KEY,
      INITIAL_PORTFOLIO_PROJECTS
    )
  );

  /* ── 2. STATE: Filter Kategori & Pencarian Real-Time (Fitur Interaktif 1) ── */
  const [activeFilter, setActiveFilter] = useState<PortfolioFilter>('Semua');
  const [searchQuery, setSearchQuery] = useState<string>('');

  /* ── 3. STATE: Form Tambah Karya & Kompresi WebP Otomatis (Fitur Interaktif 2) ── */
  const [showAddForm, setShowAddForm] = useState<boolean>(false);
  const [title, setTitle] = useState<string>('');
  const [category, setCategory] = useState<PortfolioCategory>('Design');
  const [mediaType, setMediaType] = useState<MediaType>('webp');
  const [mediaSrc, setMediaSrc] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [techInput, setTechInput] = useState<string>(
    'Graphic Design, Visual Layout, WebP Optimization'
  );
  const [year, setYear] = useState<string>('2026');
  const [isFeatured, setIsFeatured] = useState<boolean>(true);
  const [compressionStats, setCompressionStats] =
    useState<WebPCompressionResult | null>(null);
  const [isCompressing, setIsCompressing] = useState<boolean>(false);
  const [formNotice, setFormNotice] = useState<string | null>(null);

  /* ── 4. STATE: Modal Detail Karya & Toggle Dokumentasi React (Fitur Interaktif 3) ── */
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(
    null
  );
  const [showReactDocs, setShowReactDocs] = useState<boolean>(false);

  /* Simpan perubahan daftar proyek ke localStorage */
  useEffect(() => {
    saveToStorage<ProjectItem[]>(PORTFOLIO_STORAGE_KEY, projects);
  }, [projects]);

  /* Hitung jumlah karya per kategori untuk FilterPill */
  const categoryCounts = useMemo(() => {
    const counts: Record<PortfolioFilter, number> = {
      Semua: projects.length,
      Unggulan: projects.filter((p) => p.isFeatured).length,
      'Video & AMV': projects.filter((p) => p.category === 'Video & AMV')
        .length,
      Design: projects.filter((p) => p.category === 'Design').length,
    };
    return counts;
  }, [projects]);

  /* Filter & Cari karya secara real-time */
  const filteredProjects: ProjectItem[] = useMemo(() => {
    const byCategory = projects.filter((item: ProjectItem) => {
      if (activeFilter === 'Semua') return true;
      if (activeFilter === 'Unggulan') return item.isFeatured;
      return item.category === activeFilter;
    });

    const q = searchQuery.trim().toLowerCase();
    if (!q) return byCategory;

    return byCategory.filter(
      (item: ProjectItem) =>
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.technologies.some((t) => t.toLowerCase().includes(q))
    );
  }, [projects, activeFilter, searchQuery]);

  /* Event Handler: Upload file gambar (.jpg/.jpeg/.png) & kompres otomatis ke WebP */
  const handleFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ): Promise<void> => {
    const file: File | undefined = e.target.files?.[0];
    if (!file) return;

    setIsCompressing(true);
    setFormNotice(null);

    try {
      const result: WebPCompressionResult = await compressImageToWebP(
        file,
        0.8,
        1200
      );
      setMediaSrc(result.webpDataUrl);
      setCompressionStats(result);
      if (!title.trim()) {
        setTitle(file.name.replace(/\.[^/.]+$/, ''));
      }
      const savedPct = Math.max(
        1,
        Math.round(
          ((result.originalSizeKB - result.compressedSizeKB) /
            result.originalSizeKB) *
            100
        )
      );
      setFormNotice(
        `Berhasil dikonversi ke WebP! Ukuran turun dari ${result.originalSizeKB} KB menjadi ${result.compressedSizeKB} KB (Hemat ${savedPct}%).`
      );
    } catch (err) {
      setFormNotice(
        err instanceof Error
          ? err.message
          : 'Gagal mengompresi gambar ke format WebP.'
      );
    } finally {
      setIsCompressing(false);
    }
  };

  /* Event Handler: Tambah karya baru ke daftar portofolio */
  const handleAddProject = (e: React.FormEvent<HTMLFormElement>): void => {
    e.preventDefault();
    if (!title.trim() || !mediaSrc.trim()) {
      setFormNotice('Judul karya dan sumber media (File Gambar / URL) wajib diisi.');
      return;
    }

    const parsedTechs: string[] = techInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    const newProject: ProjectItem = {
      id: `proj-${Date.now()}`,
      title: title.trim(),
      category,
      mediaType,
      mediaSrc: mediaSrc.trim(),
      description:
        description.trim() ||
        'Karya portofolio yang ditambahkan melalui form interaktif React.',
      technologies:
        parsedTechs.length > 0 ? parsedTechs : ['Design', 'WebP'],
      year: year.trim() || '2026',
      isFeatured,
      externalUrl: mediaType !== 'webp' ? mediaSrc.trim() : undefined,
      originalSizeKB: compressionStats?.originalSizeKB,
      compressedSizeKB: compressionStats?.compressedSizeKB,
    };

    setProjects((prev) => [newProject, ...prev]);
    setTitle('');
    setMediaSrc('');
    setDescription('');
    setCompressionStats(null);
    setFormNotice(`Karya "${newProject.title}" berhasil ditambahkan ke portofolio!`);
  };

  /* Event Handler: Toggle status Unggulan pada kartu (klik bintang di pojok atas) */
  const handleToggleFeatured = (id: string): void => {
    setProjects((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, isFeatured: !item.isFeatured } : item
      )
    );
    setSelectedProject((prev) =>
      prev && prev.id === id
        ? { ...prev, isFeatured: !prev.isFeatured }
        : prev
    );
  };

  return (
    <div className="porto-page">
      <div className="porto-container">
        {/* ── TOP HEADER & STUDENT IDENTITY ── */}
        <header className="porto-header">
          <div className="porto-header__top">
            <div className="porto-student-pill">
              <span className="porto-student-pill__dot" />
              <strong>Ziyadul Quwwah Ahmad Yasin</strong>
              <span className="porto-student-pill__nim">NIM: 1247050053</span>
            </div>

            <nav className="porto-header__nav" aria-label="Navigasi portofolio">
              <Link to="/" className="porto-nav-btn">
                ← Menu Utama
              </Link>
              <Link to="/about" className="porto-nav-btn">
                Profil Mahasiswa (/about)
              </Link>
              <Link to="/tasks" className="porto-nav-btn">
                Aplikasi Tugas (/tasks)
              </Link>
            </nav>
          </div>

          <div className="porto-hero">
            <span className="porto-hero__eyebrow">
              COMPONENT-BASED UI DEVELOPMENT WITH REACT • TYPESCRIPT + VITE
            </span>
            <h1 className="porto-hero__title">
              Portofolio Karya &amp; Eksplorasi Media Kreatif
            </h1>
            <p className="porto-hero__subtitle">
              Klik pada karya untuk melihat overlay informasi lengkap, atau klik ikon{' '}
              <strong>★</strong> di pojok kanan atas media untuk menandai karya{' '}
              <strong>Unggulan</strong>.
            </p>
          </div>

          {/* Action Toolbar: Toggle Form Tambah Karya & Toggle Dokumentasi React */}
          <div className="porto-action-bar">
            <button
              type="button"
              className={`porto-cta-btn ${
                showAddForm ? 'porto-cta-btn--active' : 'porto-cta-btn--primary'
              }`}
              onClick={() => setShowAddForm((prev) => !prev)}
            >
              {showAddForm
                ? '✕ Tutup Form Tambah Karya'
                : '+ Tambah Karya Baru / Kompres Gambar ke WebP'}
            </button>

            <button
              type="button"
              className="porto-cta-btn porto-cta-btn--secondary"
              onClick={() => setShowReactDocs((prev) => !prev)}
            >
              {showReactDocs
                ? 'Sembunyikan Dokumentasi Komponen React'
                : '📖 Lihat Dokumentasi Arsitektur React'}
            </button>
          </div>
        </header>

        {/* ── FITUR INTERAKTIF 2: FORM TAMBAH KARYA & KOMPRESI WEBP OTOMATIS ── */}
        {showAddForm && (
          <section
            className="porto-add-panel"
            aria-label="Form Tambah Karya Portofolio"
          >
            <div className="porto-add-panel__header">
              <span className="porto-section-tag">
                FITUR INTERAKTIF 2 • WEBP COMPRESSOR &amp; DYNAMIC STATE
              </span>
              <h2>Tambah Karya Baru &amp; Konversi Gambar ke Format WebP</h2>
              <p>
                Unggah file gambar <code>.jpg</code>, <code>.jpeg</code>, atau{' '}
                <code>.png</code> untuk dikompresi otomatis menjadi{' '}
                <code>.webp</code> menggunakan <code>compressImageToWebP()</code>,
                atau masukkan tautan video YouTube maupun Google Drive.
              </p>
            </div>

            {formNotice && (
              <div className="porto-alert" role="status">
                <span>{formNotice}</span>
                <button
                  type="button"
                  onClick={() => setFormNotice(null)}
                  aria-label="Tutup pesan"
                >
                  ✕
                </button>
              </div>
            )}

            <form className="porto-form" onSubmit={handleAddProject}>
              <div className="porto-form__grid">
                <div className="porto-field">
                  <label htmlFor="porto-title">Judul Karya *</label>
                  <input
                    id="porto-title"
                    type="text"
                    placeholder="Contoh: Desain Poster Event Kampus / AMV Edit"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                  />
                </div>

                <div className="porto-field">
                  <label htmlFor="porto-category">Kategori Karya</label>
                  <select
                    id="porto-category"
                    value={category}
                    onChange={(e) =>
                      setCategory(e.target.value as PortfolioCategory)
                    }
                  >
                    <option value="Design">Design</option>
                    <option value="Video & AMV">Video &amp; AMV</option>
                  </select>
                </div>

                <div className="porto-field">
                  <label htmlFor="porto-media-type">Tipe Media</label>
                  <select
                    id="porto-media-type"
                    value={mediaType}
                    onChange={(e) => {
                      setMediaType(e.target.value as MediaType);
                      setMediaSrc('');
                      setCompressionStats(null);
                    }}
                  >
                    <option value="webp">
                      Gambar Lokal (Otomatis Kompresi ke .WebP)
                    </option>
                    <option value="youtube">Video YouTube (Embed Otomatis)</option>
                    <option value="drive">
                      Video / Folder Google Drive (Preview Otomatis)
                    </option>
                  </select>
                </div>

                <div className="porto-field">
                  <label htmlFor="porto-year">Tahun Pembuatan</label>
                  <input
                    id="porto-year"
                    type="text"
                    value={year}
                    onChange={(e) => setYear(e.target.value)}
                  />
                </div>
              </div>

              {/* Conditional Rendering berdasarkan tipe media yang dipilih */}
              {mediaType === 'webp' ? (
                <div className="porto-upload-zone">
                  <label htmlFor="porto-file-input" className="porto-upload-label">
                    <strong>
                      Pilih File Gambar (.JPG / .JPEG / .PNG) untuk Dikompresi ke
                      WebP
                    </strong>
                    <span>
                      Maksimal lebar 1200px • Dikonversi langsung di browser via
                      HTML5 Canvas
                    </span>
                  </label>
                  <input
                    id="porto-file-input"
                    type="file"
                    accept="image/png,image/jpeg,image/jpg,image/webp"
                    onChange={handleFileUpload}
                  />

                  {isCompressing && (
                    <p className="porto-compressing-text">
                      Sedang mengompresi gambar ke format WebP...
                    </p>
                  )}

                  {compressionStats && (
                    <div className="porto-compression-result">
                      <div className="porto-compression-result__stats">
                        <TechBadge
                          label={`Ukuran Asli: ${compressionStats.originalSizeKB} KB`}
                        />
                        <TechBadge
                          label={`Hasil WebP: ${compressionStats.compressedSizeKB} KB`}
                          variant="featured"
                        />
                      </div>
                      <div className="porto-compression-result__preview">
                        <MediaRenderer
                          type="webp"
                          src={compressionStats.webpDataUrl}
                          title={title || 'Pratinjau WebP'}
                        />
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="porto-field">
                  <label htmlFor="porto-media-url">
                    {mediaType === 'youtube'
                      ? 'URL Video YouTube (mendukung parameter waktu &t=56s) *'
                      : 'URL File Video atau Folder Google Drive *'}
                  </label>
                  <input
                    id="porto-media-url"
                    type="url"
                    placeholder={
                      mediaType === 'youtube'
                        ? 'https://www.youtube.com/watch?v=V6phH_k72S0&t=56s'
                        : 'https://drive.google.com/file/d/1kpTgEu515DA36f-ZHyt7ow1LjuUeqRBm/view'
                    }
                    value={mediaSrc}
                    onChange={(e) => setMediaSrc(e.target.value)}
                    required
                  />
                </div>
              )}

              <div className="porto-form__grid">
                <div className="porto-field">
                  <label htmlFor="porto-tech">
                    Tag Teknologi / Tools (pisahkan dengan koma)
                  </label>
                  <input
                    id="porto-tech"
                    type="text"
                    value={techInput}
                    onChange={(e) => setTechInput(e.target.value)}
                  />
                </div>

                <div className="porto-field porto-field--checkbox">
                  <label>
                    <input
                      type="checkbox"
                      checked={isFeatured}
                      onChange={(e) => setIsFeatured(e.target.checked)}
                    />
                    <span>Tandai sebagai Karya Unggulan (Featured)</span>
                  </label>
                </div>
              </div>

              <div className="porto-field">
                <label htmlFor="porto-desc">Deskripsi Karya</label>
                <textarea
                  id="porto-desc"
                  rows={3}
                  placeholder="Jelaskan konsep, proses pembuatan, dan teknologi yang digunakan..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>

              <div className="porto-form__submit-row">
                <button
                  type="submit"
                  className="porto-cta-btn porto-cta-btn--primary"
                >
                  Simpan Karya ke Portofolio
                </button>
              </div>
            </form>
          </section>
        )}

        {/* ── FITUR INTERAKTIF 1: FILTER KATEGORI & PENCARIAN REAL-TIME ── */}
        <section className="porto-filter-bar" aria-label="Filter dan pencarian karya">
          <div className="porto-filter-pills" role="tablist">
            {FILTER_OPTIONS.map((filterName: PortfolioFilter) => (
              <FilterPill
                key={filterName}
                label={filterName}
                count={categoryCounts[filterName]}
                isActive={activeFilter === filterName}
                onClick={() => setActiveFilter(filterName)}
              />
            ))}
          </div>

          <div className="porto-search-box">
            <input
              type="search"
              placeholder="Cari karya desain atau video..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Cari karya portofolio"
            />
          </div>
        </section>

        {/* ── LIST RENDERING: DAFTAR KARTU KARYA (Thin-Bezel Media Preview) ── */}
        <section className="porto-gallery-section" aria-label="Galeri Karya">
          {filteredProjects.length === 0 ? (
            <div className="porto-empty-state">
              <h3>Tidak ada karya yang cocok dengan filter pencarian</h3>
              <p>
                Coba ubah kata kunci pencarian atau pilih kategori filter lainnya.
              </p>
              <button
                type="button"
                className="porto-cta-btn porto-cta-btn--secondary"
                onClick={() => {
                  setActiveFilter('Semua');
                  setSearchQuery('');
                }}
              >
                Tampilkan Semua Karya
              </button>
            </div>
          ) : (
            <div className="porto-grid">
              {filteredProjects.map((project: ProjectItem) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  onSelect={(item) => setSelectedProject(item)}
                  onToggleFeatured={handleToggleFeatured}
                />
              ))}
            </div>
          )}
        </section>

        {/* ── FITUR INTERAKTIF 3: DOKUMENTASI ARSITEKTUR REACT (COMPONENT-BASED UI) ── */}
        {showReactDocs && (
          <section
            className="porto-react-docs"
            id="react-architecture-docs"
            aria-label="Dokumentasi Arsitektur Komponen React"
          >
            <div className="porto-react-docs__header">
              <span className="porto-section-tag">
                DOKUMENTASI TEKNIS • COMPONENT-BASED UI DEVELOPMENT WITH REACT
              </span>
              <h2>
                Arsitektur Reusable Components, Props, State (useState), &amp; Event
                Handling
              </h2>
              <p>
                Penjelasan implementasi pengembangan antarmuka berbasis komponen
                pada halaman portofolio <strong>Ziyadul Quwwah Ahmad Yasin (1247050053)</strong>:
              </p>
            </div>

            <div className="porto-react-docs__grid">
              <article className="porto-doc-card">
                <span className="porto-doc-card__num">01 / REUSABLE COMPONENTS</span>
                <h3>5 Komponen Mandiri di src/components/portfolio/</h3>
                <ul>
                  <li>
                    <code>MediaRenderer.tsx</code>: Merender media secara kondisional
                    (video YouTube &amp; Google Drive dengan preview autoplay tanpa
                    suara, serta gambar lokal yang dikonversi otomatis ke format{' '}
                    <code>.webp</code>).
                  </li>
                  <li>
                    <code>TechBadge.tsx</code>: Komponen chip reusable untuk
                    menampilkan tag keahlian dan badge status <em>Unggulan</em>.
                  </li>
                  <li>
                    <code>FilterPill.tsx</code>: Komponen tombol filter kategori (
                    <code>Semua</code>, <code>Unggulan</code>,{' '}
                    <code>Video &amp; AMV</code>, <code>Design</code>).
                  </li>
                  <li>
                    <code>ProjectCard.tsx</code>: Kartu karya minimalis ber-bezel
                    tipis dengan tombol bintang Unggulan di pojok atas media.
                  </li>
                  <li>
                    <code>DetailModal.tsx</code>: Overlay informasi lengkap dan
                    pemutar media ukuran penuh saat kartu diklik.
                  </li>
                </ul>
              </article>

              <article className="porto-doc-card">
                <span className="porto-doc-card__num">02 / PROPS &amp; TYPE SAFETY</span>
                <h3>Aliran Data Satu Arah (Unidirectional Data Flow)</h3>
                <p>
                  Setiap komponen menggunakan kontrak TypeScript{' '}
                  <code>interface</code> untuk memvalidasi <strong>Props</strong> yang
                  diterima dari komponen induk (<code>Portfolio.tsx</code>):
                </p>
                <ul>
                  <li>
                    <strong>Data Props:</strong> Mengirimkan objek{' '}
                    <code>project: ProjectItem</code>, <code>label: string</code>,{' '}
                    <code>count: number</code>, dan <code>isActive: boolean</code>.
                  </li>
                  <li>
                    <strong>Callback Props:</strong> Mengirimkan fungsi komunikasi
                    anak-ke-induk seperti <code>onSelect</code>,{' '}
                    <code>onToggleFeatured</code>, dan <code>onClose</code>.
                  </li>
                </ul>
              </article>

              <article className="porto-doc-card">
                <span className="porto-doc-card__num">03 / REACT STATE (useState)</span>
                <h3>Manajemen State Reaktif &amp; Persisten</h3>
                <ul>
                  <li>
                    <code>projects</code>: Menyimpan array <code>ProjectItem[]</code>{' '}
                    yang disinkronkan otomatis ke <code>localStorage</code>.
                  </li>
                  <li>
                    <code>activeFilter</code> &amp; <code>searchQuery</code>:
                    Mengontrol filter kategori dan pencarian teks secara real-time
                    tanpa reload halaman.
                  </li>
                  <li>
                    <code>compressionStats</code> &amp; <code>showAddForm</code>:
                    Mengelola state form unggah gambar beserta metrik hasil kompresi{' '}
                    <code>.webp</code>.
                  </li>
                  <li>
                    <code>selectedProject</code> &amp; <code>showReactDocs</code>:
                    Mengontrol visibilitas overlay <code>DetailModal</code> dan panel
                    dokumentasi arsitektur ini.
                  </li>
                </ul>
              </article>

              <article className="porto-doc-card">
                <span className="porto-doc-card__num">
                  04 / EVENT HANDLING, CONDITIONAL &amp; LIST RENDERING
                </span>
                <h3>Interaktivitas &amp; Efisiensi DOM</h3>
                <ul>
                  <li>
                    <strong>Event Handling:</strong> Menangani klik pada bintang
                    unggulan di pojok media, klik kartu untuk membuka overlay detail,
                    serta unggah file kompresor WebP (<code>compressImageToWebP</code>
                    ).
                  </li>
                  <li>
                    <strong>Conditional Rendering:</strong> Merender{' '}
                    <code>&lt;iframe&gt;</code> vs <code>&lt;img&gt;</code> sesuai
                    tipe media, pesan <em>empty-state</em>, serta overlay modal.
                  </li>
                  <li>
                    <strong>List Rendering:</strong> Merender koleksi filter, kartu
                    karya, dan daftar teknologi menggunakan <code>.map()</code> dengan
                    prop <code>key</code> unik.
                  </li>
                </ul>
              </article>
            </div>
          </section>
        )}
      </div>

      {/* ── MODAL OVERLAY INFORMASI LENGKAP KARYA (Reusable Component #5) ── */}
      <DetailModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
        onToggleFeatured={handleToggleFeatured}
      />
    </div>
  );
}
