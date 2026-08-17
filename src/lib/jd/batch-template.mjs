import { mkdir, readFile } from "node:fs/promises";
import path from "node:path";
import * as XLSX from "xlsx";
import { loadDynamicOptions, loadFullDynamicOptions, resolveAdLineCode, resolveBrandCode, resolveCategoryCode } from "./dynamic-options.mjs";
import { buildSingleBehaviorConfig, resolveBehaviorKey, normalizeSkuCodes } from "./c-behaviors.mjs";

const A_BRAND_HEADERS = [
  ["\u6761\u4ef6\u540d", "name"],
  ["\u54c1\u724c\u540d", "brandName"],
  ["\u54c1\u724c\u7f16\u7801", "brandCode"],
  ["\u8d2d\u4e70\u884c\u4e3a\u65f6\u95f4", "orderTime"],
  ["\u5e7f\u544a\u884c\u4e3a\u65f6\u95f4", "adTime"],
  ["4A\u65f6\u95f4", "aTime"],
  ["\u9891\u6b21", "frequency"],
  ["\u5546\u54c1\u4ef7\u683c", "price"],
  ["\u65b0/\u8001\u5ba2", "customType"],
  ["\u8bd5\u7528", "trialFlag"],
  ["\u6a21\u578b", "modelFlag"],
  ["\u7ef4\u5ea6", "dimension"],
  ["\u5e7f\u544a\u7ebf\u540d", "adLineName"],
  ["\u5e7f\u544a\u7ebf\u7f16\u7801", "adLine"],
  ["\u5e7f\u544a\u7c7b\u578b", "adBehaviorType"],
  ["4A\u54c1\u724c\u540d", "aBrandName"],
  ["4A\u54c1\u724c\u7f16\u7801", "aBrandCode"],
  ["4A\u7c7b\u76ee", "aCategory"],
  ["4A\u72b6\u6001", "aStatus"]
];

const A_SKU_HEADERS = [
  ["\u6761\u4ef6\u540d", "name"],
  ["SKU", "sku"],
  ["\u8d2d\u4e70\u884c\u4e3a\u65f6\u95f4", "orderTime"],
  ["\u5e7f\u544a\u884c\u4e3a\u65f6\u95f4", "adTime"],
  ["4A\u65f6\u95f4", "aTime"],
  ["\u9891\u6b21", "frequency"],
  ["\u5546\u54c1\u4ef7\u683c", "price"],
  ["\u65b0/\u8001\u5ba2", "customType"],
  ["\u8bd5\u7528", "trialFlag"],
  ["\u6a21\u578b", "modelFlag"],
  ["\u5e7f\u544a\u7ebf\u540d", "adLineName"],
  ["\u5e7f\u544a\u7ebf\u7f16\u7801", "adLine"],
  ["\u5e7f\u544a\u7c7b\u578b", "adBehaviorType"],
  ["4A\u54c1\u724c\u540d", "aBrandName"],
  ["4A\u54c1\u724c\u7f16\u7801", "aBrandCode"],
  ["4A\u7c7b\u76ee", "aCategory"],
  ["4A\u72b6\u6001", "aStatus"]
];

const B_BRAND_HEADERS = [
  ["\u6761\u4ef6\u540d", "name"],
  ["\u54c1\u724c\u540d", "brandName"],
  ["\u54c1\u724c\u7f16\u7801", "brandCode"],
  ["\u6d4f\u89c8\u884c\u4e3a\u65f6\u95f4", "viewTime"],
  ["\u5e7f\u544a\u884c\u4e3a\u65f6\u95f4", "adTime"],
  ["\u9891\u6b21", "frequency"],
  ["\u5546\u54c1\u4ef7\u683c", "price"],
  ["\u6a21\u578b", "modelFlag"],
  ["\u7ef4\u5ea6", "dimension"],
  ["\u5e7f\u544a\u7ebf\u540d", "adLineName"],
  ["\u5e7f\u544a\u7ebf\u7f16\u7801", "adLine"],
  ["\u5e7f\u544a\u7c7b\u578b", "adBehaviorType"]
];

