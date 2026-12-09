const PackageSkeleton = () => {
  return (
    <div className="min-h-screen bg-window">
      {/* Hero placeholder (match real heights) */}
      <div className="skeleton-shimmer relative h-[100dvh] min-h-[70svh] overflow-hidden sm:min-h-[80svh] md:min-h-[100svh]">
        {/* Image area shimmer */}
        <div className="absolute inset-0 bg-divider/70 motion-safe:animate-pulse" />
        {/* Subtle overlay, no heavy gradient */}
        <div className="absolute inset-0 bg-black/10" aria-hidden="true" />

        {/* Centered title/subtitle/CTA placeholders */}
        <div className="relative z-10 flex h-full items-center justify-center px-4">
          <div className="mx-auto w-full max-w-4xl space-y-5 text-center sm:space-y-6">
            <div className="skeleton-shimmer mx-auto h-8 w-3/4 rounded-card bg-card sm:h-10 md:h-12" />
            <div className="skeleton-shimmer mx-auto h-4 w-2/3 rounded-control bg-card sm:h-5" />
            <div className="pt-4 md:pt-6">
              <div className="skeleton-shimmer mx-auto h-12 w-44 rounded-card bg-card shadow sm:h-14 sm:w-56" />
            </div>
          </div>
        </div>
      </div>

      {/* Main content placeholder aligned to real grid */}
      <div className="container mx-auto px-4 py-10 sm:py-12 lg:py-14">
        <div className="grid grid-cols-1 gap-6 sm:gap-8 xl:grid-cols-4">
          {/* Left content (xl: 3 cols) */}
          <div className="space-y-6 sm:space-y-8 xl:col-span-3">
            {/* Info cards block */}
            <section className="skeleton-shimmer rounded-card border border-border-subtle bg-card p-5 shadow sm:p-6 lg:p-8">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
                {Array.from({ length: 6 }, (_, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-card bg-divider motion-safe:animate-pulse" />
                    <div className="flex-1 space-y-2">
                      <div className="skeleton-shimmer h-4 w-24 rounded-control bg-divider" />
                      <div className="skeleton-shimmer h-3 w-16 rounded-control bg-divider" />
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Itinerary / sections */}
            <section className="rounded-card border border-border-subtle bg-card p-5 shadow sm:p-6 lg:p-8">
              <div className="skeleton-shimmer mb-5 h-6 w-40 rounded-control bg-divider" />
              <div className="space-y-4">
                {Array.from({ length: 4 }, (_, i) => (
                  <div key={i} className="grid grid-cols-[auto,1fr] gap-3">
                    <div className="mt-1 h-5 w-5 rounded-full bg-divider motion-safe:animate-pulse" />
                    <div className="space-y-2">
                      <div className="skeleton-shimmer h-4 w-1/2 rounded-control bg-divider" />
                      <div className="skeleton-shimmer h-3 w-3/4 rounded-control bg-divider" />
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Text blocks (incluye / no incluye) */}
            <section className="rounded-card border border-border-subtle bg-card p-5 shadow sm:p-6 lg:p-8">
              <div className="skeleton-shimmer mb-4 h-6 w-36 rounded-control bg-divider" />
              <div className="space-y-2">
                {Array.from({ length: 5 }, (_, i) => (
                  <div
                    key={i}
                    className="skeleton-shimmer h-3 w-full rounded-control bg-divider"
                  />
                ))}
                <div className="skeleton-shimmer h-3 w-2/3 rounded-control bg-divider" />
              </div>
            </section>
          </div>

          {/* Right aside (price/contact card) */}
          <aside className="xl:col-span-1">
            <div className="sticky top-24 space-y-6">
              <div className="rounded-card border border-border-subtle bg-card p-6">
                <div className="skeleton-shimmer mb-3 h-8 w-40 rounded-control bg-divider" />
                <div className="skeleton-shimmer mb-1.5 h-6 w-28 rounded-control bg-divider" />
                <div className="skeleton-shimmer h-4 w-20 rounded-control bg-divider" />
                <div className="mt-6 h-12 w-full rounded-card bg-accent/10 motion-safe:animate-pulse" />
                <div className="mt-4 grid grid-cols-2 gap-3">
                  <div className="skeleton-shimmer h-10 rounded-control bg-divider" />
                  <div className="skeleton-shimmer h-10 rounded-control bg-divider" />
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};

export default PackageSkeleton;
