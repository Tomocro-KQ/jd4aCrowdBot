import fs from "node:fs";
import * as XLSX from "xlsx";
import { generateBatchTemplateFile, parseBatchTemplateBuffer } from "../src/lib/jd/batch-template.mjs";

const filePath = await generateBatchTemplateFile({ filePath: "catalog/templates/verify-template.xlsx" });
const wb = XLSX.read(fs.readFileSync(filePath), { type: "buffer" });

const aHeaders = ["\u6761\u4ef6\u540d", "\u54c1\u724c\u540d", "\u54c1\u724c\u7f16\u7801", "\u8d2d\u4e70\u884c\u4e3a\u65f6\u95f4", "\u5e7f\u544a\u884c\u4e3a\u65f6\u95f4", "4A\u65f6\u95f4", "\u9891\u6b21", "\u5546\u54c1\u4ef7\u683c", "\u65b0/\u8001\u5ba2", "\u8bd5\u7528", "\u6a21\u578b", "\u7ef4\u5ea6", "\u5e7f\u544a\u7ebf\u540d", "\u5e7f\u544a\u7ebf\u7f16\u7801", "\u5e7f\u544a\u7c7b\u578b", "4A\u54c1\u724c\u540d", "4A\u54c1\u724c\u7f16\u7801", "4A\u7c7b\u76ee", "4A\u72b6\u6001"];
const aRows = [
  ["A_\u9a8c\u8bc11", "MEMBER'S MARK", "958913", "30:1", "7:1", "7:1", "nolimit", "nolimit", "nolimit", "1", "all", "1", "\u641c\u7d22\u5feb\u8f66-\u666e\u901a\u8ba1\u5212", "80010020", "impression", "Member's Mark", "129622", "all / Member's Mark\u7efc\u5408", "aware"],
  ["A_\u9a8c\u8bc12_\u7edd\u5bf9\u65e5\u671f", "MEMBER'S MARK", "958913", "2026-08-01~2026-08-06", "2026-08-01~2026-08-06", "2026-08-01~2026-08-06", "between:1,3", "between:1,100", "new", "1", "all", "1", "\u641c\u7d22\u5feb\u8f66-\u666e\u901a\u8ba1\u5212", "80010020", "click", "Member's Mark", "129622", "all / Member's Mark\u7efc\u5408", "aware"]
];
wb.Sheets["A\u6279\u91cf"] = XLSX.utils.aoa_to_sheet([aHeaders, ...aRows]);

const bHeaders = ["\u6761\u4ef6\u540d", "\u54c1\u724c\u540d", "\u54c1\u724c\u7f16\u7801", "\u6d4f\u89c8\u884c\u4e3a\u65f6\u95f4", "\u5e7f\u544a\u884c\u4e3a\u65f6\u95f4", "\u9891\u6b21", "\u5546\u54c1\u4ef7\u683c", "\u6a21\u578b", "\u7ef4\u5ea6", "\u5e7f\u544a\u7ebf\u540d", "\u5e7f\u544a\u7ebf\u7f16\u7801", "\u5e7f\u544a\u7c7b\u578b"];
const bRows = [
  ["B_\u9a8c\u8bc11", "MEMBER'S MARK", "958913", "30:1", "7:1", "nolimit", "nolimit", "all", "1", "\u641c\u7d22\u5feb\u8f66-\u666e\u901a\u8ba1\u5212", "80010020", "impression"],
  ["B_\u9a8c\u8bc12_\u7edd\u5bf9\u65e5\u671f", "MEMBER'S MARK", "958913", "2026-08-01~2026-08-06", "2026-08-01~2026-08-06", "between:1,3", "between:1,100", "all", "1", "\u641c\u7d22\u5feb\u8f66-\u666e\u901a\u8ba1\u5212", "80010020", "click"]
];
wb.Sheets["B\u6279\u91cf"] = XLSX.utils.aoa_to_sheet([bHeaders, ...bRows]);
XLSX.writeFile(wb, filePath);

const { calculations } = await parseBatchTemplateBuffer(fs.readFileSync(filePath));
console.log("VERIFY_TEMPLATE_OK file=" + filePath);
console.log("CALCULATIONS=" + calculations.length);
for (const item of calculations) console.log(item.name + " rel=" + item.condition[0].isRelativeTime);