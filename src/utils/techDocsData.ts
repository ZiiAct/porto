/**
 * src/utils/techDocsData.ts
 * Konten penjelasan singkat & terstruktur mengenai teknologi yang digunakan
 * pada halaman Manajemen Tugas (/tasks) dan halaman Portofolio (/portfolio).
 */

import { TechDocItem } from '../components/ui/TechDocDeck';

export const TASKS_TECH_DOCS: TechDocItem[] = [
  {
    id: 'tasks-doc-git',
    num: '01',
    category: 'Version Control',
    title: 'Git & GitHub',
    summary:
      'Pengelolaan riwayat perubahan kode, branching, merge, penyelesaian conflict, Pull Request, dan aturan .gitignore.',
    lead: 'Git digunakan sebagai sistem kontrol versi terdistribusi untuk mencatat setiap tahapan pengembangan secara rapi, sementara GitHub berfungsi sebagai repositori remote dan media kolaborasi.',
    points: [
      {
        label: 'Commit & Branching',
        detail:
          'Pengembangan fitur dipisahkan ke branch tersendiri (misalnya feature/filter-statistik-tugas dan feature/ui-badge-status) agar branch utama (main) selalu stabil dan siap deploy.',
      },
      {
        label: 'Merge, Pull Request & Conflict Resolution',
        detail:
          'Penggabungan kode dilakukan lewat git merge dan Pull Request. Ketika dua branch mengubah baris yang sama, merge conflict diselesaikan dengan meninjau penanda <<<<<<< HEAD hingga >>>>>>> lalu melakukan commit hasil resolusi.',
      },
      {
        label: 'Peran .gitignore',
        detail:
          'Menjaga agar folder berat seperti node_modules/, hasil build dist/, dan file konfigurasi lokal .env tidak pernah ikut terunggah ke repositori GitHub.',
      },
    ],
    codeSnippet: `git checkout -b feature/filter-statistik-tugas
git add src/pages/Tasks.tsx
git commit -m "feat(tasks): add task summary counters"
git checkout main && git merge feature/filter-statistik-tugas`,
  },
  {
    id: 'tasks-doc-npm',
    num: '02',
    category: 'Package Manager',
    title: 'npm & Semantic Versioning',
    summary:
      'Manajemen dependensi proyek lewat package.json, pemisahan dependencies vs devDependencies, dan aturan SemVer.',
    lead: 'npm (Node Package Manager) mengelola instalasi pustaka pihak ketiga serta menjalankan skrip otomasi pengembangan melalui berkas package.json.',
    points: [
      {
        label: 'npm Scripts',
        detail:
          'Menyediakan perintah standar seperti npm run dev (server lokal), npm run build (bundling produksi), dan npx tsc --noEmit (pemeriksaan tipe TypeScript).',
      },
      {
        label: 'dependencies vs devDependencies',
        detail:
          'dependencies memuat pustaka yang dibutuhkan saat aplikasi berjalan di browser (react, react-dom, react-router-dom, framer-motion). Sedangkan devDependencies hanya dipakai saat development & build (typescript, vite, @types/react).',
      },
      {
        label: 'Semantic Versioning (MAJOR.MINOR.PATCH)',
        detail:
          'Format versi seperti ^19.2.8 menandakan MAJOR (perubahan besar), MINOR (fitur baru kompatibel), dan PATCH (perbaikan bug). Tanda caret (^) memperbolehkan update minor/patch otomatis yang aman.',
      },
    ],
    codeSnippet: `{
  "scripts": { "dev": "vite", "build": "vite build" },
  "dependencies": { "react": "^19.2.8", "react-router-dom": "^7.18.3" },
  "devDependencies": { "typescript": "^5.x", "vite": "^8.2.2" }
}`,
  },
  {
    id: 'tasks-doc-ts',
    num: '03',
    category: 'Static Typing',
    title: 'TypeScript',
    summary:
      'Penerapan primitive types, array, interface, type alias & union type, serta fungsi generics untuk keamanan tipe.',
    lead: 'TypeScript menambahkan pengecekan tipe statis di atas JavaScript sehingga kesalahan struktur data dapat terdeteksi lebih awal sebelum aplikasi dijalankan di browser.',
    points: [
      {
        label: 'Primitive Types & Array',
        detail:
          'Menggunakan string (judul, mata kuliah), number (estimasi jam, timestamp), boolean (isCompleted), serta koleksi bertipe ketat Task[] dan string[].',
      },
      {
        label: 'Interface & Union Type',
        detail:
          'Kontrak objek didefinisikan lewat interface Task, TaskFormInput, dan TaskStats; sedangkan status dibatasi menggunakan union type: type TaskStatus = "Belum Selesai" | "Selesai".',
      },
      {
        label: 'Generics Sederhana (<T>)',
        detail:
          'Fungsi reusable saveToStorage<T>(key, data) dan loadFromStorage<T>(key, fallback) di src/utils/storage.ts menjaga tipe data tetap aman saat membaca maupun menyimpan ke localStorage.',
      },
    ],
    codeSnippet: `export type TaskStatus = 'Belum Selesai' | 'Selesai';
export interface Task { id: string; title: string; isCompleted: boolean; estimatedHours: number; }
export function loadFromStorage<T>(key: string, fallback: T): T { ... }`,
  },
  {
    id: 'tasks-doc-vite',
    num: '04',
    category: 'Build Tool',
    title: 'Vite',
    summary:
      'Development server instan berbasis Native ES Modules, Hot Module Replacement (HMR), dan build produksi optimal.',
    lead: 'Vite adalah build tool frontend modern yang memisahkan alur kerja development super cepat dari proses bundling produksi yang teroptimasi.',
    points: [
      {
        label: 'Native ESM & Instant HMR',
        detail:
          'Saat menjalankan npm run dev, Vite menyajikan modul langsung ke browser via Native ES Modules tanpa membundel seluruh proyek terlebih dahulu, sehingga perubahan kode tampil seketika melalui HMR.',
      },
      {
        label: 'Production Build (vite build)',
        detail:
          'Saat membangun rilis produksi, Vite mengemas seluruh kode TypeScript, React, dan CSS menjadi aset statis terkompresi di folder dist/ yang ringan dan siap di-deploy.',
      },
    ],
    codeSnippet: `// vite.config.ts
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
export default defineConfig({ plugins: [react()] });`,
  },
  {
    id: 'tasks-doc-env',
    num: '05',
    category: 'Configuration',
    title: 'Environment Variables',
    summary:
      'Pemisahan konfigurasi lewat .env dan .env.example dengan prefix VITE_ serta perlindungan kredensial rahasia.',
    lead: 'Environment Variables memisahkan nilai konfigurasi aplikasi dari kode sumber sehingga mudah disesuaikan antara lingkungan lokal dan produksi.',
    points: [
      {
        label: 'Prefix VITE_ & import.meta.env',
        detail:
          'Vite hanya mengekspos variabel berawalan VITE_ ke sisi browser (seperti VITE_APP_NAME dan VITE_APP_VERSION yang tampil pada header aplikasi ini).',
      },
      {
        label: 'Keamanan & Template .env.example',
        detail:
          'Password atau secret API key tidak boleh disimpan di kode frontend maupun diunggah ke GitHub. File .env diabaikan oleh .gitignore, sedangkan struktur key dibagikan melalui .env.example.',
      },
    ],
    codeSnippet: `# .env (tidak ikut commit Git)
VITE_APP_NAME="Sistem Manajemen Tugas Kuliah"
VITE_APP_VERSION="1.0.0"`,
  },
  {
    id: 'tasks-doc-toolchain',
    num: '06',
    category: 'Core Architecture',
    title: 'Compiler, Transpiler & Bundler',
    summary:
      'Perbedaan peran tsc sebagai Compiler, esbuild/SWC sebagai Transpiler, dan Rollup/Rolldown sebagai Bundler.',
    lead: 'Dalam ekosistem TypeScript dan Vite, proses mengubah kode sumber menjadi aplikasi web siap tayang melibatkan tiga kakas dengan peran yang saling melengkapi.',
    points: [
      {
        label: 'Compiler — TypeScript Compiler (tsc)',
        detail:
          'Menganalisis keseluruhan struktur kode dan memeriksa kecocokan tipe data antar file (static type checking melalui npx tsc --noEmit) guna mencegah bug tipe sebelum build.',
      },
      {
        label: 'Transpiler — esbuild / SWC di dalam Vite',
        detail:
          'Menerjemahkan sintaks TypeScript (.ts/.tsx) dan JSX menjadi JavaScript standar yang dipahami browser dengan menghapus anotasi tipe (type stripping) secara sangat cepat.',
      },
      {
        label: 'Bundler — Rollup / Rolldown pada vite build',
        detail:
          'Menggabungkan puluhan modul JavaScript, paket npm, dan stylesheet menjadi berkas produksi efisien lengkap dengan Tree-Shaking, Code-Splitting, dan Minification.',
      },
    ],
  },
];

