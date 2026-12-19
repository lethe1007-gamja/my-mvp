// 식약처 「조리식품의 레시피 DB」(COOKRCP01)에서 메뉴 이름으로 레시피 후보 찾기 (2026-12-19)
// 쓰는 법 : node scripts/cookrcp-search.mjs <저장할 JSON 경로> 김치찌개 된장찌개 ...
// 키는 .env.local의 FOODSAFETY_API_KEY에서 읽음 (화면·파일에 키를 남기지 않음). 키는 작성자가 직접 받아 넣음
// API 문서 : https://www.foodsafetykorea.go.kr/api/openApiInfo.do?svc_no=COOKRCP01 (한 번에 최대 1,000건, 06~19시 키당 300회)
import { readFileSync, writeFileSync } from "node:fs";

function readKey() {
  const env = readFileSync(new URL("../.env.local", import.meta.url), "utf8");
  const m = env.match(/^FOODSAFETY_API_KEY=(.+)$/m);
  if (!m) throw new Error(".env.local에 FOODSAFETY_API_KEY가 없어요");
  return m[1].trim();
}

const [out, ...names] = process.argv.slice(2);
if (!out || names.length === 0) {
  console.error("쓰는 법 : node scripts/cookrcp-search.mjs <저장할 JSON 경로> 메뉴이름...");
  process.exit(1);
}

const key = readKey();
const hide = (s) => String(s).split(key).join("***"); // 오류 글에 키가 섞여도 가림

// 한 레시피에서 쓸 칸만 추림 (단계는 MANUAL01~20 글, 단계 사진은 안 씀)
function pick(row) {
  const steps = [];
  for (let i = 1; i <= 20; i++) {
    const s = (row[`MANUAL${String(i).padStart(2, "0")}`] ?? "").trim();
    if (s) steps.push(s);
  }
  return {
    seq: row.RCP_SEQ,
    name: row.RCP_NM,
    way: row.RCP_WAY2, // 조리방법 (끓이기·볶기 등)
    pat: row.RCP_PAT2, // 요리종류 (국&찌개·일품 등)
    parts: row.RCP_PARTS_DTLS, // 재료 (글)
    steps,
    image: row.ATT_FILE_NO_MK, // 완성 사진 (참고만, 앱에는 메뉴 썸네일을 씀)
    kcal: row.INFO_ENG,
  };
}

const result = {};
for (const name of names) {
  const url = `http://openapi.foodsafetykorea.go.kr/api/${key}/COOKRCP01/json/1/100/RCP_NM=${encodeURIComponent(name)}`;
  try {
    const res = await fetch(url);
    const json = await res.json();
    const body = json.COOKRCP01 ?? {};
    const code = body.RESULT?.CODE;
    if (code && code !== "INFO-000" && code !== "INFO-200") {
      result[name] = { error: `${code} ${body.RESULT?.MSG ?? ""}` };
    } else {
      result[name] = { total: Number(body.total_count ?? 0), rows: (body.row ?? []).map(pick) };
    }
  } catch (e) {
    result[name] = { error: hide(e.message) };
  }
  const r = result[name];
  console.log(`${name} : ${r.error ? "오류 " + hide(r.error) : `${r.total}건`}`);
}

writeFileSync(out, JSON.stringify(result, null, 2));
console.log(`저장 : ${out}`);
