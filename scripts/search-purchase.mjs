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
  const setResult = await page.evaluate(`(() => {
    const input = [...document.querySelectorAll('input')].find((el) => (el.placeholder || '').includes('\u8f93\u5165\u6807\u7b7e\u5173\u952e\u5b57'));
    if (!input) return JSON.stringify({ ok: false });
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
    setter.call(input, '\u8d2d\u4e70\u884c\u4e3a');
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
    return JSON.stringify({ ok: true, value: input.value });
  })()`);
  console.log("SET=" + setResult);
  await sleep(4000);
  const body = await page.getBodyText().catch((e) => "ERR:" + e.message);
  console.log("BODY_LEN=" + body.length);
  console.log("HAS_PURCHASE=" + body.includes("\u8d2d\u4e70\u884c\u4e3a"));
  console.log(body.slice(0, 1500));
  try {
    await page.clickText("\u8d2d\u4e70\u884c\u4e3a", 0);
    console.log("CLICKED");
  } catch (error) {
    console.log("CLICK_ERROR=" + error.message);
  }
  await sleep(3000);
  const text2 = await page.getBodyText().catch(() => "");
  const idx = text2.indexOf("\u54c1\u724c\u6574\u4f53");
  console.log("BRAND_IDX=" + idx);
  if (idx >= 0) console.log("SNIPPET=" + text2.slice(Math.max(0, idx - 500), idx + 1000));
} finally {
  try { page?.close(); } catch {}
  if (targetId) await fetch(new URL("/json/close/" + targetId, cdpUrl)).catch(() => {});
}