const B_SKU_HEADERS = [
  ["\u6761\u4ef6\u540d", "name"],
  ["SKU", "sku"],
  ["\u6d4f\u89c8\u884c\u4e3a\u65f6\u95f4", "viewTime"],
  ["\u5e7f\u544a\u884c\u4e3a\u65f6\u95f4", "adTime"],
  ["\u9891\u6b21", "frequency"],
  ["\u5546\u54c1\u4ef7\u683c", "price"],
  ["\u6a21\u578b", "modelFlag"],
  ["\u5e7f\u544a\u7ebf\u540d", "adLineName"],
  ["\u5e7f\u544a\u7ebf\u7f16\u7801", "adLine"],
  ["\u5e7f\u544a\u7c7b\u578b", "adBehaviorType"]
];

const A_BRAND_DEFAULTS = {
  name: "A_\u793a\u4f8b",
  brandName: "MEMBER'S MARK",
  brandCode: "958913",
  orderTime: "30:1",
  adTime: "7:1",
  aTime: "7:1",
  frequency: "nolimit",
  price: "nolimit",
  customType: "nolimit",
  trialFlag: "1",
  modelFlag: "all",
  dimension: "1",
  adLineName: "\u641c\u7d22\u5feb\u8f66-\u666e\u901a\u8ba1\u5212",
  adLine: "80010020",
  adBehaviorType: "impression",
  aBrandName: "Member's Mark",
  aBrandCode: "129622",
  aCategory: "all / Member's Mark\u7efc\u5408",
  aStatus: "aware"
};

const A_SKU_DEFAULTS = {
  name: "A_SKU_\u793a\u4f8b",
  sku: "10125081041914",
  orderTime: "30:1",
  adTime: "7:1",
  aTime: "7:1",
  frequency: "nolimit",
  price: "nolimit",
  customType: "nolimit",
  trialFlag: "1",
  modelFlag: "all",
  adLineName: "\u641c\u7d22\u5feb\u8f66-\u666e\u901a\u8ba1\u5212",
  adLine: "80010020",
  adBehaviorType: "impression",
  aBrandName: "Member's Mark",
  aBrandCode: "129622",
  aCategory: "all / Member's Mark\u7efc\u5408",
  aStatus: "aware"
};

const B_BRAND_DEFAULTS = {
  name: "B_\u793a\u4f8b",
  brandName: "MEMBER'S MARK",
  brandCode: "958913",
  viewTime: "30:1",
  adTime: "7:1",
  frequency: "nolimit",
  price: "nolimit",
  modelFlag: "all",
  dimension: "1",
  adLineName: "\u641c\u7d22\u5feb\u8f66-\u666e\u901a\u8ba1\u5212",
  adLine: "80010020",
  adBehaviorType: "impression"
};

const B_SKU_DEFAULTS = {
  name: "B_SKU_\u793a\u4f8b",
  sku: "10125081041914",
  viewTime: "30:1",
  adTime: "7:1",
  frequency: "nolimit",
  price: "nolimit",
  modelFlag: "all",
  adLineName: "\u641c\u7d22\u5feb\u8f66-\u666e\u901a\u8ba1\u5212",
  adLine: "80010020",
  adBehaviorType: "impression"
};
const C_HEADERS = [
  ["\u6761\u4ef6\u540d", "name"],
  ["\u884c\u4e3a", "behavior"],
  ["SKU", "sku"],
  ["\u7edd\u5bf9\u65f6\u95f4", "absoluteTime"]
];
const C_SHEET = "C\u6279\u91cf";
const A_SHEET = "A\u6279\u91cf";
const B_SHEET = "B\u6279\u91cf";
const GUIDE_SHEET = "\u586b\u5199\u8bf4\u660e";

