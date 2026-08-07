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
  const html = await page.evaluate(`(() => {
    const out = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      const t = (node.textContent || '').trim();
      if (t === '\u4e0b\u5355' || t === '\u8d2d\u4e70\u884c\u4e3a') {
        let el = node.parentElement;
        const r = el?.getBoundingClientRect();
        if (r && r.width > 0 && r.height > 0) out.push({ text: t, html: el.outerHTML.slice(0, 2000) });
      }
    }
    return JSON.stringify(out, null, 2);
  })()`).catch((e) => "ERR:" + e.message);
  console.log(html);
} finally {
  try { page?.close(); } catch {}
  if (targetId) await fetch(new URL("/json/close/" + targetId, cdpUrl)).catch(() => {});
}