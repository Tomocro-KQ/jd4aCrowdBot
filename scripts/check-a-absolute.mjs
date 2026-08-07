import fs from "node:fs";
import { parseBatchTemplateBuffer } from "../src/lib/jd/batch-template.mjs";
import { estimateBatch } from "../src/lib/jd/audience-api.mjs";
const { calculations } = await parseBatchTemplateBuffer(fs.readFileSync("catalog/templates/A-verify-v2.xlsx"));
const target = calculations.find((c) => c.name === "A_绝对日期");
console.log("TARGET=" + target.name);
const results = await estimateBatch({ cdpUrl: "http://127.0.0.1:9222", calculations: [target], maxRetries: 1 });
for (const r of results) console.log(JSON.stringify({name:r.name, ok:r.ok, count:r.count, error:r.error||"", raw:r.raw||""}, null, 2));