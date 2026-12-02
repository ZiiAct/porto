/**
 * src/components/ui/TechDocDeck.tsx
 * ============================================================================
 * Komponen Reusable Kartu Penjelasan Teknologi (Monochrome: Abu, Putih, Hitam)
 * Interaksi:
 * - Klik kartu -> memicu animasi efek coretan (strikethrough sweep) melintasi
 *   judul kartu, lalu membuka overlay detail yang bersih & terstruktur.
 * ============================================================================
 */

import { useState, useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import './TechDocDeck.css';

export interface TechDocPoint {
  label: string;
  detail: string;
}

export interface TechDocItem {
  id: string;
  num: string;
  category: string;
  title: string;
  summary: string;
  lead: string;
  points: TechDocPoint[];
  codeSnippet?: string;
}

export interface TechDocDeckProps {
  sectionId?: string;
  eyebrow: string;
  heading: string;
  description: string;
  items: TechDocItem[];
  columns?: 2 | 3;
}

export default function TechDocDeck({
  sectionId,
  eyebrow,
  heading,
  description,
  items,
  columns = 3,
}: TechDocDeckProps) {
  const [strikingId, setStrikingId] = useState<string | null>(null);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const timerRef = useRef<number | null>(null);

  const activeItem: TechDocItem | null =
    activeIndex !== null && items[activeIndex] ? items[activeIndex] : null;

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (activeIndex === null) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveIndex(null);
      } else if (e.key === 'ArrowRight') {
        setActiveIndex((prev) =>
          prev === null ? null : (prev + 1) % items.length
        );
      } else if (e.key === 'ArrowLeft') {
        setActiveIndex((prev) =>
          prev === null ? null : (prev - 1 + items.length) % items.length
        );
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeIndex, items.length]);

  const handleCardClick = (item: TechDocItem, index: number): void => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }

    // 1. Jalankan efek coretan (strikethrough) terlebih dahulu
    setStrikingId(item.id);

    // 2. Setelah garis coretan selesai melintas, buka overlay detail
    timerRef.current = window.setTimeout(() => {
      setActiveIndex(index);
      setStrikingId(null);
    }, 340);
  };

  const handleClose = (): void => {
    setActiveIndex(null);
  };

  const handlePrev = (): void => {
    setActiveIndex((prev) =>
      prev === null ? null : (prev - 1 + items.length) % items.length
    );
  };

  const handleNext = (): void => {
    setActiveIndex((prev) =>
      prev === null ? null : (prev + 1) % items.length
    );
  };

  return (
    <section
      id={sectionId}
      className="tech-doc-deck"
      aria-label={heading}
    >
      <div className="tech-doc-deck__header">
        <span className="tech-doc-deck__eyebrow">{eyebrow}</span>
        <h2 className="tech-doc-deck__heading">{heading}</h2>
        <p className="tech-doc-deck__desc">{description}</p>
      </div>

      <div
        className={`tech-doc-deck__grid tech-doc-deck__grid--cols-${columns}`}
      >
        {items.map((item, idx) => {
          const isStriking = strikingId === item.id;
          return (
            <button
              key={item.id}
              type="button"
              className={`tech-doc-card ${isStriking ? 'is-striking' : ''}`}
              onClick={() => handleCardClick(item, idx)}
            >
              <div className="tech-doc-card__top">
                <span className="tech-doc-card__num">({item.num})</span>
                <span className="tech-doc-card__cat">{item.category}</span>
              </div>

              <h3 className="tech-doc-card__title">
                <span className="tech-doc-card__title-text">{item.title}</span>
              </h3>

              <p className="tech-doc-card__summary">{item.summary}</p>

              <div className="tech-doc-card__footer">
                <span className="tech-doc-card__cta">Baca selengkapnya</span>
                <span className="tech-doc-card__arrow" aria-hidden="true">
                  ↗
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* ── MONOCHROME OVERLAY MODAL ── */}
      <AnimatePresence>
        {activeItem && (
          <motion.div
            className="tech-doc-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={handleClose}
            role="dialog"
            aria-modal="true"
            aria-label={activeItem.title}
          >
            <motion.article
              className="tech-doc-modal"
              initial={{ opacity: 0, y: 24, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.98 }}
              transition={{ duration: 0.32, ease: [0.65, 0, 0.35, 1] }}
              onClick={(e) => e.stopPropagation()}
            >
              <header className="tech-doc-modal__header">
                <div className="tech-doc-modal__meta">
                  <span className="tech-doc-modal__num">
                    ({activeItem.num})
                  </span>
                  <span className="tech-doc-modal__cat">
                    {activeItem.category}
                  </span>
                </div>

                <button
                  type="button"
                  className="tech-doc-modal__close"
                  onClick={handleClose}
                  aria-label="Tutup overlay penjelasan"
                >
                  ✕ Tutup
                </button>
              </header>

              <div className="tech-doc-modal__body">
                <h3 className="tech-doc-modal__title">{activeItem.title}</h3>
                <p className="tech-doc-modal__lead">{activeItem.lead}</p>

                <ul className="tech-doc-modal__list">
                  {activeItem.points.map((point) => (
                    <li key={point.label} className="tech-doc-modal__point">
                      <strong className="tech-doc-modal__point-label">
                        {point.label}
                      </strong>
                      <p className="tech-doc-modal__point-detail">
                        {point.detail}
                      </p>
                    </li>
                  ))}
                </ul>

                {activeItem.codeSnippet && (
                  <pre className="tech-doc-modal__code">
                    <code>{activeItem.codeSnippet}</code>
                  </pre>
                )}
              </div>

              <footer className="tech-doc-modal__footer">
                <button
                  type="button"
                  className="tech-doc-modal__nav-btn"
                  onClick={handlePrev}
                >
                  ← Sebelumnya
                </button>

                <span className="tech-doc-modal__counter">
                  {(activeIndex ?? 0) + 1} / {items.length}
                </span>

                <button
                  type="button"
                  className="tech-doc-modal__nav-btn"
                  onClick={handleNext}
                >
                  Berikutnya →
                </button>
              </footer>
            </motion.article>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
