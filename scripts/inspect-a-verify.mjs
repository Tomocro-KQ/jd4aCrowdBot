import fs from "node:fs";
import { parseBatchTemplateBuffer } from "../src/lib/jd/batch-template.mjs";
import { estimateBatch } from "../src/lib/jd/audience-api.mjs";
const { calculations } = await parseBatchTemplateBuffer(fs.readFileSync("catalog/templates/A-verify.xlsx"));
const results = await estimateBatch({ cdpUrl: "http://127.0.0.1:9222", calculations, maxRetries: 0 });
for (const r of results) console.log(r.name + " OK=" + r.ok + " COUNT=" + r.count + " ERROR=" + (r.error || "") + " RAW=" + (r.raw || ""));