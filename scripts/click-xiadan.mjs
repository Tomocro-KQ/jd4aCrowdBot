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
  await sleep(1500);
  await page.clickText("\u8d2d\u4e70\u884c\u4e3a", 0);
  await sleep(1500);
  const s1 = await page.searchText("\u4e0b\u5355");
  console.log("XIA_DAN_COUNT=" + s1.resultCount);
  try {
    await page.clickText("\u4e0b\u5355", 0);
    console.log("CLICKED_XIADAN");
  } catch (e) { console.log("XIADAN_ERROR=" + e.message); }
  await sleep(5000);
  const body = await page.getBodyText().catch(() => "");
  console.log("BODY_LEN=" + body.length);
  for (const key of ["\u54c1\u724c\u6574\u4f53", "\u7ef4\u5ea6", "\u8d2d\u4e70", "\u4e0b\u5355"]) {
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