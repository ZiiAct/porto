/**
 * src/components/layout/TopBar.tsx
 * Global Top Bezel (desain strip pembatas buku di bagian atas):
 *  - Kiri   : Portofolio (/portfolio)
 *  - Tengah : Ziyadul Quwwah Ahmad Yasin — NIM 1247050053 (/about)
 *  - Kanan  : Katalog (/katalog) & Tugas (/tasks)
 */

import { NavLink } from 'react-router-dom';
import './TopBar.css';

export interface TopBarProps {
  isDark?: boolean;
}

export default function TopBar({ isDark = false }: TopBarProps) {
  return (
    <header
      className={`top-bezel${isDark ? ' top-bezel--dark' : ''}`}
      aria-label="Navigasi utama atas"
    >
      {/* Kiri: Portofolio */}
      <div className="top-bezel__left">
        <NavLink
          to="/portfolio"
          className={({ isActive }) =>
            `top-bezel__link${isActive ? ' is-active' : ''}`
          }
        >
          Portofolio
        </NavLink>
      </div>

      {/* Tengah: Nama & NIM */}
      <div className="top-bezel__center">
        <NavLink
          to="/about"
          className={({ isActive }) =>
            `top-bezel__identity${isActive ? ' is-active' : ''}`
          }
          title="Lihat Profil Mahasiswa"
        >
          <span className="top-bezel__play" aria-hidden="true">
            ▶
          </span>
          <span>Ziyadul Quwwah Ahmad Yasin — NIM 1247050053</span>
        </NavLink>
      </div>

      {/* Kanan: Katalog & Tugas */}
      <nav className="top-bezel__right" aria-label="Tautan Katalog dan Tugas">
        <NavLink
          to="/katalog"
          className={({ isActive }) =>
            `top-bezel__link${isActive ? ' is-active' : ''}`
          }
        >
          Katalog
        </NavLink>
        <span className="top-bezel__sep" aria-hidden="true">
          /
        </span>
        <NavLink
          to="/tasks"
          className={({ isActive }) =>
            `top-bezel__link${isActive ? ' is-active' : ''}`
          }
        >
          Tugas
        </NavLink>
      </nav>
    </header>
  );
}
