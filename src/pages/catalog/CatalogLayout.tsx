/**
 * src/pages/catalog/CatalogLayout.tsx
 * Layout Induk untuk Nested Routing (/katalog, /katalog/favorit, /katalog/:type/:id)
 * Menggunakan <Outlet /> dari react-router-dom.
 */

import { NavLink, Link, Outlet } from 'react-router-dom';
import { useCatalogContext } from '../../context/CatalogContext';
import './Catalog.css';

export default function CatalogLayout() {
  const { favorites, reviews } = useCatalogContext();

  return (
    <div className="catalog-page">
      <div className="catalog-container">
        {/* Top Header & Global Site Navigation */}
        <header className="catalog-header">
          <div className="catalog-header__top">
            <div className="catalog-brand-pill">
              <span className="catalog-brand-pill__dot" />
              <span>Katalog Buku &amp; Anime</span>
              <span className="catalog-brand-pill__sub">
                Jikan API v4 &amp; Open Library
              </span>
            </div>

            <nav className="catalog-site-nav" aria-label="Navigasi antar halaman">
              <Link to="/" className="catalog-site-link">
                ← Menu Utama
              </Link>
              <Link to="/portfolio" className="catalog-site-link">
                Portofolio
              </Link>
              <Link to="/about" className="catalog-site-link">
                Profil
              </Link>
              <Link to="/tasks" className="catalog-site-link">
                Manajemen Tugas
              </Link>
            </nav>
          </div>

          <div className="catalog-hero">
            <h1 className="catalog-hero__title">
              Eksplorasi Katalog Anime &amp; Literatur Buku
            </h1>
            <p className="catalog-hero__subtitle">
              Temukan koleksi anime populer dari MyAnimeList (Jikan API) dan arsip
              buku dunia dari Open Library, simpan daftar favorit, serta tambahkan
              catatan ulasan pribadi Anda.
            </p>
          </div>

          {/* Internal Sub-Navigation for Nested Routes */}
          <nav
            className="catalog-subnav"
            aria-label="Sub-navigasi Katalog Buku dan Anime"
          >
            <NavLink
              to="/katalog"
              end
              className={({ isActive }) =>
                `catalog-subnav__tab ${isActive ? 'is-active' : ''}`
              }
            >
              <span>Eksplorasi Katalog</span>
            </NavLink>

            <NavLink
              to="/katalog/favorit"
              className={({ isActive }) =>
                `catalog-subnav__tab ${isActive ? 'is-active' : ''}`
              }
            >
              <span>Daftar Favorit &amp; Catatan</span>
              <span className="catalog-subnav__count">
                {favorites.length} Fav • {reviews.length} Ulasan
              </span>
            </NavLink>
          </nav>
        </header>

        {/* Nested Route Content (<Outlet />) */}
        <main className="catalog-main">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