function parseTime(node, value, label) {
  const text = String(value ?? "").trim();
  if (!text) return;
  const absoluteMatch = text.match(/^(\d{4}-\d{2}-\d{2})\s*(?:~|\u81f3|-|,|;)\s*(\d{4}-\d{2}-\d{2})$/);
  if (absoluteMatch) {
    node.isRelativeTime = false;
    node.startDate = absoluteMatch[1];
    node.endDate = absoluteMatch[2];
    delete node.startRelativeDay;
    delete node.endRelativeDay;
    return;
  }
  const parts = text.split(":").map((part) => Number(part));
  if (parts.length !== 2 || !Number.isInteger(parts[0]) || !Number.isInteger(parts[1])) {
    throw new Error(label + "\u65f6\u95f4\u683c\u5f0f\u9519\u8bef\uff1a" + text);
  }
  node.isRelativeTime = true;
  node.startRelativeDay = parts[0];
  node.endRelativeDay = parts[1];
  delete node.startDate;
  delete node.endDate;
}

function parseFrequency(node, value) {
  const text = String(value ?? "nolimit").trim();
  if (!text || text === "nolimit") {
    node.frequency = { operator: "nolimit", value: "" };
    return;
  }
  const match = text.match(/^between:(\d+),(\d+)$/);
  if (!match) throw new Error("\u9891\u6b21\u683c\u5f0f\u9519\u8bef\uff1a" + text);
  node.frequency = { operator: "between", value: match[1] + "," + match[2] };
}

function parsePrice(card, value) {
  const text = String(value ?? "nolimit").trim();
  if (!text || text === "nolimit") {
    card.price = { operator: "nolimit", value: "" };
    return;
  }
  const dealMatch = text.match(/^dealBetween:([\d.]+),([\d.]+)$/);
  if (dealMatch) {
    card.price = { operator: "dealBetween", value: dealMatch[1] + "," + dealMatch[2] };
    return;
  }
  if (text === "dealBetween") {
    throw new Error("\u4ef7\u683c dealBetween \u9700\u8981\u586b\u8303\u56f4\uff0c\u5982 dealBetween:1,100");
  }
  const match = text.match(/^between:([\d.]+),([\d.]+)$/);
  if (!match) throw new Error("\u4ef7\u683c\u683c\u5f0f\u9519\u8bef\uff1a" + text);
  card.price = { operator: "between", value: match[1] + "," + match[2] };
}

function parseCategory(node, value) {
  const text = String(value ?? "all").trim();
  if (!text) return;
  const parts = text.split("/").map((part) => part.trim());
  if (parts[0] === "all") {
    node.cateList = "all";
    node.categoryName = parts.slice(1).join("/") || "";
  } else {
    node.cateList = "";
    node.categoryName = text;
  }
}

async function loadBaseConfig(scenario) {
  const file = scenario === "A" ? "examples/jd/estimate.business.a.json" : "examples/jd/estimate.business.b.json";
  return JSON.parse(await readFile(path.resolve(file), "utf8"));
}

function collectCards(condition) {
  const cards = [];
  const walk = (nodes) => {
    for (const node of nodes || []) {
      if (node.cardTitle) cards.push(node);
      if (Array.isArray(node.children)) walk(node.children);
    }
  };
  walk(condition);
  return cards;
}

