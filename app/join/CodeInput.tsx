"use client";
// 소문자로 넣어도 대문자로 바꿔서 받음 (A9). 맞는지는 다음 화면에서 확인
// 상대 초대 화면처럼 흰 카드 하나로 감쌈 : 제목 → 설명 → 입력칸 → 확인 → 안내 (12-16)
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Btn, Card } from "@/components/ui";

export default function CodeInput() {
  const router = useRouter();
  const [code, setCode] = useState("");
  return (
    <form
      className="min-h-0 flex-1 overflow-y-auto p-6"
      onSubmit={(e) => {
        e.preventDefault();
        if (code.length === 6) router.push(`/join/${code}`);
      }}
    >
      <Card>
        <p className="text-lg font-semibold">받은 초대 코드를 넣어 주세요</p>
        <p className="mt-1 text-sm text-gray-600">
          상대에게 받은 6자리 코드를 넣으면 같은 우리 집으로 이어져요
        </p>
        <input
          value={code}
          onChange={(e) =>
            setCode(
              e.target.value
                .toUpperCase()
                .replace(/[^A-Z0-9]/g, "")
                .slice(0, 6),
            )
          }
          placeholder="K7P2QX"
          autoCapitalize="characters"
          autoComplete="off"
          className="mt-4 w-full rounded-cta border border-gray-300 p-3 text-center text-2xl tracking-[0.4em]"
        />
        <div className="mt-3">
          <Btn type="submit" disabled={code.length !== 6}>
            확인
          </Btn>
        </div>
        <p className="mt-3 text-xs text-gray-500">
          우리 집이 이미 2명이면 코드가 안 먹혀요 · 코드는 만든 날부터 7일 동안
          쓸 수 있어요
        </p>
      </Card>
    </form>
  );
}
