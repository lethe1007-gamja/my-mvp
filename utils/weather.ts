// S11 : 오늘 저녁 날씨 (decisions D7, C1). 서울 그날 저녁 6시 예보를 기상청 단기예보에서 받아 하루 동안 기억해 두고 모두 같이 씀
// 저장 : DB 표 대신 서버 캐시 (표에 쓰는 문을 열면 누구나 가짜 날씨를 넣을 수 있어서, 2026-12-10)
// 못 받으면 null → 날씨 점수 0, 날씨 멘트 없음. 키는 서버 전용 환경 변수 KMA_SERVICE_KEY (공공데이터포털 기상청_단기예보 조회서비스)
import { cacheLife } from "next/cache";

export type Weather = "rain" | "snow" | "hot" | "cold";

// 서울 시청 격자 (기상청 단기예보 격자 좌표)
const NX = 60;
const NY = 127;

type Item = { category: string; fcstDate: string; fcstTime: string; fcstValue: string };

// day = "하루"(새벽 4시 기준, B1)의 날짜 "2026-12-10". 그날 02시 발표 예보에서 18시 값을 읽음 (02시 발표는 02:10쯤 나와서 새벽 4시엔 늘 있음)
// 못 받았을 때도 null을 잠깐(minutes : 약 1분 뒤 뒤에서 다시 받음) 기억해 둠 → 기상청이 느리거나 막혀도 홈을 열 때마다 기다리지 않음 (12-18 속도)
// 예전엔 실패하면 기억하지 않아서 요청마다 최대 4초씩 기다렸음
async function fetchEvening(day: string): Promise<{ temp: number; pty: number } | null> {
  "use cache";
  try {
    const v = await fetchEveningRaw(day);
    cacheLife("days");
    return v;
  } catch {
    cacheLife("minutes");
    return null;
  }
}

async function fetchEveningRaw(day: string): Promise<{ temp: number; pty: number }> {
  const key = process.env.KMA_SERVICE_KEY;
  if (!key) throw new Error("KMA_SERVICE_KEY 없음");
  const ymd = day.replaceAll("-", "");
  const url =
    "https://apis.data.go.kr/1360000/VilageFcstInfoService_2.0/getVilageFcst" +
    `?serviceKey=${encodeURIComponent(key)}&pageNo=1&numOfRows=1000&dataType=JSON&base_date=${ymd}&base_time=0200&nx=${NX}&ny=${NY}`;
  const res = await fetch(url, { signal: AbortSignal.timeout(3000) });
  if (!res.ok) throw new Error(`기상청 응답 ${res.status}`);
  const json = await res.json(); // 키가 틀리면 XML이 와서 여기서 실패
  const items: Item[] = json?.response?.body?.items?.item ?? [];
  const at = (cat: string) => items.find((i) => i.category === cat && i.fcstDate === ymd && i.fcstTime === "1800")?.fcstValue;
  const temp = Number(at("TMP"));
  const pty = Number(at("PTY"));
  if (!Number.isFinite(temp) || !Number.isFinite(pty)) throw new Error("18시 예보 없음");
  return { temp, pty };
}

// 강수 형태(PTY) : 0 없음, 1 비, 2 비/눈, 3 눈, 4 소나기. 비·눈이 먼저, 없으면 기온 (27도 이상 / 5도 이하, C1)
export async function eveningWeather(day: string): Promise<Weather | null> {
  try {
    const w = await fetchEvening(day);
    if (!w) return null;
    const { temp, pty } = w;
    if (pty === 3) return "snow";
    if (pty === 1 || pty === 2 || pty === 4) return "rain";
    if (temp >= 27) return "hot";
    if (temp <= 5) return "cold";
    return null;
  } catch {
    return null;
  }
}
