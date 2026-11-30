/**
 * src/utils/portfolioData.ts
 * ============================================================================
 * Data Awal Karya Portofolio Nyata (Ziyadul Quwwah Ahmad Yasin - 1247050053)
 * Mencakup:
 * 1. Proyek Video YouTube (watch?v=V6phH_k72S0&t=56s)
 * 2. Tiga Proyek Video Google Drive
 * 3. Sepuluh Karya Desain Grafis, UI/UX, dan Fotografi dari src/assets/
 *    yang otomatis dikompresi ke format WebP.
 * 4. Proyek Aplikasi Web Manajemen Tugas Kuliah (TypeScript + Vite)
 * ============================================================================
 */

import { ProjectItem } from '../types/portfolio';

import walkmanImg from '../assets/90s walkman Promotional.png';
import arb2Img from '../assets/ARB2.png';
import artboard7Img from '../assets/Artboard 7@4x.png';
import frame1Img from '../assets/Frame 1.png';
import kemerdekaanImg from '../assets/hari kemerdekaan.png';
import heroImg from '../assets/hero.png';
import photoNightImg from '../assets/IMG_20220202_214728.jpg';
import oprekImg from '../assets/ini oprek.png';
import itFairImg from '../assets/IT fair Nametag.png';
import omybImg from '../assets/OMYB9R1.png';
import twibonSaintekImg from '../assets/twibon saintek n mapping.png';

export const PORTFOLIO_STORAGE_KEY = 'portoziyad_portfolio_items_v2';

