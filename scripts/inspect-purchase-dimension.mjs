import { openNewPage, pageTargetUrl, CdpPage, sleep } from "../src/lib/jd/cdp-client.mjs";
const cdpUrl = "http://127.0.0.1:9222";
const CREATE_URL = "https://4a.jd.com/easyqr/audienceManagement/newAudienceSelectionInner/index.html";
let targetId = null;
let page = null;
try {
  targetId = await openNewPage(cdpUrl, CREATE_URL);
  page = new CdpPage(pageTargetUrl(cdpUrl, targetId));
  await page.connect();
  await page.send("Runtime.enable");
  await page.send("Page.enable");
  await page.enableDom();
  await sleep(8000);
  await page.clickText("\u7528\u6237\u884c\u4e3a", 0);
  await sleep(2000);
  await page.clickText("\u8d2d\u4e70\u884c\u4e3a", 0);
  console.log("CLICKED_PURCHASE");
  await sleep(3000);
  const body = await page.getBodyText().catch(() => "");
  const idx = body.indexOf("\u54c1\u724c\u6574\u4f53");
  console.log("BRAND_IDX=" + idx);
  if (idx >= 0) console.log("SNIPPET=" + body.slice(Math.max(0, idx - 800), idx + 1500));
  const options = await page.evaluate(`(() => {
    const selects = [...document.querySelectorAll('select')].map((s, si) => ({ si, text: s.innerText, options: [...s.options].map((o) => ({ value: o.value, text: o.text })) }));
    const radios = [...document.querySelectorAll('input[type="radio"], input[type="checkbox"]')].map((el, idx) => {
      const label = el.closest('label')?.innerText || el.parentElement?.innerText || '';
      return { idx, value: el.value, text: label.trim().slice(0, 100) };
    });
    return JSON.stringify({ selects, radios });
  })()`).catch((e) => "OPTIONS_ERROR=" + e.message);
  console.log("OPTIONS=" + options);
} finally {
  try { page?.close(); } catch {}
  if (targetId) await fetch(new URL("/json/close/" + targetId, cdpUrl)).catch(() => {});
}