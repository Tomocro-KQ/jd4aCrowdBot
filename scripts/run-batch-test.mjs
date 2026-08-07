import { readFile } from "node:fs/promises";
import { generateBatchTemplateFile, parseBatchTemplateBuffer } from "../src/lib/jd/batch-template.mjs";
import { estimateBatch } from "../src/lib/jd/audience-api.mjs";

const filePath = await generateBatchTemplateFile({ filePath: "catalog/templates/batch-test.xlsx" });
const buffer = await readFile(filePath);
const { calculations } = await parseBatchTemplateBuffer(buffer);
console.log("CALCULATIONS=" + calculations.length);
const results = await estimateBatch({ cdpUrl: "http://127.0.0.1:9222", calculations, intervalMs: 1000 });
console.log(JSON.stringify(results, null, 2));