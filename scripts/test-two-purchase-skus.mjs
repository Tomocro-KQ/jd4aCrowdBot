import { sleep } from "../src/lib/jd/cdp-client.mjs";
import { buildSingleBehaviorConfig } from "../src/lib/jd/c-behaviors.mjs";
import { estimateBatch } from "../src/lib/jd/audience-api.mjs";
for (const [i, sku] of ["10125081041914", "10127054621223"].entries()) {
  const c = buildSingleBehaviorConfig({ behavior: "purchase", name: "C_" + sku, sku, startDate: "2024-12-13", endDate: "2024-12-25" });
  const r = await estimateBatch({ cdpUrl: "http://127.0.0.1:9222", calculations: [c], maxRetries: 0 });
  console.log(JSON.stringify({ sku, ok: r[0].ok, count: r[0].count, error: r[0].error || "", hasBrand: Object.prototype.hasOwnProperty.call(r[0].raw ? JSON.parse(JSON.parse(r[0].raw).condition ? "{}" : "{}") : {}, "brandName") }));
  if (i === 0) await sleep(30000);
}