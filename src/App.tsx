/**
 * App.tsx — Root component (TypeScript)
 *
 * Provides:
 *  - CatalogProvider (Global State via React Context API)
 *  - Fixed frame layout (sidebar, global student identity bar, menu button, menu overlay)
 *  - React Router page routing:
 *      /                   -> Home (Split-screen 2 sisi + Quick Navigation)
 *      /porto, /portfolio  -> Portfolio (Component-Based Interactive Portfolio)
 *      /about              -> About (Profil Mahasiswa: Ziyadul Quwwah Ahmad Yasin - 1247050053)
 *      /tugas, /tasks      -> Tasks (Aplikasi Manajemen Daftar Tugas Kuliah)
 *      /katalog            -> CatalogLayout (Nested Route Parent)
 *        ├── index         -> CatalogExplorePage (3 Anime & 3 Buku Favorit + API Search)
 *        ├── favorit       -> CatalogFavoritesPage (Daftar Favorit & Catatan Pribadi)
 *        └── :type/:id     -> CatalogDetailPage (Dynamic Route Detail Anime/Buku)
 *      /work, /contact
 */

import React, { useState } from 'react';
import { Routes, Route, useLocation, Link } from 'react-router-dom';
import { AnimatePresence, motion, Variants } from 'framer-motion';

import { CatalogProvider } from './context/CatalogContext';
import Sidebar from './components/layout/Sidebar';
import MenuButton from './components/layout/MenuButton';
import MenuOverlay from './components/layout/MenuOverlay';

import Home from './pages/Home';
import Portfolio from './pages/Portfolio';
import Tasks from './pages/Tasks';
import Work from './pages/Work';
import About from './pages/About';
import Contact from './pages/Contact';

import CatalogLayout from './pages/catalog/CatalogLayout';
import CatalogExplorePage from './pages/catalog/CatalogExplorePage';
import CatalogFavoritesPage from './pages/catalog/CatalogFavoritesPage';
import CatalogDetailPage from './pages/catalog/CatalogDetailPage';

/* Page enter/exit variants */
const pageVariants: Variants = {
  initial: { opacity: 0 },
  enter: {
    opacity: 1,
    transition: { duration: 0.45, ease: [0.65, 0, 0.35, 1] },
  },
  exit: {
    opacity: 0,
    transition: { duration: 0.3, ease: [0.65, 0, 0.35, 1] },
  },
};

interface AnimatedPageProps {
  children: React.ReactNode;
}

function AnimatedPage({ children }: AnimatedPageProps) {
  return (
    <motion.div
      variants={pageVariants}
      initial="initial"
      animate="enter"
      exit="exit"
      style={{ position: 'fixed', inset: 0 }}
    >
      {children}
    </motion.div>
  );
}

export default function App() {
  const [menuOpen, setMenuOpen] = useState<boolean>(false);
  const location = useLocation();

  const toggleMenu = (): void => setMenuOpen((prev: boolean) => !prev);
  const closeMenu = (): void => setMenuOpen(false);

  const routeKey = location.pathname.startsWith('/katalog')
    ? '/katalog'
    : location.pathname;

  return (
    <CatalogProvider>
      {/* ── Global horizontal hairlines ── */}
      <div className="grid-lines" aria-hidden="true">
        {[...Array(6)].map((_, i: number) => (
          <div className="grid-line" key={i} />
        ))}
      </div>

      {/* ── Global Student Identity Badge (Visible across the entire site) ── */}
      <div className="global-student-bar" aria-label="Identitas Mahasiswa">
        <Link to="/about" className="global-student-bar__pill">
          <span className="global-student-bar__dot" />
          <span className="global-student-bar__name">
            Ziyadul Quwwah Ahmad Yasin
          </span>
          <span className="global-student-bar__nim">NIM: 1247050053</span>
        </Link>
      </div>

      {/* ── Left sidebar ── */}
      <Sidebar isDark={menuOpen} />

      {/* ── Right menu button ── */}
      <MenuButton isOpen={menuOpen} onToggle={toggleMenu} />

      {/* ── Full-screen menu overlay ── */}
      <MenuOverlay isOpen={menuOpen} onClose={closeMenu} />

      {/* ── Page content (routed) ── */}
      <AnimatePresence mode="wait">
        <Routes location={location} key={routeKey}>
          <Route
            path="/"
            element={
              <AnimatedPage>
                <Home />
              </AnimatedPage>
            }
          />
          <Route
            path="/porto"
            element={
              <AnimatedPage>
                <Portfolio />
              </AnimatedPage>
            }
          />
          <Route
            path="/portfolio"
            element={
              <AnimatedPage>
                <Portfolio />
              </AnimatedPage>
            }
          />
          <Route
            path="/katalog"
            element={
              <AnimatedPage>
                <CatalogLayout />
              </AnimatedPage>
            }
          >
            <Route index element={<CatalogExplorePage />} />
            <Route path="favorit" element={<CatalogFavoritesPage />} />
            <Route path=":type/:id" element={<CatalogDetailPage />} />
          </Route>
          <Route
            path="/tugas"
            element={
              <AnimatedPage>
                <Tasks />
              </AnimatedPage>
            }
          />
          <Route
            path="/tasks"
            element={
              <AnimatedPage>
                <Tasks />
              </AnimatedPage>
            }
          />
          <Route
            path="/work"
            element={
              <AnimatedPage>
                <Work />
              </AnimatedPage>
            }
          />
          <Route
            path="/about"
            element={
              <AnimatedPage>
                <About />
              </AnimatedPage>
            }
          />
          <Route
            path="/contact"
            element={
              <AnimatedPage>
                <Contact />
              </AnimatedPage>
            }
          />
        </Routes>
      </AnimatePresence>
    </CatalogProvider>
  );
}
