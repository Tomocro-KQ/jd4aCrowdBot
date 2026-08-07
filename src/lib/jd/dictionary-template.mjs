import { mkdir } from "node:fs/promises";
import path from "node:path";
import * as XLSX from "xlsx";

export async function generateDictionaryFile({ filePath, dynamic }) {
  const resolved = path.resolve(filePath);
  await mkdir(path.dirname(resolved), { recursive: true });
  const workbook = XLSX.utils.book_new();

  const fieldRows = [
    ["\u5b57\u6bb5", "\u53ef\u9009\u503c", "\u600e\u4e48\u586b", "payload \u683c\u5f0f"],
    ["\u54c1\u724c\u540d", "\u5e73\u53f0\u52a8\u6001\u503c", "\u586b\u5e73\u53f0\u54c1\u724c\u540d\uff1b\u540d\u79f0\u548c\u7f16\u7801\u8981\u5bf9\u5e94", "brandName"],
    ["\u54c1\u724c\u7f16\u7801", "\u5e73\u53f0\u52a8\u6001\u503c", "\u586b\u5e73\u53f0\u54c1\u724c\u7f16\u7801\uff1b\u53ef\u4ee5\u4ece\u672c\u5b57\u5178\u67e5", "brandCode"],
    ["\u65f6\u95f4", "30:1 \u6216 2026-08-01~2026-08-06", "30:1=\u6700\u8fd130\u5929\uff1b2026-08-01~2026-08-06=\u8fd9\u6bb5\u65e5\u671f", "startRelativeDay/endRelativeDay \u6216 startDate/endDate"],
    ["\u9891\u6b21", "nolimit;between", "nolimit=\u4e0d\u9650\u6b21\u6570\uff1bbetween:1,3=\u53d1\u751f1\u52303\u6b21\uff1b\u6b21\u6570\u8303\u56f41-500", "frequency.operator / frequency.value"],
    ["\u4ef7\u683c", "nolimit;between;dealBetween", "nolimit=\u4e0d\u9650\uff1bbetween:1,100=1\u5230100\u5143\uff1bdealBetween:1,100=\u6210\u4ea4\u4ef7\u8303\u56f4", "price.operator / price.value"],
    ["\u65b0/\u8001\u5ba2", "nolimit;new;old", "nolimit=\u4e0d\u9650\uff1bnew/old \u5f53\u524d\u4e0d\u652f\u6301\u4eba\u6570\u9884\u4f30\uff0c\u8bf7\u7528 nolimit", "customType.operator"],
    ["\u8bd5\u7528", "0;1", "1=\u5305\u542b\u8bd5\u7528\uff1b0=\u4e0d\u5305\u542b", "trialFlag"],
    ["\u6a21\u578b", "all;self;pop", "all=\u5168\u90e8\uff1bself=\u81ea\u8425\uff1bpop=POP", "modelFlag"],
    ["\u7ef4\u5ea6", "1,2,3,4,5,6,7,12,13", "1=\u54c1\u724c\uff1b2=\u54c1\u724c+\u7c7b\u76ee\uff1b3=\u7c7b\u76ee\uff1b4=\u5e97\u94fa\u5546\u54c1\uff1b5=SKU\uff1b6=\u5e97\u94fa\uff1b7=\u5173\u952e\u8bcd+\u7c7b\u76ee\uff1b12=\u7c7b\u76ee+\u5546\u54c1\u6807\u7b7e\uff1b13=\u5e97\u94fa+\u7c7b\u76ee", "dimension"],
    ["\u5e7f\u544a\u7ebf\u540d", "\u5e73\u53f0\u52a8\u6001\u503c", "\u586b\u5e73\u53f0\u5e7f\u544a\u7ebf\u540d\u79f0\uff1b\u540d\u79f0\u548c\u7f16\u7801\u8981\u5bf9\u5e94", "lineName"],
    ["\u5e7f\u544a\u7ebf\u7f16\u7801", "\u5e73\u53f0\u52a8\u6001\u503c", "\u586b\u5e73\u53f0\u5e7f\u544a\u7ebf\u7f16\u7801\uff1b\u53ef\u4ee5\u4ece\u672c\u5b57\u5178\u67e5", "line"],
    ["\u5e7f\u544a\u7c7b\u578b", "impression;click", "impression=\u66dd\u5149\uff1bclick=\u70b9\u51fb", "behaviorType / key"],
    ["4A\u54c1\u724c\u540d", "\u5e73\u53f0\u52a8\u6001\u503c", "\u586b\u5e73\u53f0 4A\u54c1\u724c\u540d\uff1b\u540d\u79f0\u548c\u7f16\u7801\u8981\u5bf9\u5e94", "brandName"],
    ["4A\u54c1\u724c\u7f16\u7801", "\u5e73\u53f0\u52a8\u6001\u503c", "\u586b\u5e73\u53f0 4A\u54c1\u724c\u7f16\u7801\uff1b\u53ef\u4ee5\u4ece\u672c\u5b57\u5178\u67e5", "brandCode"],
    ["4A\u7c7b\u76ee", "all \u6216\u5177\u4f53\u7c7b\u76ee", "all=\u5168\u90e8\uff1b\u5177\u4f53\u7c7b\u76ee\u5fc5\u987b\u5c5e\u4e8e\u6240\u9009 4A\u54c1\u724c", "cateList / categoryName"],
    ["4A\u72b6\u6001", "aware;appeal;act;advocate", "aware=\u8ba4\u77e5\uff1bappeal=\u5438\u5f15\uff1bact=\u884c\u52a8\uff1badvocate=\u62e5\u62a4", "status"]
  ];
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.aoa_to_sheet(fieldRows), "\u5b57\u6bb5\u5b57\u5178");

  const brandRows = (dynamic?.brands || []).map((item) => [item.brandCode, item.brandName, item.available ? "\u662f" : "\u5426", item.mainBrand ? "\u662f" : "\u5426"]);
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.aoa_to_sheet([["\u54c1\u724c\u7f16\u7801", "\u54c1\u724c\u540d", "\u53ef\u7528", "\u4e3b\u54c1\u724c"], ...brandRows]), "\u54c1\u724c");

  const adRows = (dynamic?.adLines || []).map((item) => [item.line, item.lineName, item.behaviorType || ""]);
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.aoa_to_sheet([["\u5e7f\u544a\u7ebf\u7f16\u7801", "\u5e7f\u544a\u7ebf\u540d", "\u884c\u4e3a\u7c7b\u578b"], ...adRows]), "\u5e7f\u544a\u7ebf");

  const categoryRows = [];
  for (const [brandCode, categories] of Object.entries(dynamic?.categoriesByBrand || {})) {
    const brandName = (dynamic?.brands || []).find((item) => String(item.brandCode) === String(brandCode))?.brandName || "";
    for (const item of categories) categoryRows.push([brandCode, brandName, item.categoryCode, item.path]);
  }
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.aoa_to_sheet([["\u54c1\u724c\u7f16\u7801", "\u54c1\u724c\u540d", "\u7c7b\u76ee\u7f16\u7801", "\u7c7b\u76ee\u8def\u5f84"], ...categoryRows]), "4A\u7c7b\u76ee");

  const guideRows = [
    ["\u53ef\u9009\u503c\u5b57\u5178"],
    ["\u672c\u6587\u4ef6\u7531\u5e73\u53f0\u5f53\u524d\u52a8\u6001\u6570\u636e\u751f\u6210"],
    ["\u751f\u6210\u65f6\u95f4", new Date().toISOString()],
    ["\u5b57\u6bb5\u5b57\u5178", "\u5b57\u6bb5\u7684\u53ef\u9009\u503c\u3001\u600e\u4e48\u586b\u3001payload\u683c\u5f0f"],
    ["\u54c1\u724c", "\u5f53\u524d\u8d26\u53f7\u53ef\u7528\u54c1\u724c"],
    ["\u5e7f\u544a\u7ebf", "\u5f53\u524d\u8d26\u53f7\u53ef\u7528\u5e7f\u544a\u7ebf"],
    ["4A\u7c7b\u76ee", "\u6bcf\u4e2a\u54c1\u724c\u4e0b\u53ef\u9009\u7684 4A\u7c7b\u76ee"]
  ];
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.aoa_to_sheet(guideRows), "\u8bf4\u660e");

  XLSX.writeFile(workbook, resolved);
  return resolved;
}
