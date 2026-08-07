import fs from "node:fs";
import path from "node:path";
const root = "D:/Users/Desktop/jd4a/node_modules/@larksuiteoapi/node-sdk";
const hits = [];
function walk(dir) {
  let entries; try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { return; }
  for (const e of entries) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { if (e.name !== "node_modules") walk(p); }
    else if (/\.(js|ts|mjs)$/.test(e.name)) {
      try { const s = fs.readFileSync(p, "utf8"); if (s.includes("downloadResource")) hits.push({p, snippets: [...s.matchAll(/downloadResource[^\n]{0,300}/g)].slice(0,5).map(m=>m[0])}); } catch {}
    }
  }
}
walk(root);
console.log("HITS="+hits.length);
for (const h of hits.slice(0,20)) { console.log(h.p); for (const s of h.snippets) console.log(s); }