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
  await page.clickText("\u6211\u7684\u6536\u85cf", 0);
  await sleep(2000);
  await page.clickText("\u8d2d\u4e70\u884c\u4e3a", 0);
  await sleep(4000);
  const before = await page.evaluate(`(() => {
    const out = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      const t = (node.textContent || '').trim();
      if (t === '\u56fa\u5b9a\u7ef4\u5ea6' || t === '\u5168\u90e8' || t.includes('SKU')) {
        let el = node.parentElement;
        const r = el?.getBoundingClientRect();
        if (r && r.width > 0 && r.height > 0) out.push({ text: t, cls: String(el.className || ''), html: el.outerHTML.slice(0, 1200) });
      }
    }
    return JSON.stringify(out, null, 2);
  })()`).catch((e) => "BEFORE_ERR:" + e.message);
  console.log("BEFORE=" + before);
  try {
    await page.clickText("\u56fa\u5b9a\u7ef4\u5ea6", 0);
    console.log("CLICKED_FIXED_DIM");
  } catch (e) { console.log("CLICK_FIXED_ERR=" + e.message); }
  await sleep(2500);
  const body = await page.getBodyText().catch(() => "");
  console.log("BODY_LEN=" + body.length);
  const idx = body.indexOf("\u7ef4\u5ea6\u7b5b\u9009");
  if (idx >= 0) console.log("BODY_SNIPPET=" + body.slice(idx, idx + 1400));
  const after = await page.evaluate(`(() => {
    const out = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      const t = (node.textContent || '').trim();
      if (t.includes('\u54c1\u724c') || t.includes('\u7c7b\u76ee') || t.includes('\u5e97\u94fa') || t.includes('SKU') || t.includes('\u5173\u952e\u8bcd')) {
        let el = node.parentElement;
        const r = el?.getBoundingClientRect();
        if (r && r.width > 0 && r.height > 0) out.push({ text: t.slice(0, 120), cls: String(el.className || '').slice(0, 160), html: el.outerHTML.slice(0, 1000) });
      }
    }
    return JSON.stringify(out.slice(0, 50), null, 2);
  })()`).catch((e) => "AFTER_ERR:" + e.message);
  console.log("AFTER=" + after);
} finally {
  try { page?.close(); } catch {}
  if (targetId) await fetch(new URL("/json/close/" + targetId, cdpUrl)).catch(() => {});
}