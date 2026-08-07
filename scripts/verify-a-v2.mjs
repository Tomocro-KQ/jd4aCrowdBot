import fs from "node:fs";
import { parseBatchTemplateBuffer } from "../src/lib/jd/batch-template.mjs";
import { estimateBatch } from "../src/lib/jd/audience-api.mjs";
const { calculations } = await parseBatchTemplateBuffer(fs.readFileSync("catalog/templates/A-verify-v2.xlsx"));
console.log("ROWS=" + calculations.length);
const results = await estimateBatch({ cdpUrl: "http://127.0.0.1:9222", calculations, intervalMs: 0, maxRetries: 1 });
for (const r of results) console.log(JSON.stringify({name:r.name, ok:r.ok, count:r.count, error:r.error||"", raw:r.raw||""}, null, 2));