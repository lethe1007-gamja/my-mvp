"use client";
// 프로필 "상대 초대" 첫 줄 : 누르면 초대 링크를 바로 복사 (12-17 작성자 요청 : 화면 이동 없이 바로 복사)
// 코드가 없거나 기간이 지났으면 화면을 열 때 새로 만들어 둠 (초대 화면 InviteCard와 같은 create_invite)
// 설명 줄에 6자리 코드와 쓸 수 있는 날짜를 보여 줘서, 링크가 안 되면 코드를 불러 줄 수 있음
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Copy } from "lucide-react";
import { createClient } from "@/utils/supabase/client";
import { Toast } from "@/components/ui";

// "12월 24일(목)까지" (한국 시간)
function until(iso: string) {
  const d = new Date(new Date(iso).getTime() + 9 * 60 * 60 * 1000);
  return `${d.getUTCMonth() + 1}월 ${d.getUTCDate()}일(${"일월화수목금토"[d.getUTCDay()]})까지`;
}

export default function InviteCopyRow({ code: code0, expiresAt: exp0 }: { code: string | null; expiresAt: string | null }) {
  const [now] = useState(() => Date.now());
  const valid0 = code0 && exp0 && new Date(exp0).getTime() > now;
  const [code, setCode] = useState(valid0 ? code0 : null);
  const [exp, setExp] = useState(valid0 ? exp0 : null);
  const [toast, setToast] = useState<string | null>(null);
  const started = useRef(false);
  const origin = useSyncExternalStore(() => () => {}, () => window.location.origin, () => "");

  function flash(text: string) {
    setToast(text);
    setTimeout(() => setToast((t) => (t === text ? null : t)), 2500);
  }

  async function make() {
    const { data, error } = await createClient().rpc("create_invite");
    const row = Array.isArray(data) ? data[0] : data;
    if (error || !row) return null;
    setCode(row.code);
    setExp(row.expires_at);
    return row.code as string;
  }

  useEffect(() => {
    if (!code && !started.current) {
      started.current = true;
      void make();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function copy() {
    const c = code ?? (await make());
    if (!c) return flash("초대 링크를 만들지 못했어요. 다시 눌러 주세요");
    try {
      await navigator.clipboard.writeText(`${origin}/join/${c}`);
      flash("초대 링크를 복사했어요 · 메신저에 붙여 넣어 주세요");
    } catch {
      flash(`복사가 안 돼요 · 코드 ${c}를 불러 주세요`);
    }
  }

  return (
    <>
      <button type="button" onClick={copy} className="press flex w-full items-center gap-3 px-5 py-3 text-left">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gray-100 text-gray-900" aria-hidden>
          <Copy size={18} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold">초대 링크 복사</p>
          <p className="truncate text-xs text-gray-600">{code && exp ? `코드 ${code} · ${until(exp)}` : "코드 만드는 중…"}</p>
        </div>
      </button>
      <Toast message={toast} />
    </>
  );
}
