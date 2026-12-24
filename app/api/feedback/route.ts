// 사용 후기 보내기 (2026-12-25). 로그인했거나 비회원으로 시작한 사람만, 한 사람이 1분에 한 번
import { createClient } from "@/utils/supabase/server";
import { currentUser } from "@/utils/supabase/user";
import { cleanFeedback, mailFeedback } from "@/utils/feedback";

// 마지막으로 보낸 때. 서버가 새로 뜨면 비워지는 가벼운 막기 (여러 번 누르기·장난 줄이기)
const lastSent = new Map<string, number>();

export async function POST(request: Request) {
  const user = await currentUser(await createClient());
  if (!user) return Response.json({ error: "login" }, { status: 401 });

  const body = (await request.json().catch(() => null)) as { text?: unknown } | null;
  const text = cleanFeedback(body?.text);
  if (!text) return Response.json({ error: "text" }, { status: 400 });

  const now = Date.now();
  for (const [id, at] of lastSent) if (now - at > 60_000) lastSent.delete(id);
  if (lastSent.has(user.id)) return Response.json({ error: "wait" }, { status: 429 });
  lastSent.set(user.id, now);

  if (!(await mailFeedback(text, process.env.RESEND_API_KEY))) {
    lastSent.delete(user.id); // 못 보냈으면 바로 다시 해 볼 수 있게
    return Response.json({ error: "mail" }, { status: 502 });
  }
  return Response.json({ ok: true });
}
