// Vendors stroke + stroke→root data for our bundled characters from the
// wubi86-viewer project (https://github.com/sdcb/wubi86-viewer, AGPL-3.0).
// Output: public/strokes/<char>.json = { s: string[]; seg: (number[] | null)[] }
// seg is indexed by code letter: null = that letter has no strokes of its own
// (the 末笔字型识别码). Mapping rules, from how wubi forms codes:
//   - roots == code length            → group i is letter i
//   - roots == code length - 1        → 识别码 appended, groups map to first letters
//   - roots > 4 (code = 1,2,3 + last) → groups 0,1,2 and the last group map to letters
//   - t != 0 and no seg (键名字/成字字根) → the whole char is one root for every letter
import fs from "node:fs";
import path from "node:path";

const root = path.dirname(new URL(import.meta.url).pathname) + "/..";
const CHARS = JSON.parse(
  fs.readFileSync(path.join(root, "src/data/chars.ts"), "utf8").match(/= (\[.*\]);/s)[1],
);
const OUT = path.join(root, "public/strokes");
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

const shards = new Map();
for (const { text, code } of CHARS) {
  const shard = (text.codePointAt(0) >> 4).toString(16);
  (shards.get(shard) ?? shards.set(shard, []).get(shard)).push({ text, code });
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function get(shard) {
  for (let i = 0; i < 3; i++) {
    try {
      const res = await fetch(`https://wubi.sdcb.ai/data/c/${shard}.json`);
      if (res.ok) return await res.json();
      if (res.status === 404) return null;
    } catch {
      // retry
    }
    await sleep(500 * (i + 1));
  }
  return null;
}

function mapSeg(rec, code) {
  if (rec.t !== undefined && rec.t !== 0 && !rec.seg) {
    const all = rec.s.map((_, i) => i)
    return code.split("").map(() => all)
  }
  const r = rec.seg?.length ?? 0, c = code.length
  if (r === c) return rec.seg
  if (r === c - 1) return [...rec.seg, null]
  if (r > c && c === 4) {
    // roots 4..R-1 are uncoded in wubi; only 1,2,3 and the last root get letters
    return [rec.seg[0], rec.seg[1], rec.seg[2], rec.seg[r - 1]]
  }
  return null
}

let ok = 0;
const skipped = [];
for (const [shard, chars] of shards) {
  const data = await get(shard);
  if (!data) {
    skipped.push(...chars.map((c) => `${c.text}: shard ${shard} unavailable`));
    continue;
  }
  for (const { text, code } of chars) {
    const rec = data[text];
    if (!rec || !Array.isArray(rec.s) || rec.s.length === 0) {
      skipped.push(`${text}: no record`);
      continue;
    }
    if (rec.full && rec.full !== code) {
      skipped.push(`${text}: their code ${rec.full} != ours ${code}`);
      continue;
    }
    const seg = mapSeg(rec, code);
    if (!seg) {
      skipped.push(`${text}: seg ${rec.seg?.length} roots vs ${code.length} code letters`);
      continue;
    }
    fs.writeFileSync(path.join(OUT, `${text}.json`), JSON.stringify({ s: rec.s, seg }));
    ok++;
  }
}
console.log(`strokes: ${ok} chars vendored, ${skipped.length} skipped`);
if (skipped.length) console.log(skipped.slice(0, 15).join("\n"));
