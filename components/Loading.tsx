// 불러오는 동안 보여 주는 자리 표시 : 실제 화면과 같은 틀을 gray-200 박스로 먼저 보여 주고, 박스가 천천히 깜빡임 (12-17 제철 식재료 방식으로 통일)
// 글자("불러오는 중이에요…")·테두리 카드는 쓰지 않음. 화면 읽기 프로그램에는 role="status"로 알림
export function Skeleton({ className = "" }: { className?: string }) {
  return <div aria-hidden="true" className={"animate-pulse rounded-lg bg-gray-200 motion-reduce:animate-none " + className} />;
}

// 목록 화면 공통 : 왼쪽 사진 자리 + 글 두 줄을 rows번
export default function LoadingList({ rows = 3, className = "" }: { rows?: number; className?: string }) {
  return (
    <div role="status" aria-label="불러오는 중이에요" className={"space-y-4 " + className}>
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="flex items-center gap-3">
          <Skeleton className="h-16 w-16 shrink-0 rounded-mid" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-3 w-1/2" />
          </div>
        </div>
      ))}
    </div>
  );
}
