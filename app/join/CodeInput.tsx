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
          짝꿍에게 받은 6자리 코드를 넣으면 같은 우리 집으로 이어져요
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
          // 12-20 작성자 : 예시 코드(K7P2QX)는 진짜 코드처럼 보여서 "여기에 입력" 안내 문구로. 안내 문구는 글자 간격 없이 보통 크기
          placeholder="받은 코드 6자리 입력"
          autoCapitalize="characters"
          autoComplete="off"
          aria-label="초대 코드 6자리"
          /* 면만, 쓸 때 검정 테두리 (design.md 5장 16번, 12-19 검수). Card 안이라 gray-50 면 */
          className="mt-4 h-[60px] w-full rounded-cta bg-gray-50 px-4 text-center text-2xl tracking-[0.4em] text-gray-900 outline-none placeholder:text-[16px] placeholder:tracking-normal placeholder:text-gray-500 focus:ring-[1.5px] focus:ring-gray-900"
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
