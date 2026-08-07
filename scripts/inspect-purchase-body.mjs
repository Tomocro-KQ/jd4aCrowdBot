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
  const search1 = await page.searchText("\u8d2d\u4e70\u884c\u4e3a");
  console.log("SEARCH1_COUNT=" + search1.resultCount);
  await page.clickText("\u8d2d\u4e70\u884c\u4e3a", 0);
  await sleep(5000);
  const search2 = await page.searchText("\u8d2d\u4e70\u884c\u4e3a");
  console.log("SEARCH2_COUNT=" + search2.resultCount);
  const body = await page.getBodyText().catch(() => "");
  console.log("BODY_LEN=" + body.length);
  for (const key of ["\u8d2d\u4e70\u884c\u4e3a", "\u54c1\u724c\u6574\u4f53", "\u7ef4\u5ea6", "\u65f6\u95f4", "\u9891\u6b21"]) {
    const idx = body.indexOf(key);
    console.log(key + "_IDX=" + idx);
    if (idx >= 0) console.log(body.slice(Math.max(0, idx - 200), idx + 400));
  }
} finally {
  try { page?.close(); } catch {}
  if (targetId) await fetch(new URL("/json/close/" + targetId, cdpUrl)).catch(() => {});
}