export function Skeleton({ className = '' }) { return <div className={`animate-pulse rounded-lg bg-slate-100 ${className}`} />; }

export default function Loader({ rows = 6 }) {
  return (
    <div className="space-y-3 p-4" aria-busy="true" aria-label="Loading">
      {Array.from({ length: rows }, (_, i) => <Skeleton key={i} className="h-11 w-full" />)}
    </div>
  );
}
