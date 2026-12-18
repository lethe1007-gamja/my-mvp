// 작은 썸네일 만들기 (12-18 속도) : public/thumbs/*.webp(600px) → public/thumbs/sm/(320px, WebP 80)
// 사용법 : node scripts/thumbs-small.mjs public/thumbs public/thumbs/sm   (그림을 다시 내보낸 뒤 같이 실행)
// sharp는 실행용 복사본(~/Desktop/my-mvp-run.nosync)의 부품을 빌려 씀
import os from "node:os";
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
const require = createRequire(path.join(process.env.MVP_RUN_DIR || path.join(os.homedir(), "Desktop/my-mvp-run.nosync"), "package.json"));
const sharp = require("sharp");
const [src, dst] = process.argv.slice(2);
fs.mkdirSync(dst, { recursive: true });
let n = 0, before = 0, after = 0;
for (const f of fs.readdirSync(src)) {
  if (!f.endsWith(".webp")) continue;
  const inp = path.join(src, f), out = path.join(dst, f);
  await sharp(inp).resize(320, 320, { fit: "inside" }).webp({ quality: 80 }).toFile(out);
  n++; before += fs.statSync(inp).size; after += fs.statSync(out).size;
}
console.log(JSON.stringify({ n, avgBefore: Math.round(before / n), avgAfter: Math.round(after / n), total: after }));
