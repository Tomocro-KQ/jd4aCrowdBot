import fs from "node:fs";
import * as XLSX from "xlsx";
import { parseBatchTemplateBuffer } from "../src/lib/jd/batch-template.mjs";
import { estimateBatch } from "../src/lib/jd/audience-api.mjs";

const aHeaders = ["\u6761\u4ef6\u540d", "\u54c1\u724c\u540d", "\u54c1\u724c\u7f16\u7801", "\u8d2d\u4e70\u884c\u4e3a\u65f6\u95f4", "\u5e7f\u544a\u884c\u4e3a\u65f6\u95f4", "4A\u65f6\u95f4", "\u9891\u6b21", "\u5546\u54c1\u4ef7\u683c", "\u65b0/\u8001\u5ba2", "\u8bd5\u7528", "\u6a21\u578b", "\u7ef4\u5ea6", "\u5e7f\u544a\u7ebf\u540d", "\u5e7f\u544a\u7ebf\u7f16\u7801", "\u5e7f\u544a\u7c7b\u578b", "4A\u54c1\u724c\u540d", "4A\u54c1\u724c\u7f16\u7801", "4A\u7c7b\u76ee", "4A\u72b6\u6001"];
const bHeaders = ["\u6761\u4ef6\u540d", "\u54c1\u724c\u540d", "\u54c1\u724c\u7f16\u7801", "\u6d4f\u89c8\u884c\u4e3a\u65f6\u95f4", "\u5e7f\u544a\u884c\u4e3a\u65f6\u95f4", "\u9891\u6b21", "\u5546\u54c1\u4ef7\u683c", "\u6a21\u578b", "\u7ef4\u5ea6", "\u5e7f\u544a\u7ebf\u540d", "\u5e7f\u544a\u7ebf\u7f16\u7801", "\u5e7f\u544a\u7c7b\u578b"];
const brand = ["MEMBER'S MARK", "958913"];
const ad = ["\u641c\u7d22\u5feb\u8f66-\u666e\u901a\u8ba1\u5212", "80010020"];
const a4 = ["Member's Mark", "129622", "all / Member's Mark\u7efc\u5408"];
const aRows = [
  ["A_\u9ed8\u8ba4", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", ""],
  ["A_\u76f8\u5bf9", ...brand, "30:1", "7:1", "7:1", "nolimit", "nolimit", "nolimit", "1", "all", "1", ...ad, "impression", ...a4, "aware"],
  ["A_\u7edd\u5bf9", ...brand, "2026-08-01~2026-08-06", "2026-08-01~2026-08-06", "2026-08-01~2026-08-06", "between:1,3", "between:1,100", "nolimit", "1", "all", "1", ...ad, "click", ...a4, "appeal"],
  ["A_\u6210\u4ea4\u4ef7", ...brand, "30:1", "7:1", "7:1", "nolimit", "dealBetween", "nolimit", "1", "all", "1", ...ad, "impression", ...a4, "act"],
  ["A_\u81ea\u8425", ...brand, "30:1", "7:1", "7:1", "nolimit", "nolimit", "nolimit", "1", "self", "1", ...ad, "impression", ...a4, "advocate"]
];
const bRows = [
  ["B_\u9ed8\u8ba4", "", "", "", "", "", "", "", "", "", "", ""],
  ["B_\u76f8\u5bf9", ...brand, "30:1", "7:1", "nolimit", "nolimit", "all", "1", ...ad, "impression"],
  ["B_\u7edd\u5bf9", ...brand, "2026-08-01~2026-08-06", "2026-08-01~2026-08-06", "between:1,3", "between:1,100", "self", "1", ...ad, "click"],
  ["B_\u6a21\u578b", ...brand, "30:1", "7:1", "nolimit", "nolimit", "pop", "1", ...ad, "impression"]
];
const guide = [
  ["\u5408\u89c4\u68c0\u6d4b\u8bf4\u660e"],
  ["A/B \u5404\u884c\u8986\u76d6\uff1a\u9ed8\u8ba4\u3001\u76f8\u5bf9\u65e5\u671f\u3001\u7edd\u5bf9\u65e5\u671f\u3001\u9891\u6b21/price between\u3001dealBetween\u3001\u6a21\u578b self/pop\u3001\u5e7f\u544a impression/click\u3001\u591a\u79cd4A\u72b6\u6001"],
  ["\u65b0/\u8001\u5ba2\u5168\u90e8\u4f7f\u7528 nolimit\uff0c\u56e0\u4e3a new/old \u4e0d\u652f\u6301\u4eba\u6570\u9884\u4f30"]
];
const workbook = XLSX.utils.book_new();
XLSX.utils.book_append_sheet(workbook, XLSX.utils.aoa_to_sheet([aHeaders, ...aRows]), "A\u6279\u91cf");
XLSX.utils.book_append_sheet(workbook, XLSX.utils.aoa_to_sheet([bHeaders, ...bRows]), "B\u6279\u91cf");
XLSX.utils.book_append_sheet(workbook, XLSX.utils.aoa_to_sheet(guide), "\u586b\u5199\u8bf4\u660e");
const filePath = "catalog/templates/compliance-test.xlsx";
XLSX.writeFile(workbook, filePath);
const { calculations } = await parseBatchTemplateBuffer(fs.readFileSync(filePath));
console.log("COMPLIANCE_FILE=" + filePath);
console.log("CALCULATIONS=" + calculations.length + " NAMES=" + calculations.map(c=>c.name).join(","));
const results = await estimateBatch({ cdpUrl: "http://127.0.0.1:9222", calculations, maxRetries: 0 });
for (const r of results) console.log(JSON.stringify({name:r.name, ok:r.ok, count:r.count, error:r.error||"", note:r.note||""}));