/**
 * src/pages/About.tsx — Halaman Profil & Identitas Mahasiswa
 */

import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import ziyadPhoto from '../assets/ziyad.jpeg';
import './About.css';

interface SkillCategory {
  title: string;
  tag: string;
  skills: string[];
  description: string;
}

const SKILL_CATEGORIES: SkillCategory[] = [
  {
    title: 'Web Development',
    tag: '01 / ENGINEERING',
    skills: ['React', 'TypeScript', 'Vite', 'HTML5 & CSS3', 'Firebase', 'WordPress'],
    description:
      'Membangun aplikasi web modern berbasis komponen (Component-Based UI) yang cepat, responsif, dan terstruktur dengan static typing.',
  },
  {
    title: 'UI/UX Design',
    tag: '02 / INTERFACE',
    skills: ['Figma', 'Wireframing', 'Interactive Prototyping', 'Design System'],
    description:
      'Merancang antarmuka pengguna yang estetis, intuitif, dan berorientasi pada kenyamanan pengalaman pengguna.',
  },
  {
    title: 'Data Science & Database',
    tag: '03 / DATA & BACKEND',
    skills: ['Python', 'MariaDB', 'SQL Query Optimization', 'Data Analysis'],
    description:
      'Mengolah data, merancang skema basis data relasional terstruktur, serta melakukan analisis eksploratif berbasis Python.',
  },
  {
    title: 'Creative Media & Audio-Visual',
    tag: '04 / CREATIVE WORKS',
    skills: [
      'Penulisan Fiksi',
      'Translasi Subtitle Jepang',
      'Vocaloid / OpenUtau Composition',
      'AMV & Video Editing',
    ],
    description:
      'Menggabungkan kreativitas naratif, penerjemahan bahasa Jepang, aransemen vokal sintetis, dan penyuntingan video ritmis.',
  },
];

