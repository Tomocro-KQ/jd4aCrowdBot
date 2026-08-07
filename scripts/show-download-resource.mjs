import fs from "node:fs";
const s = fs.readFileSync("D:/Users/Desktop/jd4a/node_modules/@larksuiteoapi/node-sdk/lib/index.js", "utf8");
const idx = s.indexOf("downloadResource(fileKey, type)");
console.log(s.slice(idx, idx + 1200));