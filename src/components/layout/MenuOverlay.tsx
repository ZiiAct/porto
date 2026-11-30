/**
 * MenuOverlay.tsx
 * Fullscreen dark navigation overlay (TypeScript).
 */

import { motion, AnimatePresence, Variants } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { NavItem } from '../../types/portfolio';
import './MenuOverlay.css';

const NAV_ITEMS: NavItem[] = [
  { num: '01', title: 'Home', tag: 'Pilihan utama (2 sisi)', path: '/' },
  {
    num: '02',
    title: 'Portfolio',
    tag: 'Video & Design Gallery',
    path: '/portfolio',
  },
  {
    num: '03',
    title: 'Katalog',
    tag: 'Katalog Buku & Anime (API)',
    path: '/katalog',
  },
  {
    num: '04',
    title: 'About',
    tag: 'Ziyadul Quwwah (1247050053)',
    path: '/about',
  },
  {
    num: '05',
    title: 'Tasks',
    tag: 'Manajemen Tugas Kuliah',
    path: '/tasks',
  },
  { num: '06', title: 'Contact', tag: 'Get in touch', path: '/contact' },
];

// Overlay animation variants
const overlayVariants: Variants = {
  hidden: {
    clipPath: 'inset(0 0 100% 0)',
    transition: { duration: 0.55, ease: [0.65, 0, 0.35, 1] },
  },
  visible: {
    clipPath: 'inset(0 0 0% 0)',
    transition: { duration: 0.6, ease: [0.65, 0, 0.35, 1] },
  },
};

// Nav item stagger
const itemVariants: Variants = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: 0.15 + i * 0.08,
      duration: 0.5,
      ease: [0.65, 0, 0.35, 1],
    },
  }),
};

export interface MenuOverlayProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function MenuOverlay({ isOpen, onClose }: MenuOverlayProps) {
  const navigate = useNavigate();

  const handleNav = (path: string): void => {
    onClose();
    setTimeout(() => navigate(path), 300);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="menu-overlay"
          variants={overlayVariants}
          initial="hidden"
          animate="visible"
          exit="hidden"
          aria-modal="true"
          role="dialog"
          aria-label="Navigation menu"
        >
          {/* Horizontal hairlines */}
          <div className="menu-overlay__lines" aria-hidden="true">
            {[...Array(6)].map((_, i: number) => (
              <div className="menu-overlay__line" key={i} />
            ))}
          </div>

          {/* Nav items */}
          <nav className="menu-overlay__nav">
            {NAV_ITEMS.map((item: NavItem, i: number) => (
              <motion.div
                key={item.title}
                className="menu-nav-item"
                custom={i}
                variants={itemVariants}
                initial="hidden"
                animate="visible"
                onClick={() => handleNav(item.path)}
                id={`nav-item-${item.title.toLowerCase()}`}
              >
                <span className="menu-nav-item__num">({item.num})</span>
                <span className="menu-nav-item__title">
                  {item.title.toUpperCase()}
                </span>
                <span className="menu-nav-item__tag">{item.tag}</span>
              </motion.div>
            ))}
          </nav>

          {/* Bottom links */}
          <div className="menu-overlay__bottom">
            <a
              href="mailto:hello@portoziyad.web.id"
              className="menu-overlay__bottom-link"
              id="menu-email-link"
            >
              Ziyadul Quwwah Ahmad Yasin (1247050053)
            </a>
            <a
              href="https://github.com/ZiiAct"
              target="_blank"
              rel="noopener noreferrer"
              className="menu-overlay__bottom-link"
              id="menu-github-link"
            >
              GitHub (@ZiiAct)
            </a>
            <a
              href="https://www.linkedin.com/in/ziyadul-quwwah-40355b363"
              target="_blank"
              rel="noopener noreferrer"
              className="menu-overlay__bottom-link"
              id="menu-linkedin-link"
            >
              LinkedIn
            </a>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
