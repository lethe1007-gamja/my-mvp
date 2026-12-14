// 불러오는 동안 보여 주는 자리 표시 (회색 막대가 깜빡임). 데이터가 오기 전에도 화면 틀이 먼저 보이게 함
export function Skeleton({ className = "" }: { className?: string }) {
  return <div className={"animate-pulse rounded-lg bg-neutral-200 " + className} />;
}

export default function LoadingList({ rows = 3, className = "" }: { rows?: number; className?: string }) {
  return (
    <div role="status" aria-live="polite" className={"space-y-3 " + className}>
      <p className="text-xs text-neutral-500">불러오는 중이에요…</p>
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="flex items-center gap-3 rounded-xl border border-neutral-200 bg-white p-3">
          <Skeleton className="h-16 w-16 shrink-0" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-3 w-1/2" />
          </div>
        </div>
      ))}
    </div>
  );
}