async function applyRow(scenario, row, { skuMode = false } = {}) {
  if (skuMode && !String(row.sku || "").trim()) {
    throw new Error("SKU模式必须填写SKU");
  }
  const dynamic = await loadDynamicOptions();
  const full = await loadFullDynamicOptions();
  if (row.brandName && !row.brandCode) row.brandCode = resolveBrandCode(dynamic, row.brandName);
  if (row.aBrandName && !row.aBrandCode) row.aBrandCode = resolveBrandCode(dynamic, row.aBrandName);
  if (row.adLineName && !row.adLine) row.adLine = resolveAdLineCode(dynamic, row.adLineName);
  if (row.brandCode && !(dynamic?.brands || []).some((item) => String(item.brandCode) === String(row.brandCode))) {
    throw new Error("品牌编码不在当前账号权限内：" + row.brandCode);
  }
  if (row.aBrandCode && !(dynamic?.brands || []).some((item) => String(item.brandCode) === String(row.aBrandCode))) {
    throw new Error("4A品牌编码不在当前账号权限内：" + row.aBrandCode);
  }
  if (row.adLine && !(dynamic?.adLines || []).some((item) => String(item.line) === String(row.adLine))) {
    throw new Error("广告线编码不在当前账号权限内：" + row.adLine);
  }
  const config = await loadBaseConfig(scenario);
  const cards = collectCards(config.condition);
  for (const card of cards) {
    if (card.cardType === "layout") {
      if (row.aBrandName) card.brandName = String(row.aBrandName);
      if (row.aBrandCode !== undefined && row.aBrandCode !== "") card.brandCode = Number(row.aBrandCode);
      if (row.aTime) parseTime(card, row.aTime, "4A");
      if (row.aStatus) card.status = String(row.aStatus);
      if (row.aCategory) {
        const categoryText = String(row.aCategory).trim();
        if (categoryText === "all" || categoryText.startsWith("all/") || categoryText.startsWith("all /")) {
          const parts = categoryText.split(/[/\/]/).map((part) => part.trim()).filter(Boolean);
          card.cateList = "all";
          card.categoryName = parts.slice(1).join("/") || "";
        } else {
          const matched = resolveCategoryCode(full, row.aBrandCode || row.aBrandName, categoryText);
          if (!matched) throw new Error("4A类目未找到：" + categoryText);
          card.cateList = String(matched.categoryCode);
          card.categoryName = matched.name;
        }
      }
      continue;
    }
    if (row.brandName) card.brandName = String(row.brandName);
    if (row.brandCode !== undefined && row.brandCode !== "") card.brandCode = String(row.brandCode);
    if (row.dimension !== undefined && row.dimension !== "") card.dimension = Number(row.dimension);
    if (row.frequency) parseFrequency(card, row.frequency);
    if (row.price && card.price) parsePrice(card, row.price);
    if (row.customType && card.customType) card.customType.operator = String(row.customType);
    if (row.trialFlag !== undefined && row.trialFlag !== "" && card.trialFlag !== undefined) card.trialFlag = Number(row.trialFlag);
    if (row.modelFlag && card.modelFlag !== undefined) card.modelFlag = String(row.modelFlag);
    if (card.cardType === "order" && row.orderTime) parseTime(card, row.orderTime, "\u8d2d\u4e70");
    if (card.cardType === "view" && row.viewTime) parseTime(card, row.viewTime, "\u6d4f\u89c8");
    if (card.cardType === "advertisement") {
      if (row.adTime) parseTime(card, row.adTime, "\u5e7f\u544a");
      if (row.adLineName) card.lineName = String(row.adLineName);
      if (row.adLine) card.line = String(row.adLine);
      if (row.adBehaviorType) {
        card.behaviorType = String(row.adBehaviorType);
        card.key = String(row.adBehaviorType);
      }
    }
  }
  if (skuMode && String(row.sku || "").trim()) {
    const skuStr = normalizeSkuCodes(row.sku);
    for (const card of cards) {
      if (card.cardType === "layout" || card.cardType === "advertisement") continue;
      card.dimension = 5;
      card.skuCode = skuStr;
      card.displayDef = card.cardTitle + " 是 SKU " + skuStr + " 的人";
      delete card.brandName;
      delete card.brandCode;
      delete card.cateList;
      delete card.categoryName;
      delete card.keyWord;
      delete card.shopCode;
      delete card.shopName;
      delete card.productLabelList;
      delete card.productLabelName;
    }
  }  const stamp = new Date();
  const suffix = stamp.getFullYear().toString().slice(2) +
    String(stamp.getMonth() + 1).padStart(2, "0") +
    String(stamp.getDate()).padStart(2, "0") +
    String(stamp.getHours()).padStart(2, "0") +
    String(stamp.getMinutes()).padStart(2, "0");
  const prefix = scenario + (skuMode ? "_SKU" : "");
  config.name = String(row.name || "").trim() || (prefix + "_" + suffix + "_" + Math.random().toString(36).slice(2, 6).toUpperCase());
  config.scenario = scenario;
  config.mode = skuMode ? "sku" : "brand";
  return config;
}

