/**
 * Écrans de chargement (skeleton screens) animés utilisés pendant
 * la lecture initiale Firestore et le chargement paresseux des routes.
 */
export function HabitsSkeleton() {
  return (
    <div className="space-y-3" role="status" aria-busy="true" aria-label="Loading">
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className="surface-card p-5 space-y-4"
        >
          <div className="flex items-center gap-3">
            <div className="skeleton w-9 h-9 rounded-full shrink-0" />
            <div className="flex-1 space-y-2 min-w-0">
              <div className="skeleton h-4 w-2/5" />
              <div className="skeleton h-3 w-1/3" />
            </div>
            <div className="skeleton h-7 w-20 shrink-0" />
          </div>
          <div className="grid grid-cols-7 gap-1.5">
            {[0, 1, 2, 3, 4, 5, 6].map((d) => (
              <div key={d} className="skeleton h-10" />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export function PageSkeleton() {
  return (
    <div className="space-y-4" role="status" aria-busy="true" aria-label="Loading">
      <div className="space-y-2 mb-2">
        <div className="skeleton h-7 w-40" />
        <div className="skeleton h-4 w-64 max-w-full" />
      </div>
      <div className="grid grid-cols-2 min-[640px]:grid-cols-3 gap-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="surface-card p-4 space-y-2">
            <div className="skeleton h-3 w-20" />
            <div className="skeleton h-6 w-16" />
          </div>
        ))}
      </div>
      <div className="surface-card p-5 space-y-3">
        <div className="skeleton h-4 w-32" />
        <div className="skeleton h-32 w-full" />
      </div>
    </div>
  );
}
