import fs from "node:fs";
import { sleep } from "../src/lib/jd/cdp-client.mjs";
import { estimateBatch } from "../src/lib/jd/audience-api.mjs";
await sleep(60000);
const base = JSON.parse(fs.readFileSync("examples/jd/estimate.business.a.json", "utf8"));
const config = JSON.parse(JSON.stringify(base));
const cards = [];
const walk = (nodes) => { for (const n of nodes || []) { if (n.cardTitle) cards.push(n); if (Array.isArray(n.children)) walk(n.children); } };
walk(config.condition);
for (const card of cards) {
  if (card.cardType === "order") { card.price = { operator: "dealBetween", value: "" }; card.modelFlag = "self"; card.trialFlag = 0; }
  if (card.cardType === "layout") card.status = "appeal";
}
config.name = "A_组合验证";
const results = await estimateBatch({ cdpUrl: "http://127.0.0.1:9222", calculations: [config], maxRetries: 0 });
for (const r of results) console.log(JSON.stringify({name:r.name, ok:r.ok, count:r.count, error:r.error||"", raw:r.raw||""}));