"use client";
// 소문자로 넣어도 대문자로 바꿔서 받음 (A9). 맞는지는 다음 화면에서 확인
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Btn } from "@/components/ui";

export default function CodeInput() {
  const router = useRouter();
  const [code, setCode] = useState("");
  return (
    <form
      className="flex flex-1 flex-col gap-4 p-6"
      onSubmit={(e) => {
        e.preventDefault();
        if (code.length === 6) router.push(`/join/${code}`);
      }}
    >
      <p className="text-sm text-neutral-600">상대에게 받은 6자리 코드를 넣어 주세요</p>
      <input
        value={code}
        onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6))}
        placeholder="K7P2QX"
        autoCapitalize="characters"
        autoComplete="off"
        className="rounded-xl border border-neutral-300 p-3 text-center text-2xl tracking-[0.4em]"
      />
      <Btn type="submit" disabled={code.length !== 6}>
        확인
      </Btn>
      <p className="text-[11px] text-neutral-400">우리 집이 이미 2명이면 코드가 안 먹혀요 · 코드는 만든 날부터 7일 동안 쓸 수 있어요</p>
    </form>
  );
}
