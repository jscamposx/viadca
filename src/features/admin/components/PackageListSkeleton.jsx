/** Rejilla fantasma mientras carga la lista, con el mismo alto que las tarjetas. */
const PackageListSkeleton = ({ cantidad = 9 }) => (
  <>
    <div className="grid grid-cols-1 gap-4 [contain-intrinsic-size:600px_900px] [content-visibility:auto] sm:gap-6 lg:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: cantidad }).map((_, i) => (
        <div
          key={i}
          className="animate-pulse rounded-card border border-border-subtle bg-card p-4 sm:p-5"
        >
          <div className="mb-4 h-48 rounded-card bg-divider sm:h-56 lg:h-64" />
          <div className="mb-3 h-5 w-3/4 rounded-control bg-divider" />
          <div className="mb-3 grid grid-cols-3 gap-2 sm:mb-4">
            <div className="h-14 rounded-control bg-divider" />
            <div className="h-14 rounded-control bg-divider" />
            <div className="h-14 rounded-control bg-divider" />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="h-10 rounded-control bg-divider" />
            <div className="h-10 rounded-control bg-divider" />
          </div>
        </div>
      ))}
    </div>
    {/* Paginación skeleton */}
    <div className="mt-6 flex items-center justify-between sm:mt-8">
      <div className="h-4 w-24 rounded-control bg-divider" />
      <div className="h-10 w-64 rounded-control bg-divider" />
      <div className="h-4 w-24 rounded-control bg-divider" />
    </div>
  </>
);

export default PackageListSkeleton;
