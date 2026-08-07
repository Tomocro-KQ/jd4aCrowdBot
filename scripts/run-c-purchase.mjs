import fs from "node:fs";
import { parseBatchTemplateBuffer } from "../src/lib/jd/batch-template.mjs";
import { estimateBatch } from "../src/lib/jd/audience-api.mjs";
const { calculations } = await parseBatchTemplateBuffer(fs.readFileSync("catalog/templates/C-purchase-20241213-20241225.xlsx"));
const results = await estimateBatch({ cdpUrl: "http://127.0.0.1:9222", calculations, maxRetries: 0 });
const ok = results.filter((r) => r.ok).length;
console.log("TOTAL=" + results.length + " OK=" + ok + " FAIL=" + (results.length - ok));
for (const r of results.slice(0, 10)) console.log(JSON.stringify({name:r.name, ok:r.ok, count:r.count, error:r.error||""}));
console.log("LAST=" + JSON.stringify(results[results.length - 1] || {}));