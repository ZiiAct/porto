/**
 * src/components/catalog/PaginationBar.tsx
 * Komponen Reusable #3: Navigasi halaman (Sebelumnya, nomor halaman, Berikutnya).
 */

export interface PaginationBarProps {
  currentPage: number;
  totalPages: number;
  hasNextPage: boolean;
  onPageChange: (page: number) => void;
}

export default function PaginationBar({
  currentPage,
  totalPages,
  hasNextPage,
  onPageChange,
}: PaginationBarProps) {
  const safeTotal = Math.max(1, totalPages);

  // Membuat daftar nomor halaman di sekitar currentPage
  const getPageNumbers = (): number[] => {
    const pages: number[] = [];
    const start = Math.max(1, currentPage - 2);
    const end = Math.min(safeTotal, start + 4);
    for (let i = start; i <= end; i++) {
      pages.push(i);
    }
    return pages;
  };

  return (
    <nav className="catalog-pagination" aria-label="Navigasi halaman katalog">
      <button
        type="button"
        className="catalog-pagination__btn"
        disabled={currentPage <= 1}
        onClick={() => onPageChange(currentPage - 1)}
      >
        ← Sebelumnya
      </button>

      <div className="catalog-pagination__numbers">
        {getPageNumbers().map((pageNum) => (
          <button
            key={pageNum}
            type="button"
            className={`catalog-pagination__num ${
              pageNum === currentPage ? 'is-current' : ''
            }`}
            onClick={() => onPageChange(pageNum)}
            aria-current={pageNum === currentPage ? 'page' : undefined}
          >
            {pageNum}
          </button>
        ))}
      </div>

      <button
        type="button"
        className="catalog-pagination__btn"
        disabled={!hasNextPage && currentPage >= safeTotal}
        onClick={() => onPageChange(currentPage + 1)}
      >
        Berikutnya →
      </button>
    </nav>
  );
}
