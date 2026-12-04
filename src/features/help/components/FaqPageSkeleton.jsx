import React from "react";

export default function FaqPageSkeleton() {
  return (
    <main
      className="min-h-screen bg-card px-4 pt-24 pb-12 sm:px-6 sm:pt-28 sm:pb-16 lg:px-8 lg:pt-28 lg:pb-20"
      aria-busy="true"
    >
      <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-4">
        {/* Sidebar skeleton */}
        <aside className="hidden lg:col-span-1 lg:block">
          <div className="sticky top-28 space-y-4">
            <div className="skeleton-shimmer h-4 w-32 rounded-control bg-divider" />
            <ul className="space-y-2">
              {Array.from({ length: 6 }).map((_, i) => (
                <li key={i}>
                  <div className="skeleton-shimmer h-8 rounded-control bg-divider" />
                </li>
              ))}
            </ul>
          </div>
        </aside>

        {/* Content skeleton */}
        <div className="space-y-12 lg:col-span-3">
          <header className="max-w-3xl space-y-4 lg:mt-8">
            <div className="skeleton-shimmer h-4 w-28 rounded-control bg-accent/10" />
            <div className="skeleton-shimmer h-10 w-3/4 rounded-control bg-divider" />
            <div className="skeleton-shimmer h-4 w-full max-w-xl rounded-control bg-divider" />
            <div className="skeleton-shimmer h-4 w-4/5 rounded-control bg-divider" />
          </header>

          {Array.from({ length: 3 }).map((_, sectionIdx) => (
            <section key={sectionIdx} className="space-y-4">
              <div className="skeleton-shimmer h-8 w-2/3 rounded-control bg-divider" />
              <div className="skeleton-shimmer h-4 w-3/4 rounded-control bg-divider" />
              <div className="mt-4 space-y-3">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div
                    key={i}
                    className="rounded-card border border-border-subtle bg-card p-4"
                  >
                    <div className="skeleton-shimmer h-5 w-11/12 rounded-control bg-divider" />
                    <div className="mt-3 space-y-2">
                      <div className="skeleton-shimmer h-4 w-full rounded-control bg-divider" />
                      <div className="skeleton-shimmer h-4 w-5/6 rounded-control bg-divider" />
                      <div className="skeleton-shimmer h-4 w-2/3 rounded-control bg-divider" />
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
    </main>
  );
}
