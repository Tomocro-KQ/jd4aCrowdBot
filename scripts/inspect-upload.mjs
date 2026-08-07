import fs from "node:fs";
import * as XLSX from "xlsx";
const path = "D:/Users/Downloads/jd4a-batch-A(1).xlsx";
const wb = XLSX.read(fs.readFileSync(path), { type: "buffer", cellDates: true });
for (const sheetName of wb.SheetNames) {
  console.log("SHEET=" + sheetName);
  const rows = XLSX.utils.sheet_to_json(wb.Sheets[sheetName], { header: 1, defval: "" });
  for (let i = 0; i < Math.min(rows.length, 8); i += 1) {
    console.log("ROW" + i + " " + JSON.stringify(rows[i].map((v) => ({ v, t: typeof v, d: v instanceof Date ? v.toISOString() : null }))));
  }
}