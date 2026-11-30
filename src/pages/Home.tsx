/**
 * Home.tsx — Halaman Utama (Split-Screen Gateway + Portfolio Highlights)
 * Mahasiswa: Ziyadul Quwwah Ahmad Yasin (NIM: 1247050053)
 *
 * Memberikan pilihan 2 sisi sejak awal masuk website:
 *  - Sisi Kiri  (01): Menuju Portofolio Interaktif (/portfolio)
 *  - Sisi Kanan (02): Menuju Aplikasi Manajemen Daftar Tugas Kuliah (/tasks)
 */

import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import TechBadge from '../components/portfolio/TechBadge';
import { INITIAL_PORTFOLIO_PROJECTS } from '../utils/portfolioData';
import './Home.css';

type HoveredSide = 'left' | 'right' | null;

const APP_NAME: string =
  import.meta.env.VITE_APP_NAME || 'Sistem Manajemen Tugas Kuliah';
const APP_VERSION: string = import.meta.env.VITE_APP_VERSION || '1.0.0';

export default function Home() {
  const navigate = useNavigate();
  const [hoveredSide, setHoveredSide] = useState<HoveredSide>(null);

  const featuredCount: number = INITIAL_PORTFOLIO_PROJECTS.filter(
    (p) => p.isFeatured
  ).length;

  return (
    <div className="gateway">
      {/* Top center pill indicator with Student Identity & Quick Catalog Link */}
      <div className="gateway__top-pill">
        <Link to="/about">
          Ziyadul Quwwah Ahmad Yasin • NIM 1247050053
        </Link>
        <span> • </span>
        <Link to="/katalog">
          <strong>Katalog Buku &amp; Anime (/katalog) →</strong>
        </Link>
      </div>

      {/* Split-screen 2-sided container */}
      <div className="gateway__split">
        {/* ── SISI KIRI: PORTOFOLIO (Component-Based UI) ── */}
        <motion.section
          className={`gateway__panel gateway__panel--left ${
            hoveredSide === 'left'
              ? 'is-active'
              : hoveredSide === 'right'
              ? 'is-dimmed'
              : ''
          }`}
          onMouseEnter={() => setHoveredSide('left')}
          onMouseLeave={() => setHoveredSide(null)}
          onClick={() => navigate('/portfolio')}
          role="button"
          tabIndex={0}
          aria-label="Masuk ke halaman Portofolio"
          id="gateway-left-porto"
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') navigate('/portfolio');
          }}
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.65, ease: [0.65, 0, 0.35, 1] }}
        >
          <div className="gateway__content">
            <div className="gateway__meta">
              <span className="gateway__num">(01)</span>
              <span className="gateway__category">
                SISI KIRI • COMPONENT-BASED UI PORTFOLIO
              </span>
            </div>

            <h1 className="gateway__title">PORTFOLIO</h1>

            <p className="gateway__script">
              {INITIAL_PORTFOLIO_PROJECTS.length} Karya ({featuredCount} Unggulan) •
              WebP &amp; Video Showcase
            </p>

            <p className="gateway__desc">
              Galeri karya interaktif berbasis komponen React reusable: AMV YouTube,
              Video Kreatif Google Drive, serta 10 Desain Grafis &amp; UI/UX dengan
              kompresor gambar WebP otomatis.
            </p>

            {/* Reusable TechBadge Highlights */}
            <div className="gateway__highlights">
              <TechBadge label="YouTube & Drive Embed" variant="featured" />
              <TechBadge label="HTML5 Canvas WebP Compressor" />
              <TechBadge label="5 Reusable React Components" />
            </div>

            <div className="gateway__cta-row">
              <span className="gateway__cta-btn">
                <span>Masuk ke Portofolio</span>
                <span className="gateway__cta-arrow">→</span>
              </span>
            </div>
          </div>
        </motion.section>

        {/* Central vertical divider line with badge */}
        <div className="gateway__divider" aria-hidden="true">
          <span className="gateway__divider-badge">OR</span>
        </div>

        {/* ── SISI KANAN: APLIKASI MANAJEMEN DAFTAR TUGAS ── */}
        <motion.section
          className={`gateway__panel gateway__panel--right ${
            hoveredSide === 'right'
              ? 'is-active'
              : hoveredSide === 'left'
              ? 'is-dimmed'
              : ''
          }`}
          onMouseEnter={() => setHoveredSide('right')}
          onMouseLeave={() => setHoveredSide(null)}
          onClick={() => navigate('/tasks')}
          role="button"
          tabIndex={0}
          aria-label="Masuk ke Aplikasi Manajemen Daftar Tugas Kuliah"
          id="gateway-right-tugas"
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') navigate('/tasks');
          }}
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.65, delay: 0.08, ease: [0.65, 0, 0.35, 1] }}
        >
          <div className="gateway__content">
            <div className="gateway__meta">
              <span className="gateway__num">(02)</span>
              <span className="gateway__category">
                SISI KANAN • WEB APP &amp; DOKUMENTASI
              </span>
            </div>

            <h2 className="gateway__title">TUGAS KULIAH</h2>

            <p className="gateway__script">
              {APP_NAME} (v{APP_VERSION})
            </p>

            <p className="gateway__desc">
              Aplikasi web manajemen daftar tugas perkuliahan berbasis TypeScript &amp;
              Vite lengkap dengan fitur CRUD, filter status, serta dokumentasi
              arsitektur pengembangan.
            </p>

            <div className="gateway__highlights">
              <TechBadge label="TypeScript Generics <T>" variant="featured" />
              <TechBadge label="Vite + .env Config" />
              <TechBadge label="LocalStorage CRUD" />
            </div>

            <div className="gateway__cta-row">
              <span className="gateway__cta-btn gateway__cta-btn--accent">
                <span>Buka Aplikasi Tugas</span>
                <span className="gateway__cta-arrow">→</span>
              </span>
            </div>
          </div>
        </motion.section>
      </div>

      {/* Bottom status strip */}
      <footer className="gateway__bottom" aria-label="Navigasi cepat">
        <span className="gateway__bottom-left">01 / PORTOFOLIO (/portfolio)</span>
        <span className="gateway__bottom-center">
          ▶ ZIYADUL QUWWAH AHMAD YASIN — NIM 1247050053
        </span>
        <span className="gateway__bottom-right">
          02 / MANAJEMEN TUGAS (/tasks)
        </span>
      </footer>
    </div>
  );
}
