import fs from "node:fs";
import { sleep } from "../src/lib/jd/cdp-client.mjs";
import { estimateBatch } from "../src/lib/jd/audience-api.mjs";
const base = JSON.parse(fs.readFileSync("examples/jd/estimate.business.a.json", "utf8"));
function build(name, override) {
  const config = JSON.parse(JSON.stringify(base)); config.name = name;
  const cards = []; const walk = (nodes) => { for (const n of nodes || []) { if (n.cardTitle) cards.push(n); if (Array.isArray(n.children)) walk(n.children); } }; walk(config.condition);
  for (const card of cards) override(card);
  return config;
}
const variants = [
  build("A_无4A", (card) => { if (card.cardType === "layout") card.isValid = false; }),
  build("A_山姆", (card) => { if (card.cardType !== "layout") { card.brandName = "\u5c71\u59c6\u4f1a\u5458\u5546\u54c1\u5b98\u65b9\u65d7\u8230\u5e97"; card.brandCode = "1000598847"; } }),
  build("A_365天", (card) => { card.startRelativeDay = 365; card.endRelativeDay = 1; })
];
const results = [];
for (let i = 0; i < variants.length; i += 1) {
  if (i > 0) await sleep(30000);
  const batch = await estimateBatch({ cdpUrl: "http://127.0.0.1:9222", calculations: [variants[i]], maxRetries: 0 });
  results.push(batch[0]);
  console.log(JSON.stringify({name:batch[0].name, ok:batch[0].ok, count:batch[0].count, error:batch[0].error||"", raw:batch[0].raw||""}));
}
console.log("ALL_DONE");