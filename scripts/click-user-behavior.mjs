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
    await page.clickText("\u7528\u6237\u884c\u4e3a", 0);
    console.log("CLICKED_CATEGORY");
  } catch (error) {
    console.log("CATEGORY_ERROR=" + error.message);
  }
  await sleep(3000);
  const body = await page.getBodyText().catch(() => "");
  console.log("HAS_PURCHASE=" + body.includes("\u8d2d\u4e70\u884c\u4e3a"));
  const idx = body.indexOf("\u8d2d\u4e70\u884c\u4e3a");
  console.log("PURCHASE_IDX=" + idx);
  if (idx >= 0) console.log("SNIPPET=" + body.slice(Math.max(0, idx - 300), idx + 600));
} finally {
  try { page?.close(); } catch {}
  if (targetId) await fetch(new URL("/json/close/" + targetId, cdpUrl)).catch(() => {});
}