export const PORTFOLIO_TECH_DOCS: TechDocItem[] = [
  {
    id: 'porto-doc-components',
    num: '01',
    category: 'Component-Based UI',
    title: 'Reusable React Components',
    summary:
      'Pemecahan antarmuka menjadi 5 komponen mandiri dan dapat digunakan ulang di src/components/portfolio/.',
    lead: 'Antarmuka halaman portofolio dibangun dengan pendekatan modular menggunakan 5 komponen React independen yang saling dikomposisikan.',
    points: [
      {
        label: 'MediaRenderer.tsx',
        detail:
          'Merender media secara kondisional: mengubah tautan YouTube (watch?v=ID&t=56s) menjadi iframe embed, tautan Google Drive menjadi preview, serta mengonversi gambar lokal ke format .webp.',
      },
      {
        label: 'ProjectCard.tsx & DetailModal.tsx',
        detail:
          'ProjectCard menyajikan pratinjau media ber-bezel tipis lengkap dengan tombol bintang Unggulan di pojok atas, sedangkan DetailModal menampilkan overlay informasi dan media ukuran penuh saat kartu diklik.',
      },
      {
        label: 'FilterPill.tsx & TechBadge.tsx',
        detail:
          'FilterPill mengelola tombol kategori beserta counter jumlah karya secara dinamis, sedangkan TechBadge menampilkan chip teknologi dan penanda karya unggulan.',
      },
    ],
    codeSnippet: `src/components/portfolio/
├── MediaRenderer.tsx
├── TechBadge.tsx
├── FilterPill.tsx
├── ProjectCard.tsx
└── DetailModal.tsx`,
  },
  {
    id: 'porto-doc-props',
    num: '02',
    category: 'Data Flow',
    title: 'Penggunaan Props',
    summary:
      'Aliran data satu arah dari induk ke anak melalui data props dan callback props bertipe TypeScript.',
    lead: 'Setiap komponen reusable menerima konfigurasi dan fungsi aksi melalui Props yang divalidasi dengan interface TypeScript.',
    points: [
      {
        label: 'Data Props',
        detail:
          'Komponen induk Portfolio.tsx meneruskan data seperti project: ProjectItem ke ProjectCard, label & count & isActive ke FilterPill, serta type & src & title ke MediaRenderer.',
      },
      {
        label: 'Callback Props',
        detail:
          'Komunikasi dari komponen anak ke induk dilakukan melalui fungsi callback seperti onSelect(project), onToggleFeatured(id), onClick(), dan onClose().',
      },
    ],
    codeSnippet: `export interface ProjectCardProps {
  project: ProjectItem;
  onSelect: (project: ProjectItem) => void;
  onToggleFeatured: (id: string) => void;
}`,
  },
  {
    id: 'porto-doc-state',
    num: '03',
    category: 'Reactivity',
    title: 'Penggunaan State (useState)',
    summary:
      'Pengelolaan state reaktif untuk daftar karya, filter kategori, pencarian real-time, form WebP, dan modal detail.',
    lead: 'Hook useState menjaga sinkronisasi antarmuka secara otomatis setiap kali data karya atau interaksi pengguna berubah tanpa perlu reload halaman.',
    points: [
      {
        label: 'State Daftar Karya & Persistensi',
        detail:
          'State projects menyimpan array ProjectItem[] yang dimuat dan disimpan otomatis ke localStorage melalui efek samping useEffect.',
      },
      {
        label: 'State Filter, Pencarian & Overlay',
        detail:
          'activeFilter dan searchQuery menyaring galeri secara instan, showAddForm mengontrol visibilitas form tambah karya beserta compressionStats WebP, dan selectedProject mengontrol DetailModal.',
      },
    ],
    codeSnippet: `const [activeFilter, setActiveFilter] = useState<PortfolioFilter>('Semua');
const [searchQuery, setSearchQuery] = useState<string>('');
const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);`,
  },
  {
    id: 'porto-doc-events',
    num: '04',
    category: 'Interactivity',
    title: 'Event Handling & Rendering',
    summary:
      'Penanganan interaksi klik, input terkontrol, upload kompresor WebP, conditional rendering, dan list rendering.',
    lead: 'Seluruh fitur interaktif berjalan melalui event handler React yang digabungkan dengan conditional rendering dan list rendering efisien.',
    points: [
      {
        label: 'Event Handling (onClick, onChange, onSubmit)',
        detail:
          'Menangani klik bintang pojok atas (e.stopPropagation() agar tidak memicu modal), klik kartu untuk membuka DetailModal, onChange file input untuk compressImageToWebP(), serta onSubmit form tambah karya.',
      },
      {
        label: 'Conditional & List Rendering',
        detail:
          'Conditional rendering menentukan tampilan video vs gambar WebP, form unggah, modal detail, dan empty state; sedangkan .map() dengan prop key unik merender seluruh FilterPill, ProjectCard, dan TechBadge.',
      },
    ],
  },
];
