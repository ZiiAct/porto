/**
 * Sidebar.tsx
 * Fixed left edge: vertical name + role label (TypeScript).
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
        <span className="sidebar__play">▶</span> Ziyad
      </Link>

      {/* Role & Quick link to Tugas App — bottom of sidebar */}
      <Link
        to="/tugas"
        className="sidebar__role"
        title="Buka Aplikasi Manajemen Tugas Kuliah"
      >
        Developer &amp; Designer • Tugas
      </Link>
    </motion.aside>
  );
}
