import fs from "node:fs";
import { openNewPage, pageTargetUrl, CdpPage, sleep } from "../src/lib/jd/cdp-client.mjs";
const cdpUrl = "http://127.0.0.1:9222";
const CREATE_URL = "https://4a.jd.com/easyqr/audienceManagement/newAudienceSelectionInner/index.html";
const sku = "10125081041914";
const output = "catalog/payloads/behavior-addCart-capture.json";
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
  await page.clickText("\u6211\u7684\u6536\u85cf", 0);
  await sleep(2000);
  await page.clickText("\u52a0\u8d2d\u884c\u4e3a", 0);
  await sleep(4000);
  await page.evaluate(`(() => { const input=[...document.querySelectorAll('input')].find(el=>(el.placeholder||'').includes('SKU')); if(!input) return; const s=Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value').set; s.call(input, ${JSON.stringify(sku)}); input.dispatchEvent(new Event('input',{bubbles:true})); input.dispatchEvent(new Event('change',{bubbles:true})); })()`);
  await sleep(1000);
  const timeResult = await page.evaluate(`(() => {
    const li=[...document.querySelectorAll('li')].find(el=>el.textContent.trim()==='\u81ea\u5b9a\u4e49');
    if(!li) return JSON.stringify({ok:false});
    li.click();
    return JSON.stringify({ok:true});
  })()`);
  console.log("SET_CUSTOM=" + timeResult);
  await sleep(1500);
  const dateResult = await page.evaluate(`(() => {
    const input=[...document.querySelectorAll('input')].find(el=>el.className==='ic-input');
    if(!input) return JSON.stringify({ok:false});
    const s=Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value').set;
    s.call(input, '2026-08-01 \u81f3 2026-08-06');
    input.dispatchEvent(new Event('input',{bubbles:true}));
    input.dispatchEvent(new Event('change',{bubbles:true}));
    input.dispatchEvent(new Event('blur',{bubbles:true}));
    return JSON.stringify({ok:true,value:input.value});
  })()`);
  console.log("SET_DATE=" + dateResult);
  await sleep(2000);
  await page.clickText("\u4eba\u7fa4\u8ba1\u7b97", 0);
  await sleep(6000);
  if (!captured) {
    const body = await page.getBodyText().catch(() => "");
    const idx = body.indexOf("\u52a0\u8d2d");
    console.log("NO_CAPTURE snippet=" + (idx >= 0 ? body.slice(idx, idx + 900) : body.slice(0, 900)));
    throw new Error("NO_ESTIMATE_CAPTURED");
  }
  fs.writeFileSync(output, JSON.stringify({ capturedAt: new Date().toISOString(), sku, postData: captured, parsed: JSON.parse(captured) }, null, 2), "utf8");
  console.log("CAPTURED " + output);
} finally {
  try { page?.close(); } catch {}
  if (targetId) await fetch(new URL("/json/close/" + targetId, cdpUrl)).catch(() => {});
}