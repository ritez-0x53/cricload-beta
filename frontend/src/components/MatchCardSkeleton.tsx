export function MatchCardSkeleton() {
  return (
    <div className="glass animate-pulse rounded-2xl p-5">
      <div className="mb-3 flex justify-between">
        <div className="h-3 w-32 rounded bg-white/10" />
        <div className="h-5 w-14 rounded-full bg-white/10" />
      </div>
      <div className="space-y-3">
        {[0, 1].map((i) => (
          <div key={i} className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-full bg-white/10" />
              <div className="space-y-1">
                <div className="h-3 w-16 rounded bg-white/10" />
                <div className="h-2 w-24 rounded bg-white/10" />
              </div>
            </div>
            <div className="h-5 w-14 rounded bg-white/10" />
          </div>
        ))}
      </div>
      <div className="mt-4 h-2 rounded-full bg-white/10" />
    </div>
  );
}