export default function About() {
  return (
    <div className="about-page">
      <div className="about-container">
        {/* Top Navigation Bar */}
        <header className="about-topbar">
          <div className="about-topbar__id">
            <span className="about-topbar__dot" />
            <span>PROFIL MAHASISWA • TEKNIK INFORMATIKA UIN SGD</span>
          </div>
          <nav className="about-topbar__nav" aria-label="Navigasi halaman profil">
            <Link to="/" className="about-nav-link">
              ← Menu Utama
            </Link>
            <Link to="/portfolio" className="about-nav-link">
              Portofolio Karya
            </Link>
            <Link to="/katalog" className="about-nav-link about-nav-link--primary">
              Katalog Buku &amp; Anime →
            </Link>
            <Link to="/katalog/favorit" className="about-nav-link">
              ★ Favorit &amp; Catatan
            </Link>
            <Link to="/tasks" className="about-nav-link">
              Aplikasi Tugas
            </Link>
          </nav>
        </header>

        {/* Hero Identity Card */}
        <motion.section
          className="about-profile-card"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55 }}
        >
          <div className="about-profile-card__header">
            <img
              src={ziyadPhoto}
              alt="Foto Profil Ziyadul Quwwah Ahmad Yasin"
              className="about-avatar"
              style={{
                width: '96px',
                height: '96px',
                borderRadius: '50%',
                objectFit: 'cover',
                objectPosition: 'center top',
                border: '2px solid currentColor',
              }}
            />

            <div className="about-identity">
              <div className="about-identity__badges">
                <span className="about-badge about-badge--dark">
                  NIM: 1247050053
                </span>
                <span className="about-badge about-badge--accent">
                  S1 Teknik Informatika
                </span>
              </div>
              <h1 className="about-identity__name">
                Ziyadul Quwwah Ahmad Yasin
              </h1>
              <p className="about-identity__headline">
                Web Developer • UI/UX Designer • Data Science &amp; Creative Media Enthusiast
              </p>
            </div>
          </div>

          <p className="about-profile-card__bio">
            Mahasiswa S1 Teknik Informatika di Fakultas Sains dan Teknologi (FST),{' '}
            <strong>UIN Sunan Gunung Djati Bandung</strong> yang berfokus pada pengembangan
            aplikasi web modern berbasis React &amp; TypeScript, perancangan antarmuka
            UI/UX, pengolahan basis data, serta produksi media kreatif dan audio-visual.
          </p>

          <div className="about-quick-grid">
            <div className="about-info-box">
              <span className="about-info-box__label">NAMA LENGKAP</span>
              <strong className="about-info-box__value">
                Ziyadul Quwwah Ahmad Yasin
              </strong>
            </div>
            <div className="about-info-box">
              <span className="about-info-box__label">NOMOR INDUK MAHASISWA (NIM)</span>
              <strong className="about-info-box__value">1247050053</strong>
            </div>
            <div className="about-info-box">
              <span className="about-info-box__label">PENDIDIKAN</span>
              <strong className="about-info-box__value">
                S1 Teknik Informatika — FST, UIN Sunan Gunung Djati Bandung
              </strong>
            </div>
          </div>
        </motion.section>

        {/* Education & Organization Grid */}
        <section className="about-two-col">
          <motion.article
            className="about-section-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.1 }}
          >
            <span className="about-section-card__eyebrow">01 / PENDIDIKAN AKADEMIK</span>
            <h2 className="about-section-card__title">
              UIN Sunan Gunung Djati Bandung
            </h2>
            <p className="about-section-card__sub">
              Mahasiswa S1 Teknik Informatika — Fakultas Sains dan Teknologi (FST)
            </p>
            <p className="about-section-card__desc">
              Mendalami pengembangan perangkat lunak berbasis web dan mobile, rekayasa
              perangkat lunak, manajemen basis data, kecerdasan buatan, serta jaringan
              komputer melalui pendekatan berbasis proyek (project-based learning).
            </p>
          </motion.article>

          <motion.article
            className="about-section-card about-section-card--dark"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.18 }}
          >
            <span className="about-section-card__eyebrow">02 / PENGALAMAN ORGANISASI</span>
            <h2 className="about-section-card__title">
              Staf Departemen Kominfo — DEMA FST UIN SGD
            </h2>
            <p className="about-section-card__sub">
              Dewan Eksekutif Mahasiswa FST (Kabinet NARAKARSA)
            </p>
            <p className="about-section-card__desc">
              Aktif mengelola kampanye media sosial fakultas, merancang materi publikasi
              dan komunikasi visual event kemahasiswaan, serta berkontribusi dalam
              pengembangan dan pengelolaan website resmi organisasi.
            </p>
          </motion.article>
        </section>

        {/* Focus & Skills Section */}
        <section className="about-skills-section">
          <div className="about-skills-section__header">
            <span className="about-section-card__eyebrow">
              03 / FOKUS &amp; KEAHLIAN TEKNIS
            </span>
            <h2 className="about-skills-section__title">
              Kompetensi Teknologi &amp; Media Kreatif
            </h2>
          </div>

          <div className="about-skills-grid">
            {SKILL_CATEGORIES.map((category: SkillCategory) => (
              <article key={category.title} className="about-skill-card">
                <span className="about-skill-card__tag">{category.tag}</span>
                <h3 className="about-skill-card__title">{category.title}</h3>
                <p className="about-skill-card__desc">{category.description}</p>
                <div className="about-skill-card__chips">
                  {category.skills.map((skill: string) => (
                    <span key={skill} className="about-skill-chip">
                      {skill}
                    </span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Social & External Links */}
        <footer className="about-footer-links">
          <div className="about-footer-links__left">
            <strong>Ziyadul Quwwah Ahmad Yasin</strong> • NIM 1247050053
          </div>
          <div className="about-footer-links__right">
            <a
              href="https://github.com/ZiiAct"
              target="_blank"
              rel="noopener noreferrer"
              className="about-ext-link"
            >
              GitHub (@ZiiAct) ↗
            </a>
            <a
              href="https://www.linkedin.com/in/ziyadul-quwwah-40355b363"
              target="_blank"
              rel="noopener noreferrer"
              className="about-ext-link"
            >
              LinkedIn ↗
            </a>
            <a
              href="https://www.instagram.com/ziyadul_q/"
              target="_blank"
              rel="noopener noreferrer"
              className="about-ext-link"
            >
              Instagram (@ziyadul_q) ↗
            </a>
          </div>
        </footer>
      </div>
    </div>
  );
}
