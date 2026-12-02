/**
 * Sidebar.tsx
 * Fixed left edge bezel (Hitam Putih kontras tinggi, lebih lebar & klikabel).
 */

import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import './Sidebar.css';

export interface SidebarProps {
  isDark?: boolean;
}

export default function Sidebar({ isDark = false }: SidebarProps) {
  return (
    <motion.aside
      className={`sidebar${isDark ? ' sidebar--dark' : ''}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.6, delay: 0.1 }}
    >
      <Link to="/" className="sidebar__link" title="Kembali ke Halaman Utama">
        <span className="sidebar__name">
          <span className="sidebar__play">▶</span> Home
        </span>
      </Link>

      <Link
        to="/about"
        className="sidebar__role"
        title="Buka Profil Mahasiswa"
      >
        Profile
      </Link>
    </motion.aside>
  );
}
