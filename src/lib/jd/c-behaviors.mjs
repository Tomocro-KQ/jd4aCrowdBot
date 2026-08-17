import { readFileSync, existsSync } from "node:fs";

const BEHAVIOR_DEFS = {
  purchase: {
    key: "purchase",
    label: "\u8d2d\u4e70\u884c\u4e3a",
    labelId: 400663,
    cardType: "order",
    categoryPath: "\u6211\u7684\u6536\u85cf>\u6211\u7684\u6536\u85cf>\u8d2d\u4e70\u884c\u4e3a",
    extra: {
      customType: { operator: "nolimit" },
      trialFlag: 1,
      modelFlag: "all"
    }
  },
  browse: {
    key: "browse",
    label: "\u6d4f\u89c8\u884c\u4e3a",
    labelId: 400659,
    cardType: "view",
    categoryPath: "\u6211\u7684\u6536\u85cf>\u6211\u7684\u6536\u85cf>\u6d4f\u89c8\u884c\u4e3a",
    extra: { modelFlag: "all" }
  },
  addCart: {
    key: "addCart",
    label: "\u52a0\u8d2d\u884c\u4e3a",
    labelId: 400667,
    cardType: "addCart",
    categoryPath: "\u6211\u7684\u6536\u85cf>\u6211\u7684\u6536\u85cf>\u52a0\u8d2d\u884c\u4e3a",
    extra: {}
  },
  follow: {
    key: "follow",
    label: "\u5173\u6ce8\u884c\u4e3a",
    labelId: 400671,
    cardType: "follow",
    categoryPath: "\u6211\u7684\u6536\u85cf>\u6211\u7684\u6536\u85cf>\u5173\u6ce8\u884c\u4e3a",
    extra: {}
  },
  search: {
    key: "search",
    label: "\u641c\u7d22\u884c\u4e3a",
    labelId: 400675,
    cardType: "search",
    categoryPath: "\u6211\u7684\u6536\u85cf>\u6211\u7684\u6536\u85cf>\u641c\u7d22\u884c\u4e3a",
    extra: {}
  },
  praise: {
    key: "praise",
    label: "\u597d\u8bc4\u884c\u4e3a",
    labelId: 400679,
    cardType: "praise",
    categoryPath: "\u6211\u7684\u6536\u85cf>\u6211\u7684\u6536\u85cf>\u597d\u8bc4\u884c\u4e3a",
    extra: {}
  },
  share: {
    key: "share",
    label: "\u5206\u4eab\u884c\u4e3a",
    labelId: 400683,
    cardType: "share",
    categoryPath: "\u6211\u7684\u6536\u85cf>\u6211\u7684\u6536\u85cf>\u5206\u4eab\u884c\u4e3a",
    extra: {}
  },
  consult: {
    key: "consult",
    label: "\u54a8\u8be2\u884c\u4e3a",
    labelId: 402260,
    cardType: "consult",
    categoryPath: "\u6211\u7684\u6536\u85cf>\u6211\u7684\u6536\u85cf>\u54a8\u8be2\u884c\u4e3a",
    extra: {}
  },
  advertisement: {
    key: "advertisement",
    label: "\u5e7f\u544a\u884c\u4e3a",
    labelId: 400271,
    cardType: "advertisement",
    categoryPath: "\u6211\u7684\u6536\u85cf>\u6211\u7684\u6536\u85cf>\u5e7f\u544a\u884c\u4e3a",
    extra: {
      lineName: "\u641c\u7d22\u5feb\u8f66-\u666e\u901a\u8ba1\u5212",
      line: "80010020",
      behaviorType: "impression"
    }
  }
};

export const C_BEHAVIORS = Object.entries(BEHAVIOR_DEFS).map(([key, def]) => ({ key, label: def.label }));

const CAPTURE_FILES = {
  purchase: "catalog/payloads/behavior-purchase-capture.json",
  browse: "catalog/payloads/behavior-browse-capture.json",
  advertisement: "catalog/payloads/behavior-advertisement-capture.json",
  addCart: "catalog/payloads/behavior-addCart-capture.json",
  follow: "catalog/payloads/behavior-follow-capture.json",
  search: "catalog/payloads/behavior-search-capture.json",
  praise: "catalog/payloads/behavior-praise-capture.json",
  share: "catalog/payloads/behavior-share-capture.json",
  consult: "catalog/payloads/behavior-consult-capture.json"
};

export function resolveBehaviorKey(value) {
  const text = String(value || "").trim();
  if (BEHAVIOR_DEFS[text]) return text;
  const found = C_BEHAVIORS.find((item) => item.label === text);
  return found ? found.key : "";
}

// 规范化 SKU 列表：把用户输入的各种分隔符（英文逗号/中文逗号/空格/顿号/换行等）
// 统一成平台要求的格式 —— 单个字符串、中文逗号“，”分隔、去除空项。
// 平台提交样例：skuCode = "10125081041914，10127054621223"
export function normalizeSkuCodes(sku) {
  const text = String(sku || "").trim();
  if (!text) return "";
  const parts = text
    .split(/[,，、\s]+/)
    .map((item) => item.trim())
    .filter(Boolean);
  return [...new Set(parts)].join("，");
}

export function buildSingleBehaviorConfig({ behavior, name, sku, startDate, endDate }) {
  const key = resolveBehaviorKey(behavior);
  const def = BEHAVIOR_DEFS[key];
  if (!def) throw new Error("行为不支持：" + behavior);
  const skuStr = normalizeSkuCodes(sku);
  let condition = null;
  const capturePath = CAPTURE_FILES[key];
  if (capturePath && existsSync(capturePath)) {
    const capture = JSON.parse(readFileSync(capturePath, "utf8"));
    condition = JSON.parse(capture.parsed.condition);
  } else {
    condition = [
      {
        cardType: def.cardType,
        entityType: "behaviorV2",
        key: def.key,
        cardCode: def.labelId,
        labelId: def.labelId,
        cardTitle: def.label,
        categoryPath: def.categoryPath,
        screen: "all",
        quickAudienceDateRange: { startDate: "", endDate: "", range: 0, yesterday: false },
        dimension: 5,
        skuCode: skuStr,
        isRelativeTime: false,
        startDate,
        endDate,
        frequency: { operator: "nolimit", value: "" },
        price: { operator: "nolimit", value: "" },
        isValid: true,
        type: 2,
        name: def.label,
        displayDef: def.label + " 是 SKU " + skuStr + " 的人",
        ...def.extra
      }
    ];
  }
  const cards = [];
  const walk = (nodes) => {
    for (const node of nodes || []) {
      if (node.cardTitle) cards.push(node);
      if (Array.isArray(node.children)) walk(node.children);
    }
  };
  walk(condition);
  for (const card of cards) {
    card.dimension = 5;
    card.skuCode = skuStr;
    card.isRelativeTime = false;
    card.startDate = startDate;
    card.endDate = endDate;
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
    delete card.startRelativeDay;
    delete card.endRelativeDay;
  }
  const stamp = new Date();
  const suffix = String(stamp.getFullYear()).slice(2) + String(stamp.getMonth() + 1).padStart(2, "0") + String(stamp.getDate()).padStart(2, "0") + String(stamp.getHours()).padStart(2, "0") + String(stamp.getMinutes()).padStart(2, "0");
  return {
    name: String(name || "").trim() || ("C_" + def.label + "_" + suffix + "_" + Math.random().toString(36).slice(2, 6).toUpperCase()),
    scenario: "C",
    behavior: key,
    condition
  };
}