function normalizeCellValue(value) {
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    const year = value.getFullYear();
    if (year < 1900) return "";
    const pad = (n) => String(n).padStart(2, "0");
    return year + "-" + pad(value.getMonth() + 1) + "-" + pad(value.getDate());
  }
  if (typeof value === "number" && Number.isFinite(value)) {
    if (value < 0) return "";
    return String(value);
  }
  return value ?? "";
}

function recordFromRow(row, headers) {
  const record = {};
  for (const [header, key] of headers) record[key] = normalizeCellValue(row[header]);
  return record;
}

function templateParts({ scenario, mode }) {
  const isSku = mode === "sku";
  if (scenario === "A") {
    return {
      headers: isSku ? A_SKU_HEADERS : A_BRAND_HEADERS,
      defaults: isSku ? A_SKU_DEFAULTS : A_BRAND_DEFAULTS,
      sheetName: "A" + (isSku ? "SKU" : "品牌") + "批量"
    };
  }
  return {
    headers: isSku ? B_SKU_HEADERS : B_BRAND_HEADERS,
    defaults: isSku ? B_SKU_DEFAULTS : B_BRAND_DEFAULTS,
    sheetName: "B" + (isSku ? "SKU" : "品牌") + "批量"
  };
}

export function createBatchTemplateWorkbook({ scenario = "A", mode = "brand" } = {}) {
  const parts = templateParts({ scenario, mode });
  const workbook = XLSX.utils.book_new();
  const rows = [
    parts.headers.map((item) => item[0]),
    parts.headers.map((item) => parts.defaults[item[1]])
  ];
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.aoa_to_sheet(rows), parts.sheetName);
  const isSku = mode === "sku";
  const guideRows = [
    ["\u5b57\u6bb5", "\u586b\u5199\u89c4\u5219"],
    ["\u6761\u4ef6\u540d", "\u7559\u7a7a\u81ea\u52a8\u751f\u6210"],
    ["SKU", isSku ? "\u586b\u5e73\u53f0 SKU\uff1b\u884c\u4e3a\u6761\u4ef6\u6309 SKU \u8ba1\u7b97" : "SKU \u6a21\u5f0f\u624d\u586b\u5199"],
    ["\u65f6\u95f4", "30:1 \u6216 2026-08-01~2026-08-06"],
    ["\u5176\u4ed6\u5b57\u6bb5", "\u6309\u5217\u5934\u586b\u5199\uff0c\u7559\u7a7a\u4f7f\u7528\u9ed8\u8ba4\u503c"]
  ];
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.aoa_to_sheet(guideRows), GUIDE_SHEET);
  return workbook;
}

export async function generateBatchTemplateFile({ filePath, scenario = "A", mode = "brand" }) {
  const resolved = path.resolve(filePath);
  await mkdir(path.dirname(resolved), { recursive: true });
  XLSX.writeFile(createBatchTemplateWorkbook({ scenario, mode }), resolved);
  return resolved;
}
export async function generateBatchResultFile({ results, filePath }) {
  const resolved = path.resolve(filePath);
  await mkdir(path.dirname(resolved), { recursive: true });
  const rows = (results || []).map((row, index) => [
    row.name || "第" + (index + 1) + "行",
    row.ok && row.count !== null && row.count !== undefined ? row.count : "",
    row.ok ? "成功" : (row.error || "失败")
  ]);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.aoa_to_sheet([["条件名", "预估人数", "状态"], ...rows]), "结果");
  XLSX.writeFile(workbook, resolved);
  return resolved;
}

