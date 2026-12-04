import React from "react";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";

const Pagination = ({
  currentPage,
  totalPages,
  totalItems,
  itemsPerPage,
  onPageChange,
}) => {
  if (totalPages <= 1) return null;

  const getVisiblePages = () => {
    const visiblePages = [];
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
      className="mt-8 flex w-full flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
      role="navigation"
      aria-label="Paginación"
    >
      {/* Info */}
      <div className="px-1 text-xs text-gray-600 sm:text-sm">
        Mostrando {start}-{end} de {totalItems || end}
      </div>

      <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
        {/* Controles */}
        <div className="flex items-center justify-center gap-2 sm:justify-start">
          <button
            type="button"
            aria-label="Página anterior"
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage === 1}
            className="flex items-center rounded-lg bg-gray-100 px-2.5 py-2 text-xs text-gray-700 transition-colors hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-50 sm:px-3 sm:text-sm"
          >
            <FiChevronLeft className="h-4 w-4" />
            <span className="ml-1 hidden sm:inline">Anterior</span>
          </button>

          {/* Páginas */}
          <div
            className="scrollbar-thin scrollbar-thumb-gray-300 flex max-w-full gap-1 overflow-x-auto px-1"
            aria-label="Lista de páginas"
          >
            {/* Primera */}
            {visiblePages[0] > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => onPageChange(1)}
                  className="min-w-[34px] rounded-lg bg-gray-100 px-2.5 py-1.5 text-xs text-gray-700 hover:bg-gray-200 sm:text-sm"
                >
                  1
                </button>
                {visiblePages[0] > 2 && (
                  <span className="px-1.5 py-1.5 text-xs text-gray-500 select-none sm:text-sm">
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
                className={`min-w-[34px] rounded-lg px-2.5 py-1.5 text-xs whitespace-nowrap transition-colors sm:text-sm ${
                  currentPage === pageNum
                    ? "bg-blue-500 text-white"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
                aria-current={currentPage === pageNum ? "page" : undefined}
              >
                {pageNum}
              </button>
            ))}

            {/* Última */}
            {visiblePages[visiblePages.length - 1] < totalPages && (
              <>
                {visiblePages[visiblePages.length - 1] < totalPages - 1 && (
                  <span className="px-1.5 py-1.5 text-xs text-gray-500 select-none sm:text-sm">
                    …
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => onPageChange(totalPages)}
                  className="min-w-[34px] rounded-lg bg-gray-100 px-2.5 py-1.5 text-xs text-gray-700 hover:bg-gray-200 sm:text-sm"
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
            className="flex items-center rounded-lg bg-gray-100 px-2.5 py-2 text-xs text-gray-700 transition-colors hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-50 sm:px-3 sm:text-sm"
          >
            <span className="mr-1 hidden sm:inline">Siguiente</span>
            <FiChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Pagination;
