import fs from "node:fs";
import * as XLSX from "xlsx";
import { parseBatchTemplateBuffer } from "../src/lib/jd/batch-template.mjs";

const headers = ["\u6761\u4ef6\u540d", "\u54c1\u724c\u540d", "\u54c1\u724c\u7f16\u7801", "\u8d2d\u4e70\u884c\u4e3a\u65f6\u95f4", "\u5e7f\u544a\u884c\u4e3a\u65f6\u95f4", "4A\u65f6\u95f4", "\u9891\u6b21", "\u5546\u54c1\u4ef7\u683c", "\u65b0/\u8001\u5ba2", "\u8bd5\u7528", "\u6a21\u578b", "\u7ef4\u5ea6", "\u5e7f\u544a\u7ebf\u540d", "\u5e7f\u544a\u7ebf\u7f16\u7801", "\u5e7f\u544a\u7c7b\u578b", "4A\u54c1\u724c\u540d", "4A\u54c1\u724c\u7f16\u7801", "4A\u7c7b\u76ee", "4A\u72b6\u6001"];
const rows = [
  ["A_\u9ed8\u8ba4\u9a8c\u8bc1", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", ""],
  ["A_\u5b8c\u6574\u9a8c\u8bc1", "MEMBER'S MARK", "958913", "30:1", "7:1", "7:1", "nolimit", "nolimit", "nolimit", "1", "all", "1", "\u641c\u7d22\u5feb\u8f66-\u666e\u901a\u8ba1\u5212", "80010020", "impression", "Member's Mark", "129622", "all / Member's Mark\u7efc\u5408", "aware"],
  ["A_\u7edd\u5bf9\u65e5\u671f", "MEMBER'S MARK", "958913", "2026-08-01~2026-08-06", "2026-08-01~2026-08-06", "2026-08-01~2026-08-06", "between:1,3", "between:1,100", "nolimit", "1", "all", "1", "\u641c\u7d22\u5feb\u8f66-\u666e\u901a\u8ba1\u5212", "80010020", "click", "Member's Mark", "129622", "all / Member's Mark\u7efc\u5408", "aware"]
];
const guide = [
  ["\u586b\u5199\u8bf4\u660e"],
  ["\u4e0d\u586b\u7684\u5b57\u6bb5\u4f1a\u81ea\u52a8\u7528\u9ed8\u8ba4\u503c"],
  ["\u65f6\u95f4\uff1a30:1=\u6700\u8fd130\u5929\uff1b2026-08-01~2026-08-06=\u8fd9\u6bb5\u65e5\u671f"],
  ["\u9891\u6b21\uff1anolimit=\u4e0d\u9650\u6b21\u6570\uff1bbetween:1,3=\u53d1\u751f1\u52303\u6b21"],
  ["\u4ef7\u683c\uff1anolimit=\u4e0d\u9650\uff1bbetween:1,100=1\u5230100\u5143"],
  ["\u5e7f\u544a\u7c7b\u578b\uff1aimpression=\u66dd\u5149\uff0cclick=\u70b9\u51fb"],
  ["4A\u72b6\u6001\uff1aaware=\u8ba4\u77e5\uff0cappeal=\u5438\u5f15\uff0cact=\u884c\u52a8\uff0cadvocate=\u62e5\u62a4"],
  ["\u6ce8\u610f\uff1a\u65b0/\u8001\u5ba2\u586b new \u6216 old \u65f6\uff0c\u5e73\u53f0\u76ee\u524d\u4e0d\u652f\u6301\u4eba\u6570\u9884\u4f30\uff0c\u8bf7\u7528 nolimit"]
];
const workbook = XLSX.utils.book_new();
XLSX.utils.book_append_sheet(workbook, XLSX.utils.aoa_to_sheet([headers, ...rows]), "A\u6279\u91cf");
XLSX.utils.book_append_sheet(workbook, XLSX.utils.aoa_to_sheet(guide), "\u586b\u5199\u8bf4\u660e");
const filePath = "catalog/templates/A-verify-v2.xlsx";
XLSX.writeFile(workbook, filePath);
const { calculations } = await parseBatchTemplateBuffer(fs.readFileSync(filePath));
console.log("A_VERIFY_V2 rows=" + calculations.length + " file=" + filePath);