export async function generateCTemplateFile({ behavior, filePath }) {
  const key = resolveBehaviorKey(behavior);
  if (!key) throw new Error("\u884c\u4e3a\u4e0d\u652f\u6301\uff1a" + behavior);
  const resolved = path.resolve(filePath);
  await mkdir(path.dirname(resolved), { recursive: true });
  const headers = C_HEADERS.map((item) => item[0]);
  const defaultRow = ["C_\u793a\u4f8b", key, "", "2026-08-01~2026-08-06"];
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.aoa_to_sheet([headers, defaultRow]), C_SHEET);
  const guide = [
    ["C \u573a\u666f\u586b\u5199\u8bf4\u660e"],
    ["\u884c\u4e3a\u5df2\u9009\u62e9\uff1a" + key],
    ["SKU\uff1a\u586b\u5e73\u53f0 SKU"],
    ["\u7edd\u5bf9\u65f6\u95f4\uff1a2026-08-01~2026-08-06"],
    ["\u7b2c\u4e8c\u884c\u4e3a\u793a\u4f8b\uff0c\u4e0d\u4f1a\u8ba1\u7b97\uff1b\u4ece\u7b2c\u4e09\u884c\u5f00\u59cb\u586b"]
  ];
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.aoa_to_sheet(guide), "\u586b\u5199\u8bf4\u660e");
  XLSX.writeFile(workbook, resolved);
  return resolved;
}

export async function parseBatchTemplateBuffer(buffer) {
  const workbook = XLSX.read(buffer, { type: "buffer", cellDates: true });
  const calculations = [];
  for (const sheetName of workbook.SheetNames) {
    const sheet = workbook.Sheets[sheetName];
    if (!sheet) continue;
    const rows = XLSX.utils.sheet_to_json(sheet, { defval: "" });
    if (!rows.length) continue;
    const keys = Object.keys(rows[0] || {});
    let scenario = null;
    let mode = null;
    let headers = null;
    if (keys.includes("\u884c\u4e3a")) {
      scenario = "C";
      headers = C_HEADERS;
    } else if (keys.includes("\u54c1\u724c\u540d") && (keys.includes("4A\u54c1\u724c\u540d") || keys.includes("4A\u72b6\u6001"))) {
      scenario = "A";
      mode = "brand";
      headers = A_BRAND_HEADERS;
    } else if (keys.includes("SKU") && (keys.includes("4A\u54c1\u724c\u540d") || keys.includes("4A\u72b6\u6001"))) {
      scenario = "A";
      mode = "sku";
      headers = A_SKU_HEADERS;
    } else if (keys.includes("\u54c1\u724c\u540d") && keys.includes("\u6d4f\u89c8\u884c\u4e3a\u65f6\u95f4")) {
      scenario = "B";
      mode = "brand";
      headers = B_BRAND_HEADERS;
    } else if (keys.includes("SKU") && keys.includes("\u6d4f\u89c8\u884c\u4e3a\u65f6\u95f4")) {
      scenario = "B";
      mode = "sku";
      headers = B_SKU_HEADERS;
    }
    if (!scenario || !headers || (scenario !== "C" && !mode)) continue;
    for (const row of rows) {
      const record = recordFromRow(row, headers);
      if (String(record.name || "").includes("示例") || /^example/i.test(String(record.name || ""))) continue;
      if (Object.values(record).every((value) => String(value ?? "").trim() === "")) continue;
      if (scenario === "C") {
        const timeMatch = String(record.absoluteTime || "").trim().match(/^(\d{4}-\d{2}-\d{2})\s*~\s*(\d{4}-\d{2}-\d{2})$/);
        if (!timeMatch) throw new Error("C 绝对时间格式错误：" + record.absoluteTime);
        calculations.push(buildSingleBehaviorConfig({
          behavior: record.behavior,
          name: record.name,
          sku: record.sku,
          startDate: timeMatch[1],
          endDate: timeMatch[2]
        }));
      } else {
        calculations.push(await applyRow(scenario, record, { skuMode: mode === "sku" }));
      }
    }
  }
  return { calculations };
}
