import fs from "node:fs";
import * as XLSX from "xlsx";
import { parseBatchTemplateBuffer } from "../src/lib/jd/batch-template.mjs";
import { estimateBatch } from "../src/lib/jd/audience-api.mjs";

const filePath = "catalog/templates/compliance-test.xlsx";
const wb = XLSX.read(fs.readFileSync(filePath), { type: "buffer" });
const ws = wb.Sheets["A\u6279\u91cf"];
const rows = XLSX.utils.sheet_to_json(ws, { header: 1 });
for (let i = 0; i < rows.length; i += 1) {
  if (rows[i][0] === "A_\u6210\u4ea4\u4ef7") {
    rows[i][7] = "dealBetween:1,100";
  }
}
const headers = rows.shift();
ws["!ref"] = XLSX.utils.encode_range({ s: { r: 0, c: 0 }, e: { r: rows.length, c: headers.length - 1 } });
for (let r = 0; r < rows.length; r += 1) {
  for (let c = 0; c < headers.length; c += 1) {
    XLSX.utils.sheet_add_aoa(ws, [[rows[r][c] ?? ""]], { origin: { r: r + 1, c } });
  }
}
XLSX.writeFile(wb, filePath);
const { calculations } = await parseBatchTemplateBuffer(fs.readFileSync(filePath));
const deal = calculations.find((c) => c.name === "A_\u6210\u4ea4\u4ef7");
console.log("PARSE_OK rows=" + calculations.length + " deal_price=" + JSON.stringify(deal.condition[0].children[0].price));
const results = await estimateBatch({ cdpUrl: "http://127.0.0.1:9222", calculations: [deal], maxRetries: 0 });
for (const r of results) console.log(JSON.stringify({name:r.name, ok:r.ok, count:r.count, error:r.error||"", raw:r.raw||""}));