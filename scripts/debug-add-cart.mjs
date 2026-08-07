import { openNewPage, pageTargetUrl, CdpPage, sleep } from "../src/lib/jd/cdp-client.mjs";
const cdpUrl = "http://127.0.0.1:9222";
const CREATE_URL = "https://4a.jd.com/easyqr/audienceManagement/newAudienceSelectionInner/index.html";
let targetId = null;
let page = null;
try {
  targetId = await openNewPage(cdpUrl, CREATE_URL);
  page = new CdpPage(pageTargetUrl(cdpUrl, targetId));
  await page.connect();
  await page.send("Runtime.enable"); await page.send("Page.enable"); await page.enableDom();
  await sleep(8000);
  await page.clickText("\u6211\u7684\u6536\u85cf", 0);
  await sleep(2000);
  await page.clickText("\u52a0\u8d2d\u884c\u4e3a", 0);
  await sleep(4000);
  const setResult = await page.evaluate(`(() => { const input=[...document.querySelectorAll('input')].find(el=>(el.placeholder||'').includes('SKU')); if(!input) return 'NO'; const s=Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value').set; s.call(input,'123456'); input.dispatchEvent(new Event('input',{bubbles:true})); input.dispatchEvent(new Event('change',{bubbles:true})); return input.value; })()`);
  console.log("SET=" + setResult);
  await sleep(1500);
  await page.clickText("\u4eba\u7fa4\u8ba1\u7b97", 0);
  await sleep(4000);
  const body = await page.getBodyText().catch(() => "");
  console.log("BODY_LEN=" + body.length);
  for (const key of ["\u4eba\u7fa4\u8ba1\u7b97", "\u53c2\u6570\u914d\u7f6e", "\u9884\u6d4b", "\u786e\u5b9a", "\u52a0\u8d2d"]) {
    const idx = body.indexOf(key);
    console.log(key + " idx=" + idx);
    if (idx >= 0) console.log(body.slice(Math.max(0, idx - 200), idx + 500));
  }
} finally {
  try { page?.close(); } catch {}
  if (targetId) await fetch(new URL("/json/close/" + targetId, cdpUrl)).catch(() => {});
}