"use client";
// 남자 5 · 여자 5 중 하나, 부르는 이름은 칩(남편·아내·남자친구·여자친구) 또는 직접 쓰기 (10자까지)
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import { AVATARS, NICKNAMES, NICK_MAX } from "@/utils/profile";
import { Avatar, Btn, Chip } from "@/components/ui";

export default function ProfileForm({ avatar: a0, name: n0 }: { avatar: string | null; name: string }) {
  const router = useRouter();
  const [avatar, setAvatar] = useState(a0);
  const [name, setName] = useState(n0);
  const [busy, setBusy] = useState(false);
  // 다음 화면이 다 뜰 때까지 버튼 로딩 유지 (저장은 금방 끝나고 화면 넘어가는 데 시간이 걸림, 12-17)
  const [moving, startMove] = useTransition();
  const [error, setError] = useState("");

  async function save() {
    setBusy(true);
    setError("");
    const { error: e } = await createClient().rpc("save_profile", { p_avatar: avatar, p_name: name.trim() });
    setBusy(false);
    if (e) {
      setError("저장하지 못했어요. 다시 시도해 주세요");
      return;
    }
    startMove(() => {
      router.push("/profile");
      router.refresh();
    });
  }

  return (
    <>
      <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-4">
        {["남자", "여자"].map((g) => (
          <div key={g}>
            <p className="mb-2 text-xs text-gray-600">{g}</p>
            <div className="grid grid-cols-5 gap-2">
              {AVATARS.filter((x) => x.group === g).map((x) => (
                <button key={x.id} type="button" onClick={() => setAvatar(x.id)} aria-label={`${g} ${x.label}`} className="aspect-square">
                  <Avatar label={x.label} size="h-full w-full" ring={avatar === x.id} />
                </button>
              ))}
            </div>
          </div>
        ))}
        <p className="text-xs text-gray-500">일러스트는 준비 중이에요 · 지금은 모습 이름으로 보여요</p>
        <div>
          <p className="mb-2 text-xs text-gray-600">부르는 이름 (상대 화면에 이렇게 보여요)</p>
          <div className="flex flex-wrap gap-2">
            {NICKNAMES.map((n) => (
              <Chip key={n} label={n} on={name === n} onClick={() => setName(n)} />
            ))}
          </div>
          <input
            value={NICKNAMES.includes(name) ? "" : name}
            onChange={(e) => setName(e.target.value.slice(0, NICK_MAX))}
            placeholder="애칭 직접 쓰기 (10자까지)"
            className="mt-2 w-full rounded-lg border border-gray-300 p-2 text-sm"
          />
        </div>
        {error && <p className="rounded-lg bg-error-soft p-2 text-xs text-error">{error}</p>}
      </div>
      <div className="p-4">
        <Btn onClick={save} loading={busy || moving}>
          저장
        </Btn>
      </div>
    </>
  );
}
