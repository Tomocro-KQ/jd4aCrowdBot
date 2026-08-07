import fs from "node:fs";
import { estimateBatch } from "../src/lib/jd/audience-api.mjs";

const base = JSON.parse(fs.readFileSync("examples/jd/estimate.business.a.json", "utf8"));
function clone(overrides) {
  const config = JSON.parse(JSON.stringify(base));
  const cards = [];
  const walk = (nodes) => { for (const n of nodes || []) { if (n.cardTitle) cards.push(n); if (Array.isArray(n.children)) walk(n.children); } };
  walk(config.condition);
  for (const card of cards) overrides(card);
  return config;
}

const variants = [
  { name: "A_deal_price", build: () => clone((card) => { if (card.cardType === "order") card.price = { operator: "dealBetween", value: "" }; }) },
  { name: "A_model_self", build: () => clone((card) => { if (card.cardType === "order") card.modelFlag = "self"; }) },
  { name: "A_trial_0", build: () => clone((card) => { if (card.cardType === "order") card.trialFlag = 0; }) },
  { name: "A_4A_appeal", build: () => clone((card) => { if (card.cardType === "layout") card.status = "appeal"; }) }
];
const calculations = variants.map((v) => ({ name: v.name, ...v.build() }));
const results = await estimateBatch({ cdpUrl: "http://127.0.0.1:9222", calculations, maxRetries: 0 });
for (const r of results) console.log(JSON.stringify({name:r.name, ok:r.ok, count:r.count, error:r.error||"", raw:r.raw||""}));