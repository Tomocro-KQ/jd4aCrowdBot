import fs from "node:fs";
import { openNewPage, pageTargetUrl, CdpPage, sleep } from "../src/lib/jd/cdp-client.mjs";
const cdpUrl = "http://127.0.0.1:9222";
const CREATE_URL = "https://4a.jd.com/easyqr/audienceManagement/newAudienceSelectionInner/index.html";
let targetId = null, page = null, captured = null;
try {
  targetId = await openNewPage(cdpUrl, CREATE_URL);
  page = new CdpPage(pageTargetUrl(cdpUrl, targetId));
  await page.connect();
  await page.send("Runtime.enable"); await page.send("Page.enable"); await page.send("Network.enable"); await page.enableDom();
  await page.send("Network.setBlockedURLs", { urls: ["*unilabel/crowd/create*", "*unilabel/crowd/update*"] });
  page.addEventListener((msg) => { if (msg.method === "Network.requestWillBeSent") { const req = msg.params?.request || {}; if (req.url?.includes("/easyqr/api/unilabel/crowd/estimateCount") && req.postData) captured = req.postData; } });
  await sleep(8000);
  await page.clickText("\u6211\u7684\u6536\u85cf", 0);
  await sleep(2000);
  await page.clickText("\u8d2d\u4e70\u884c\u4e3a", 0);
  await sleep(4000);
  await page.evaluate(`(() => { const input=[...document.querySelectorAll('input')].find(el=>(el.placeholder||'').includes('SKU')); if(!input) return; const s=Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value').set; s.call(input, '10125081041914'); input.dispatchEvent(new Event('input',{bubbles:true})); input.dispatchEvent(new Event('change',{bubbles:true})); })()`);
  await sleep(1000);
  await page.evaluate(`(() => { const li=[...document.querySelectorAll('li')].find(el=>el.textContent.trim()==='\u81ea\u5b9a\u4e49'); if(li) li.click(); })()`);
  await sleep(1500);
  await page.evaluate(`(() => { const input=[...document.querySelectorAll('input')].find(el=>el.className==='ic-input'); if(!input) return; const s=Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value').set; s.call(input, '2024-12-13 \u81f3 2024-12-25'); input.dispatchEvent(new Event('input',{bubbles:true})); input.dispatchEvent(new Event('change',{bubbles:true})); input.dispatchEvent(new Event('blur',{bubbles:true})); })()`);
  await sleep(2000);
  await page.clickText("\u4eba\u7fa4\u8ba1\u7b97", 0);
  await sleep(6000);
  if (!captured) throw new Error("NO_CAPTURE");
  const parsed = JSON.parse(captured);
  const cond = JSON.parse(parsed.condition);
  const card = cond.find((n) => n.cardTitle) || cond[0];
  fs.writeFileSync("catalog/payloads/behavior-purchase-sku-capture.json", JSON.stringify({ capturedAt: new Date().toISOString(), postData: captured, parsed }, null, 2), "utf8");
  console.log("KEYS=" + Object.keys(card).join(","));
  console.log("HAS_BRAND=" + Object.prototype.hasOwnProperty.call(card, "brandName") + " SKU=" + card.skuCode + " DATE=" + card.startDate + "~" + card.endDate);
} finally {
  try { page?.close(); } catch {}
  if (targetId) await fetch(new URL("/json/close/" + targetId, cdpUrl)).catch(() => {});
}