import { FiChevronLeft, FiChevronRight } from "react-icons/fi";

export type PaginationProps = {
  currentPage: number;
  totalPages: number;
  totalItems?: number;
  itemsPerPage: number;
  onPageChange: (pagina: number) => void;
};

const Pagination = ({
  currentPage,
  totalPages,
  totalItems,
  itemsPerPage,
  onPageChange,
}: PaginationProps) => {
  if (totalPages <= 1) return null;

  const getVisiblePages = () => {
    const visiblePages: number[] = [];
    const maxVisible = 5;
    if (totalPages <= maxVisible) {
      for (let i = 1; i <= totalPages; i++) visiblePages.push(i);
    } else {
      const start = Math.max(1, currentPage - 2);
      const end = Math.min(totalPages, start + maxVisible - 1);
      for (let i = start; i <= end; i++) visiblePages.push(i);
    }
    return visiblePages;
  };

  const visiblePages = getVisiblePages();
  const start = (currentPage - 1) * itemsPerPage + 1;
  const end = Math.min(
    currentPage * itemsPerPage,
    totalItems || currentPage * itemsPerPage,
  );

  return (
    <nav
      className="mt-8 flex w-full flex-col flex-wrap gap-3 sm:flex-row sm:items-center sm:justify-between"
      role="navigation"
      aria-label="Paginación"
    >
      {/* Info */}
      <div className="px-1 text-xs text-muted sm:text-sm">
        Mostrando {start}-{end} de {totalItems || end}
      </div>

      <div className="flex w-full min-w-0 flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
        {/* Controles */}
        <div className="flex min-w-0 items-center justify-center gap-2 sm:justify-start">
          <button
            type="button"
            aria-label="Página anterior"
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage === 1}
            className="flex shrink-0 items-center rounded-control bg-divider px-2.5 py-2 text-xs text-fg transition-colors hover:bg-divider disabled:cursor-not-allowed disabled:opacity-50 sm:px-3 sm:text-sm"
          >
            <FiChevronLeft className="h-4 w-4 shrink-0" />
            <span className="ml-1 hidden sm:inline">Anterior</span>
          </button>

          {/* Páginas */}
          <div
            className="flex max-w-full min-w-0 scrollbar-thin gap-1 overflow-x-auto px-1"
            aria-label="Lista de páginas"
          >
            {/* Primera */}
            {(visiblePages[0] ?? 1) > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => onPageChange(1)}
                  className="min-w-[34px] rounded-control bg-divider px-2.5 py-1.5 text-xs text-fg hover:bg-divider sm:text-sm"
                >
                  1
                </button>
                {(visiblePages[0] ?? 1) > 2 && (
                  <span className="px-1.5 py-1.5 text-xs text-muted select-none sm:text-sm">
                    …
                  </span>
                )}
              </>
            )}

            {/* Dinámicas */}
            {visiblePages.map((pageNum) => (
              <button
                type="button"
                key={pageNum}
                onClick={() => onPageChange(pageNum)}
                className={`min-w-[34px] rounded-control px-2.5 py-1.5 text-xs whitespace-nowrap transition-colors sm:text-sm ${
                  currentPage === pageNum
                    ? "bg-accent-bg text-white"
                    : "bg-divider text-fg hover:bg-divider"
                }`}
                aria-current={currentPage === pageNum ? "page" : undefined}
              >
                {pageNum}
              </button>
            ))}

            {/* Última */}
            {(visiblePages[visiblePages.length - 1] ?? totalPages) <
              totalPages && (
              <>
                {(visiblePages[visiblePages.length - 1] ?? totalPages) <
                  totalPages - 1 && (
                  <span className="px-1.5 py-1.5 text-xs text-muted select-none sm:text-sm">
                    …
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => onPageChange(totalPages)}
                  className="min-w-[34px] rounded-control bg-divider px-2.5 py-1.5 text-xs text-fg hover:bg-divider sm:text-sm"
                >
                  {totalPages}
                </button>
              </>
            )}
          </div>

          <button
            type="button"
            aria-label="Página siguiente"
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
            className="flex shrink-0 items-center rounded-control bg-divider px-2.5 py-2 text-xs text-fg transition-colors hover:bg-divider disabled:cursor-not-allowed disabled:opacity-50 sm:px-3 sm:text-sm"
          >
            <span className="mr-1 hidden sm:inline">Siguiente</span>
            <FiChevronRight className="h-4 w-4 shrink-0" />
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Pagination;
