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
  const body = await page.getBodyText().catch(() => "");
  console.log("BODY_HAS_CALC=" + body.includes("\u4eba\u7fa4\u8ba1\u7b97"));
  console.log("BODY_LEN=" + body.length);
  try {
    await page.clickText("\u8d2d\u4e70\u884c\u4e3a", 0);
    console.log("CLICKED_PURCHASE");
  } catch (error) {
    console.log("CLICK_ERROR=" + error.message);
  }
  await sleep(3000);
  const result = await page.evaluate(`(() => {
    const text = document.body.innerText;
    const idx = text.indexOf("\u54c1\u724c\u6574\u4f53");
    return JSON.stringify({ idx, snippet: idx >= 0 ? text.slice(Math.max(0, idx - 600), idx + 1000) : "" });
  })()`).catch((e) => "EVAL_ERROR=" + e.message);
  console.log("SNIPPET=" + result);
  const html = await page.evaluate(`(() => {
    const out = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      const t = node.textContent || "";
      if (t.includes("\u54c1\u724c\u6574\u4f53") || t.includes("\u54c1\u724c*\u4e09\u7ea7\u7c7b\u76ee") || t.includes("\u5e97\u94fa\u5185\u5546\u54c1")) {
        let el = node.parentElement;
        const r = el?.getBoundingClientRect();
        if (r && r.width > 0 && r.height > 0) out.push(el.outerHTML.slice(0, 1200));
      }
    }
    return JSON.stringify(out.slice(0, 20));
  })()`).catch((e) => "HTML_ERROR=" + e.message);
  console.log("HTML=" + html);
} finally {
  try { page?.close(); } catch {}
  if (targetId) await fetch(new URL("/json/close/" + targetId, cdpUrl)).catch(() => {});
}