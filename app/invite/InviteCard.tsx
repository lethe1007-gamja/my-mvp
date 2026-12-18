"use client";
// S6 : 초대 코드 카드. 코드가 없으면 처음 열 때 만들고, 기간이 지나면 줄 긋고 [새 코드 만들기]
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createClient } from "@/utils/supabase/client";
import { Btn, Card, LinkBtn, Toast } from "@/components/ui";

// "12월 17일(목)까지" (한국 시간)
function untilText(iso: string) {
  const d = new Date(new Date(iso).getTime() + 9 * 60 * 60 * 1000);
  return `${d.getUTCMonth() + 1}월 ${d.getUTCDate()}일(${"일월화수목금토"[d.getUTCDay()]})까지 쓸 수 있어요`;
}

export default function InviteCard({ full, code: code0, expiresAt: exp0 }: { full: boolean; code: string | null; expiresAt: string | null }) {
  const [code, setCode] = useState(code0);
  const [exp, setExp] = useState(exp0);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [now] = useState(() => Date.now());
  const started = useRef(false);
  const expired = exp !== null && new Date(exp).getTime() <= now;
  // 사이트 주소 : 서버에서는 빈 값, 브라우저에서만 채움 (서버·브라우저 화면이 달라지는 오류 막기)
  const origin = useSyncExternalStore(() => () => {}, () => window.location.origin, () => "");
  const link = code && origin ? `${origin}/join/${code}` : "";

  function flash(text: string) {
    setToast(text);
    setTimeout(() => setToast((t) => (t === text ? null : t)), 2500);
  }

  async function make(first = false) {
    setBusy(true);
    const { data, error } = await createClient().rpc("create_invite");
    setBusy(false);
    const row = Array.isArray(data) ? data[0] : data;
    if (error || !row) return flash(error?.message.includes("다 찼") ? "우리 집이 다 찼어요" : "코드를 만들지 못했어요. 다시 시도해 주세요");
    setCode(row.code);
    setExp(row.expires_at);
    if (!first) flash("새 코드를 만들었어요 · 이전 코드는 이제 쓸 수 없어요");
  }

  // 처음 열었는데 코드가 없으면 바로 만듦
  useEffect(() => {
    if (!full && !code0 && !started.current) {
      started.current = true;
      void make(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function copy() {
    await navigator.clipboard.writeText(link);
    flash("링크를 복사했어요");
  }
  async function share() {
    const text = `밥해먹자에서 우리 집에 같이 들어와요 · 초대 코드 ${code}`;
    try {
      if (navigator.share) await navigator.share({ text, url: link });
      else {
        await navigator.clipboard.writeText(link);
        flash("링크를 복사했어요 · 카카오톡에 붙여 넣어 주세요");
      }
    } catch {
      // 공유 창을 닫음
    }
  }

  if (full)
    return (
      <>
        <Card>
          <p className="text-sm font-semibold">우리 집이 다 찼어요</p>
          <p className="mt-1 text-xs text-gray-600">두 사람이 모두 들어와서 초대 코드는 숨겼어요</p>
        </Card>
        <LinkBtn href="/home" ghost>
          홈으로
        </LinkBtn>
      </>
    );

  const off = expired ? "text-gray-500 line-through" : "";
  return (
    <>
      {/* 짝꿍 설명 : "짝꿍"이 처음 나오는 두 곳(입맛 갈림길·여기)에만 (12-18 작성자 결정, A안) */}
      <div>
        <h2 className="text-[20px] font-bold leading-[1.35] tracking-[-0.02em]">짝꿍을 초대해요</h2>
        <p className="mt-1 text-xs text-gray-600">짝꿍은 저녁을 같이 먹는 한 사람이에요</p>
      </div>
      <p className="text-sm text-gray-600">링크를 메신저로 보내 주세요. 링크가 안 되면 코드를 불러 줘도 돼요</p>
      <Card>
        <p className="text-xs text-gray-500">초대 링크</p>
        <p className={"truncate text-sm " + off}>{link || "만드는 중…"}</p>
      </Card>
      <Card>
        <p className="text-xs text-gray-500">초대 코드</p>
        <p className={"text-2xl font-semibold tracking-[0.3em] " + off}>{code ?? "······"}</p>
        {exp && <p className={"mt-1 text-xs " + (expired ? "text-error" : "text-gray-600")}>{expired ? "기간이 지났어요 · 새 코드를 만들어 주세요" : untilText(exp)}</p>}
      </Card>
      <p className="text-xs text-gray-500">만든 날부터 7일 동안 쓸 수 있어요 · 새로 만들면 이전 코드와 링크는 안 돼요</p>
      {code && !expired && (
        <>
          {/* 코드를 만드는 동안 [새 코드 만들기]만 빛줄기 로딩, 다른 버튼은 모양 그대로 두고 누르는 것만 막음 (12-18) */}
          <Btn onClick={() => !busy && copy()}>
            링크 복사
          </Btn>
          <Btn ghost onClick={() => !busy && share()}>
            카카오톡으로 보내기
          </Btn>
        </>
      )}
      <Btn ghost={Boolean(code) && !expired} loading={busy} onClick={() => make()}>
        새 코드 만들기
      </Btn>
      <Toast message={toast} />
    </>
  );
}
