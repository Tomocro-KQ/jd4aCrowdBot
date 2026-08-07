import fs from "node:fs";
import * as cards from "../src/lib/feishu/cards.mjs";
import * as batch from "../src/lib/jd/batch-template.mjs";
import * as dyn from "../src/lib/jd/dynamic-options.mjs";
import * as dict from "../src/lib/jd/dictionary-template.mjs";
import * as cmod from "../src/lib/jd/c-behaviors.mjs";
const service = fs.readFileSync("src/lib/feishu/service.mjs", "utf8");
const api = fs.readFileSync("src/lib/jd/audience-api.mjs", "utf8");

const cardExports = ["menuCard","estimateScenarioCard","scenarioFieldCard","behaviorSelectCard","cBehaviorFieldCard","batchParseCard","batchResultCard","instructionsCard","estimateResultCard"];
for (const k of cardExports) if (typeof cards[k] !== "function") throw new Error("MISSING_CARD " + k);
const batchExports = ["createBatchTemplateWorkbook","generateBatchTemplateFile","generateCTemplateFile","parseBatchTemplateBuffer","generateBatchResultFile"];
for (const k of batchExports) if (typeof batch[k] !== "function") throw new Error("MISSING_BATCH " + k);
const dynExports = ["fetchDynamicOptions","loadDynamicOptions","refreshFullDynamicOptions","resolveBrandCode","resolveAdLineCode","resolveCategoryCode"];
for (const k of dynExports) if (typeof dyn[k] !== "function") throw new Error("MISSING_DYN " + k);
if (typeof dict.generateDictionaryFile !== "function") throw new Error("MISSING_DICT");
if (cmod.C_BEHAVIORS.length !== 9) throw new Error("C_BEHAVIORS_COUNT");
for (const b of cmod.C_BEHAVIORS) {
  const c = cmod.buildSingleBehaviorConfig({ behavior: b.key, name: "C", sku: "10125081041914", startDate: "2024-12-13", endDate: "2024-12-25" });
  if (c.condition[0].skuCode !== "10125081041914") throw new Error("C_SKU " + b.key);
  if (Object.prototype.hasOwnProperty.call(c.condition[0], "brandName")) throw new Error("C_BRAND " + b.key);
}
const actions = ["scenario_c","download_template_c","start_batch_calculation","download_batch_result","rerun_batch"];
for (const a of actions) if (!service.includes(a)) throw new Error("MISSING_ACTION " + a);
if (!service.includes("c_behavior_")) throw new Error("MISSING_C_BEHAVIOR_PREFIX");
if (!service.includes("this.messenger?.updateCard")) throw new Error("NO_UPDATE_CARD");
if (api.includes("createCrowdFromConfig") && !api.includes("create disabled: estimate only")) throw new Error("CREATE_GUARD_MISSING");
const requiredFiles = [
  "examples/jd/estimate.business.a.json",
  "examples/jd/estimate.business.b.json",
  "catalog/payloads/behavior-purchase-capture.json",
  "catalog/payloads/behavior-browse-capture.json",
  "catalog/payloads/behavior-advertisement-capture.json",
  "catalog/payloads/behavior-addCart-capture.json",
  "catalog/payloads/behavior-follow-capture.json",
  "catalog/payloads/behavior-search-capture.json",
  "catalog/payloads/behavior-praise-capture.json",
  "catalog/payloads/behavior-share-capture.json",
  "catalog/payloads/behavior-consult-capture.json",
  "catalog/enums/business-fields.json",
  "catalog/enums/dynamic-options-full.json",
  "catalog/templates/C-purchase-20241213-20241225.xlsx"
];
for (const f of requiredFiles) if (!fs.existsSync(f)) throw new Error("MISSING_FILE " + f);
console.log("AUDIT_OK files=" + requiredFiles.length + " cBehaviors=" + cmod.C_BEHAVIORS.length);