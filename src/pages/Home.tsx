/**
 * Home.tsx — Halaman Utama (Split-Screen Gateway)
 *
 * Memberikan pilihan 2 sisi sejak awal masuk website:
 *  - Sisi Kiri  (01): Menuju Portofolio (/porto)
 *  - Sisi Kanan (02): Menuju Aplikasi Manajemen Daftar Tugas Kuliah (/tugas)
 *
 * Desain tetap selaras dengan estetika editorial portoziyad.web.id
 * (hairlines, tipografi Playfair Display + Dancing Script + DM Mono, serta ShapeMockup).
 */

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import ShapeMockup from '../components/ui/ShapeMockup';
import './Home.css';

type HoveredSide = 'left' | 'right' | null;

const APP_NAME: string =
  import.meta.env.VITE_APP_NAME || 'Sistem Manajemen Tugas Kuliah';
const APP_VERSION: string = import.meta.env.VITE_APP_VERSION || '1.0.0';

export default function Home() {
  const navigate = useNavigate();
  const [hoveredSide, setHoveredSide] = useState<HoveredSide>(null);

  return (
    <div className="gateway">
      {/* Top center pill indicator */}
      <div className="gateway__top-pill" aria-hidden="true">
        Select Experience
      </div>

      {/* Split-screen 2-sided container */}
      <div className="gateway__split">
        {/* ── SISI KIRI: PORTOFOLIO ── */}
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
          onClick={() => navigate('/porto')}
          role="button"
          tabIndex={0}
          aria-label="Masuk ke halaman Portofolio"
          id="gateway-left-porto"
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') navigate('/porto');
          }}
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.65, ease: [0.65, 0, 0.35, 1] }}
        >
          {/* Decorative geometric shapes matching portfolio aesthetic */}
          <div className="gateway__shapes" aria-hidden="true">
            <div className="gateway__shape gateway__shape--l1">
              <ShapeMockup
                width="100%"
                height="100%"
                shape="rect"
                color="lavender"
                label="canvas"
              />
            </div>
            <div className="gateway__shape gateway__shape--l2">
              <ShapeMockup
                width="100%"
                height="100%"
                shape="rounded"
                color="dark"
                label="works"
              />
            </div>
            <div className="gateway__shape gateway__shape--l3">
              <ShapeMockup
                width="100%"
                height="100%"
                shape="circle"
                color="warm"
                label="01"
              />
            </div>
          </div>

          <div className="gateway__content">
            <div className="gateway__meta">
              <span className="gateway__num">(01)</span>
              <span className="gateway__category">SISI KIRI • CREATIVE ARCHIVE</span>
            </div>

            <h1 className="gateway__title">PORTFOLIO</h1>

            <p className="gateway__script">
              Selected works &amp; interactive canvas
            </p>

            <p className="gateway__desc">
              Eksplorasi karya desain, eksperimen visual, dan proyek kreatif Ziyad dalam tampilan kanvas horizontal interaktif.
            </p>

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
          onClick={() => navigate('/tugas')}
          role="button"
          tabIndex={0}
          aria-label="Masuk ke Aplikasi Manajemen Daftar Tugas Kuliah"
          id="gateway-right-tugas"
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') navigate('/tugas');
          }}
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.65, delay: 0.08, ease: [0.65, 0, 0.35, 1] }}
        >
          {/* Decorative geometric shapes matching portfolio aesthetic */}
          <div className="gateway__shapes" aria-hidden="true">
            <div className="gateway__shape gateway__shape--r1">
              <ShapeMockup
                width="100%"
                height="100%"
                shape="rounded"
                color="charcoal"
                label="typescript"
              />
            </div>
            <div className="gateway__shape gateway__shape--r2">
              <ShapeMockup
                width="100%"
                height="100%"
                shape="rect"
                color="sage"
                label="vite + .env"
              />
            </div>
            <div className="gateway__shape gateway__shape--r3">
              <ShapeMockup
                width="100%"
                height="100%"
                shape="pill"
                color="lavender"
                label="v1.0"
              />
            </div>
          </div>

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
              Aplikasi web manajemen daftar tugas perkuliahan berbasis TypeScript &amp; Vite lengkap dengan fitur CRUD, filter status, serta dokumentasi arsitektur.
            </p>

            <div className="gateway__cta-row">
              <span className="gateway__cta-btn gateway__cta-btn--accent">
                <span>Buka Aplikasi Tugas</span>
                <span className="gateway__cta-arrow">→</span>
              </span>
            </div>
          </div>
        </motion.section>
      </div>

      {/* Bottom status strip mirroring BottomBar aesthetic */}
      <footer className="gateway__bottom" aria-label="Navigasi cepat">
        <span className="gateway__bottom-left">01 / PORTOFOLIO (/porto)</span>
        <span className="gateway__bottom-center">
          ▶ PILIH DESTINASI HALAMAN
        </span>
        <span className="gateway__bottom-right">
          02 / MANAJEMEN TUGAS (/tugas)
        </span>
      </footer>
    </div>
  );
}
