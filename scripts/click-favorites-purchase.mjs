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
  try {
    await page.clickText("\u6211\u7684\u6536\u85cf", 0);
    console.log("CLICKED_FAVORITES");
  } catch (e) { console.log("FAV_ERROR=" + e.message); }
  await sleep(2500);
  const body1 = await page.getBodyText().catch(() => "");
  console.log("HAS_PURCHASE=" + body1.includes("\u8d2d\u4e70\u884c\u4e3a"));
  const search = await page.searchText("\u8d2d\u4e70\u884c\u4e3a");
  console.log("PURCHASE_COUNT=" + search.resultCount);
  try {
    await page.clickText("\u8d2d\u4e70\u884c\u4e3a", 0);
    console.log("CLICKED_PURCHASE");
  } catch (e) { console.log("PURCHASE_ERROR=" + e.message); }
  await sleep(5000);
  const body = await page.getBodyText().catch(() => "");
  console.log("BODY_LEN=" + body.length);
  for (const key of ["\u54c1\u724c\u6574\u4f53", "\u7ef4\u5ea6", "\u8d2d\u4e70\u884c\u4e3a", "\u65f6\u95f4", "\u9891\u6b21"]) {
    const idx = body.indexOf(key);
    console.log(key + "_IDX=" + idx);
    if (idx >= 0) console.log(body.slice(Math.max(0, idx - 300), idx + 800));
  }
  const selects = await page.evaluate(`(() => [...document.querySelectorAll('select')].map((s, i) => ({ i, text: s.innerText, options: [...s.options].map(o => ({value:o.value,text:o.text})) })))()`).catch((e) => "ERR:" + e.message);
  console.log("SELECTS=" + JSON.stringify(selects));
} finally {
  try { page?.close(); } catch {}
  if (targetId) await fetch(new URL("/json/close/" + targetId, cdpUrl)).catch(() => {});
}