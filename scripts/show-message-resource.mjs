import fs from "node:fs";
const s = fs.readFileSync("D:/Users/Desktop/jd4a/node_modules/@larksuiteoapi/node-sdk/types/index.d.ts", "utf8");
const idx = s.indexOf("messageResource: {");
console.log(s.slice(idx, idx + 2500));