export const INITIAL_PORTFOLIO_PROJECTS: ProjectItem[] = [
  {
    id: 'proj-yt-amv-1',
    title: 'AMV & Audio-Visual Rhythm Editing Showcase',
    category: 'Video & AMV',
    mediaType: 'youtube',
    mediaSrc: 'https://www.youtube.com/watch?v=V6phH_k72S0&t=56s',
    description:
      'Karya penyuntingan video (AMV) dengan sinkronisasi ritme audio, transisi dinamis, dan komposisi visual sinematik yang dimulai pada detik ke-56.',
    technologies: ['AMV Editing', 'Visual Pacing', 'Color Grading', 'Audio Sync'],
    year: '2026',
    isFeatured: true,
    externalUrl: 'https://www.youtube.com/watch?v=V6phH_k72S0&t=56s',
  },
  {
    id: 'proj-drive-video-1',
    title: 'Creative Motion & Video Production I (Google Drive)',
    category: 'Video & AMV',
    mediaType: 'drive',
    mediaSrc:
      'https://drive.google.com/file/d/1kpTgEu515DA36f-ZHyt7ow1LjuUeqRBm/view?t=7.984',
    description:
      'Produksi video kreatif dan eksplorasi motion graphics dengan penataan komposisi visual serta penyuntingan timeline presisi.',
    technologies: ['Video Production', 'Motion Graphics', 'Creative Media'],
    year: '2026',
    isFeatured: true,
    externalUrl:
      'https://drive.google.com/file/d/1kpTgEu515DA36f-ZHyt7ow1LjuUeqRBm/view?t=7.984',
  },
  {
    id: 'proj-drive-video-2',
    title: 'Visual Storytelling & Subtitle Translation Reel II (Google Drive)',
    category: 'Video & AMV',
    mediaType: 'drive',
    mediaSrc:
      'https://drive.google.com/file/d/1Sseu9jQWcjijD_pAPoThtRmcqdKEUgC8/view?t=63.832',
    description:
      'Karya penyuntingan video kreatif yang memadukan storytelling visual, typesetting subtitle, dan penyesuaian atmosfer audio.',
    technologies: ['Visual Storytelling', 'Japanese Subtitling', 'Video Editing'],
    year: '2026',
    isFeatured: true,
    externalUrl:
      'https://drive.google.com/file/d/1Sseu9jQWcjijD_pAPoThtRmcqdKEUgC8/view?t=63.832',
  },
  {
    id: 'proj-drive-video-3',
    title: 'Vocaloid / OpenUtau & Creative Media Reel III (Google Drive)',
    category: 'Video & AMV',
    mediaType: 'drive',
    mediaSrc:
      'https://drive.google.com/file/d/1GqA2UO4fAI44A4kR-d8hbq4Z2FuYn45D/view?t=0.993',
    description:
      'Eksperimen media audio-visual dan komposisi kreatif menggunakan aransemen vokal sintetis serta visualisasi gerak.',
    technologies: ['OpenUtau / Vocaloid', 'Audio-Visual', 'Creative Editing'],
    year: '2026',
    isFeatured: true,
    externalUrl:
      'https://drive.google.com/file/d/1GqA2UO4fAI44A4kR-d8hbq4Z2FuYn45D/view?t=0.993',
  },
  {
    id: 'proj-webp-walkman',
    title: '90s Walkman Retro Promotional Poster Design',
    category: 'UI/UX & Media',
    mediaType: 'webp',
    mediaSrc: walkmanImg,
    description:
      'Desain poster promosi bertema produk retro 90s Walkman dengan eksplorasi tipografi klasik, tekstur cetak, dan tata letak editorial. Dioptimasi dari PNG 14.1 MB ke format WebP ringan.',
    technologies: ['Graphic Design', 'Poster Layout', 'WebP Optimization'],
    year: '2025',
    isFeatured: true,
    originalSizeKB: 14110,
    compressedSizeKB: 168,
  },
  {
    id: 'proj-webp-twibbon-saintek',
    title: 'Twibbon & Visual Mapping Fakultas Sains dan Teknologi',
    category: 'UI/UX & Media',
    mediaType: 'webp',
    mediaSrc: twibonSaintekImg,
    description:
      'Perancangan identitas visual kampanye Twibbon dan mapping kegiatan kemahasiswaan Fakultas Sains dan Teknologi (FST) UIN Sunan Gunung Djati Bandung.',
    technologies: ['Branding Kampanye', 'Kominfo DEMA FST', 'WebP Canvas'],
    year: '2025',
    isFeatured: true,
    originalSizeKB: 1346,
    compressedSizeKB: 112,
  },
  {
    id: 'proj-webp-frame1',
    title: 'UI/UX Design Frame & Visual Interface Exploration',
    category: 'UI/UX & Media',
    mediaType: 'webp',
    mediaSrc: frame1Img,
    description:
      'Eksplorasi perancangan antarmuka dan tata letak visual menggunakan Figma dengan pendekatan hierarki tipografi modern.',
    technologies: ['Figma', 'UI/UX Design', 'Prototyping', 'WebP'],
    year: '2025',
    isFeatured: true,
    originalSizeKB: 1052,
    compressedSizeKB: 94,
  },
  {
    id: 'proj-webp-kemerdekaan',
    title: 'Poster Kampanye Hari Kemerdekaan RI — Kominfo DEMA FST',
    category: 'UI/UX & Media',
    mediaType: 'webp',
    mediaSrc: kemerdekaanImg,
    description:
      'Desain publikasi peringatan Hari Kemerdekaan Republik Indonesia untuk media sosial resmi DEMA FST UIN SGD (Kabinet NARAKARSA).',
    technologies: ['Social Media Campaign', 'DEMA FST', 'Visual Design'],
    year: '2025',
    isFeatured: false,
    originalSizeKB: 1446,
    compressedSizeKB: 128,
  },
  {
    id: 'proj-webp-oprek',
    title: 'Visual Campaign Open Recruitment Organisasi Mahasiswa',
    category: 'UI/UX & Media',
    mediaType: 'webp',
    mediaSrc: oprekImg,
    description:
      'Desain poster digital untuk publikasi Open Recruitment kepanitiaan dan organisasi mahasiswa di lingkungan Fakultas Sains dan Teknologi.',
    technologies: ['Event Communication', 'Poster Design', 'WebP'],
    year: '2025',
    isFeatured: false,
    originalSizeKB: 542,
    compressedSizeKB: 76,
  },
  {
    id: 'proj-webp-itfair',
    title: 'Desain ID Card & Nametag Event IT Fair',
    category: 'UI/UX & Media',
    mediaType: 'webp',
    mediaSrc: itFairImg,
    description:
      'Perancangan nametag dan kartu identitas panitia/peserta untuk kegiatan tahunan IT Fair Teknik Informatika.',
    technologies: ['Event Branding', 'Print & Digital Media', 'IT Fair'],
    year: '2025',
    isFeatured: false,
    originalSizeKB: 349,
    compressedSizeKB: 58,
  },
  {
    id: 'proj-webp-arb2',
    title: 'ARB2 Visual Graphic Composition & Digital Artwork',
    category: 'UI/UX & Media',
    mediaType: 'webp',
    mediaSrc: arb2Img,
    description:
      'Komposisi desain grafis ARB2 yang memadukan kontras warna tegas dan elemen tipografi modern.',
    technologies: ['Digital Artwork', 'Visual Composition', 'WebP'],
    year: '2025',
    isFeatured: false,
    originalSizeKB: 750,
    compressedSizeKB: 89,
  },
  {
    id: 'proj-webp-artboard7',
    title: 'Artboard 7@4x High-DPI Editorial Layout',
    category: 'UI/UX & Media',
    mediaType: 'webp',
    mediaSrc: artboard7Img,
    description:
      'Eksplorasi layout artboard resolusi tinggi (@4x) untuk kebutuhan aset antarmuka dan media publikasi digital.',
    technologies: ['Editorial Layout', 'Vector & Raster', 'WebP'],
    year: '2025',
    isFeatured: false,
    originalSizeKB: 108,
    compressedSizeKB: 34,
  },
  {
    id: 'proj-webp-omyb',
    title: 'Digital Illustration & Mockup Visual Exploration (OMYB9R1)',
    category: 'UI/UX & Media',
    mediaType: 'webp',
    mediaSrc: omybImg,
    description:
      'Karya pengolahan visual dan mockup beresolusi tinggi yang dikompresi secara otomatis ke format WebP tanpa mengurangi ketajaman.',
    technologies: ['Visual Mockup', 'Image Processing', 'WebP Canvas'],
    year: '2025',
    isFeatured: false,
    originalSizeKB: 4329,
    compressedSizeKB: 142,
  },
  {
    id: 'proj-webp-photography',
    title: 'Atmospheric Photography & Color Grading Study',
    category: 'UI/UX & Media',
    mediaType: 'webp',
    mediaSrc: photoNightImg,
    description:
      'Karya fotografi yang diolah dengan penyesuaian tone warna dan dikompresi dari file JPEG 6.1 MB menjadi format WebP yang cepat dimuat.',
    technologies: ['Photography', 'Color Grading', 'WebP Compression'],
    year: '2024',
    isFeatured: false,
    originalSizeKB: 6105,
    compressedSizeKB: 136,
  },
  {
    id: 'proj-web-taskapp',
    title: 'Sistem Manajemen Tugas Kuliah (React 19 + TypeScript + Vite)',
    category: 'Web & Aplikasi',
    mediaType: 'webp',
    mediaSrc: heroImg,
    description:
      'Aplikasi web pengelolaan daftar tugas kuliah dengan fitur CRUD lengkap, filter status, penyimpanan localStorage berbasis Generics <T>, serta konfigurasi Environment Variables (.env).',
    technologies: ['React 19', 'TypeScript', 'Vite', 'Generics <T>', 'LocalStorage'],
    year: '2026',
    isFeatured: true,
    externalUrl: '/tasks',
    originalSizeKB: 13,
    compressedSizeKB: 8,
  },
];
