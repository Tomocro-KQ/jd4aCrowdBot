import fs from "node:fs";
import path from "node:path";
const root = "D:/Users/Desktop/jd4a";
const deps = new Set();
const relative = new Set();
const builtins = new Set();
function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) {
      if (["node_modules", ".git", ".lark-home"].includes(e.name)) continue;
      walk(p);
    } else if (/\.(mjs|js|cjs)$/.test(e.name)) {
      const s = fs.readFileSync(p, "utf8");
      for (const m of s.matchAll(/from\s+["']([^"']+)["']/g)) {
        const spec = m[1];
        if (spec.startsWith(".")) relative.add(spec);
        else if (spec.startsWith("node:")) builtins.add(spec);
        else deps.add(spec);
      }
    }
  }
}
walk(root + "/src");
console.log("EXTERNAL_DEPS=" + JSON.stringify([...deps], null, 2));
console.log("BUILTIN=" + JSON.stringify([...builtins], null, 2));