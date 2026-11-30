/**
 * Sidebar.tsx
 * Fixed left edge: vertical student name + NIM label (TypeScript).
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
      transition={{ duration: 0.8, delay: 0.2 }}
    >
      <Link to="/" className="sidebar__name" title="Beranda Portofolio">
        <span className="sidebar__play">▶</span> Ziyadul Quwwah Ahmad Yasin
      </Link>

      {/* NIM & Quick link to Profile — bottom of sidebar */}
      <Link
        to="/about"
        className="sidebar__role"
        title="Profil Mahasiswa — NIM 1247050053"
      >
        NIM 1247050053 • Informatika
      </Link>
    </motion.aside>
  );
}
