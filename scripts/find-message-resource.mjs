import fs from "node:fs";
const s = fs.readFileSync("D:/Users/Desktop/jd4a/node_modules/@larksuiteoapi/node-sdk/types/index.d.ts", "utf8");
for (const key of ["resource.get", "resources", "messageResource", "MessageResource"]) {
  const idx = s.indexOf(key);
  console.log("KEY=" + key + " idx=" + idx);
  if (idx >= 0) console.log(s.slice(Math.max(0, idx - 300), idx + 800));
}