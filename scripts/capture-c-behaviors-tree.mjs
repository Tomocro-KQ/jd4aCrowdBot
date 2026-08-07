import fs from "node:fs";
import { openNewPage, pageTargetUrl, CdpPage, sleep } from "../src/lib/jd/cdp-client.mjs";
const cdpUrl = "http://127.0.0.1:9222";
const CREATE_URL = "https://4a.jd.com/easyqr/audienceManagement/newAudienceSelectionInner/index.html";
const targets = [
  { label: "\u5173\u6ce8\u884c\u4e3a", key: "follow", sku: "10127054621223" },
  { label: "\u597d\u8bc4\u884c\u4e3a", key: "praise", sku: "10100882784800" },
  { label: "\u5206\u4eab\u884c\u4e3a", key: "share", sku: "10075487175672" },
  { label: "\u54a8\u8be2\u884c\u4e3a", key: "consult", sku: "10128650212419" }
];
for (let idx = 0; idx < targets.length; idx += 1) {
  const target = targets[idx];
  let targetId = null;
  let page = null;
  let captured = null;
  try {
    targetId = await openNewPage(cdpUrl, CREATE_URL);
    page = new CdpPage(pageTargetUrl(cdpUrl, targetId));
    await page.connect();
    await page.send("Runtime.enable"); await page.send("Page.enable"); await page.send("Network.enable"); await page.enableDom();
    await page.send("Network.setBlockedURLs", { urls: ["*unilabel/crowd/create*", "*unilabel/crowd/update*"] });
    page.addEventListener((msg) => {
      if (msg.method === "Network.requestWillBeSent") {
        const req = msg.params?.request || {};
        if (req.url?.includes("/easyqr/api/unilabel/crowd/estimateCount") && req.postData) captured = req.postData;
      }
    });
    await sleep(8000);
    await page.clickText("\u7528\u6237\u884c\u4e3a", 0);
    await sleep(2000);
    await page.clickText("\u6838\u5fc3\u884c\u4e3a", 0);
    await sleep(2000);
    const search = await page.searchText(target.label);
    console.log(target.key + " count=" + search.resultCount);
    await page.clickText(target.label, 0);
    await sleep(4000);
    const skuSet = await page.evaluate(`(() => { const input=[...document.querySelectorAll('input')].find(el=>(el.placeholder||'').includes('SKU')); if(!input) return JSON.stringify({ok:false}); const s=Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value').set; s.call(input, ${JSON.stringify(target.sku)}); input.dispatchEvent(new Event('input',{bubbles:true})); input.dispatchEvent(new Event('change',{bubbles:true})); return JSON.stringify({ok:true}); })()`);
    await sleep(1000);
    await page.evaluate(`(() => { const li=[...document.querySelectorAll('li')].find(el=>el.textContent.trim()==='\u81ea\u5b9a\u4e49'); if(li) li.click(); })()`);
    await sleep(1500);
    await page.evaluate(`(() => { const input=[...document.querySelectorAll('input')].find(el=>el.className==='ic-input'); if(!input) return; const s=Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value').set; s.call(input, '2026-08-01 \u81f3 2026-08-06'); input.dispatchEvent(new Event('input',{bubbles:true})); input.dispatchEvent(new Event('change',{bubbles:true})); input.dispatchEvent(new Event('blur',{bubbles:true})); })()`);
    await sleep(2000);
    await page.clickText("\u4eba\u7fa4\u8ba1\u7b97", 0);
    await sleep(6000);
    if (!captured) {
      console.log("FAIL_NO_CAPTURE " + target.key + " skuSet=" + skuSet);
      const body = await page.getBodyText().catch(() => "");
      console.log(body.slice(0, 1200));
      continue;
    }
    fs.writeFileSync("catalog/payloads/behavior-" + target.key + "-capture.json", JSON.stringify({ capturedAt: new Date().toISOString(), sku: target.sku, postData: captured, parsed: JSON.parse(captured) }, null, 2), "utf8");
    console.log("CAPTURED " + target.key);
  } catch (error) {
    console.log("ERROR " + target.key + " " + error.message);
  } finally {
    try { page?.close(); } catch {}
    if (targetId) await fetch(new URL("/json/close/" + targetId, cdpUrl)).catch(() => {});
  }
  if (idx < targets.length - 1) await sleep(20000);
}
console.log("ALL_DONE");