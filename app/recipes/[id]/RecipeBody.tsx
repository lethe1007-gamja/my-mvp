// 레시피 화면의 재료·만드는 법 (12-24 작성자 : 사용자가 보고 따라 할 수 있게 새 틀로)
// - 재료 : 기본 재료와 양념장·소스·육수를 나눠 보여 줌. 묶는 기준은 재료 메모(note)에 적힌 "양념장"·"무침 양념"·"소스"·"육수" (예 : "양념장", "다진 것, 양념장")
// - 만드는 법 : 단계마다 제목 · 불 세기 · 시간 · 설명 · 다음으로 넘어갈 신호. 예전 레시피처럼 글 한 줄이면 번호와 글만 보임
// - "※"로 시작하는 단계는 순서가 아니라 도움말이라 "알아 두면 좋아요"로 따로 모음
import { Check, Flame, Timer } from "lucide-react";
import { fmtAmount } from "@/utils/amount";

export type Ing = {
  amount: number | null;
  unit: string | null;
  note: string | null;
  sort: number;
  ingredients: { name: string; ingredient_allergens: { allergen: string }[] } | null;
};

// 만드는 법 한 단계 (recipes.steps, jsonb). 예전 레시피는 글 한 줄(string), 새 틀은 아래 모양
export type Step = { title: string; text?: string; fire?: string; time?: string; cue?: string };

const GROUPS = ["양념장", "무침 양념", "소스", "육수"];

// 메모에서 묶음 이름을 떼어 냄 : "다진 것, 양념장" → { group: "양념장", note: "다진 것" }
// "1큰술 양념장"처럼 양이 섞인 메모는 그 재료를 두 군데 나눠 쓴다는 뜻이라 묶지 않고 그대로 보여 줌
function splitNote(note: string | null) {
  const parts = (note ?? "").split(",").map((p) => p.trim()).filter(Boolean);
  const group = parts.find((p) => GROUPS.includes(p)) ?? null;
  return { group, note: parts.filter((p) => p !== group).join(", ") };
}

// tight : 양념장 칸 안 (한꺼번에 섞는 재료라 구분선 없이 좁게)
function IngList({ rows, tight }: { rows: { ing: Ing; note: string }[]; tight?: boolean }) {
  return (
    <ul className={"text-[15px] " + (tight ? "" : "divide-y divide-gray-200")}>
      {rows.map(({ ing, note }, n) => {
        const amount = ing.amount !== null ? fmtAmount(Number(ing.amount), ing.unit) : (ing.unit ?? "");
        return (
          <li key={n} className={"flex justify-between gap-4 " + (tight ? "py-1.5" : "py-3")}>
            <span>{ing.ingredients?.name}</span>
            {/* 양이 없으면 메모만 ("약간") */}
            <span className="text-right text-gray-600">{amount && note ? `${amount} (${note})` : amount || note}</span>
          </li>
        );
      })}
    </ul>
  );
}

export function Ingredients({ ings, serving }: { ings: Ing[]; serving: string | null }) {
  const rows = ings.map((ing) => ({ ing, ...splitNote(ing.note) }));
  const main = rows.filter((r) => !r.group);
  const groups = GROUPS.map((name) => ({ name, rows: rows.filter((r) => r.group === name) })).filter((g) => g.rows.length > 0);
  return (
    <section className="mt-3 rounded-card bg-white p-5">
      <h2 className="flex items-baseline justify-between">
        <span className="text-[17px] font-bold">재료</span>
        {serving ? <span className="text-xs text-gray-500">{serving}</span> : null}
      </h2>
      {main.length > 0 && (
        <div className="mt-2">
          <IngList rows={main} />
        </div>
      )}
      {groups.map((g) => (
        <div key={g.name} className="mt-3 rounded-mid bg-gray-50 px-4 pb-2.5 pt-4">
          <h3 className="mb-1.5 text-[15px] font-semibold">{g.name}</h3>
          <IngList rows={g.rows} tight />
        </div>
      ))}
      {ings.some((i) => i.unit === "큰술") && (
        <p className="mt-3 break-keep text-xs text-gray-500">1큰술은 계량스푼 15ml예요. 밥숟가락은 조금 작으니 가득 떠 주세요</p>
      )}
    </section>
  );
}

export function Steps({ steps }: { steps: (string | Step)[] }) {
  const isTip = (s: string | Step): s is string => typeof s === "string" && s.trim().startsWith("※");
  const tips = steps.filter(isTip).map((s) => s.trim().replace(/^※\s*/, ""));
  const list = steps.filter((s) => !isTip(s));
  return (
    <>
      {list.length > 0 && (
        <section className="mt-3 rounded-card bg-white p-5">
          <h2 className="text-[17px] font-bold">만드는 법</h2>
          <ol className="mt-4 space-y-6">
            {list.map((s, n) => (
              <li key={n} className="flex gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gray-50 text-xs font-semibold">{n + 1}</span>
                {typeof s === "string" ? <span className="text-[15px] leading-[1.6]">{s}</span> : <StepBody s={s} />}
              </li>
            ))}
          </ol>
        </section>
      )}
      {tips.length > 0 && (
        <section className="mt-3 rounded-card bg-white p-5">
          <h2 className="text-[17px] font-bold">알아 두면 좋아요</h2>
          <ul className="mt-3 space-y-2">
            {tips.map((t, n) => (
              <li key={n} className="flex gap-2 text-[15px] leading-[1.6]">
                <span aria-hidden className="mt-[10px] h-1 w-1 shrink-0 rounded-full bg-gray-500" />
                <span className="break-keep">{t}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

function StepBody({ s }: { s: Step }) {
  return (
    <div className="min-w-0 flex-1">
      <h3 className="text-[16px] font-semibold leading-6">{s.title}</h3>
      {(s.fire || s.time) && (
        <p className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-[14px] font-semibold text-gray-600">
          {s.fire && (
            <span className="inline-flex items-center gap-1">
              <Flame size={16} strokeWidth={1.75} aria-hidden />
              {s.fire}
            </span>
          )}
          {s.time && (
            <span className="inline-flex items-center gap-1">
              <Timer size={16} strokeWidth={1.75} aria-hidden />
              {s.time}
            </span>
          )}
        </p>
      )}
      {s.text && <p className="mt-2 break-keep text-[15px] leading-[1.6]">{s.text}</p>}
      {/* 다음으로 넘어갈 신호 : 시간보다 눈으로 보고 판단하게 */}
      {s.cue && (
        <p className="mt-2 flex gap-2 rounded-mid bg-gray-50 px-3 py-2.5 text-[14px] font-semibold leading-[1.5]">
          <Check size={16} strokeWidth={2.25} aria-hidden className="mt-[3px] shrink-0" />
          <span className="break-keep">{s.cue}</span>
        </p>
      )}
    </div>
  );
}
