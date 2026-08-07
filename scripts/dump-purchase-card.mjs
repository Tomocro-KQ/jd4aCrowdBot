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
  const html = await page.evaluate(`(() => {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      const t = (node.textContent || '').trim();
      if (t === '\u7ef4\u5ea6\u7b5b\u9009') {
        let el = node.parentElement;
        for (let i = 0; i < 8 && el; i++) {
          const r = el.getBoundingClientRect();
          if (r.width > 0 && r.height > 0 && el.innerText && el.innerText.includes('\u56fa\u5b9a\u7ef4\u5ea6')) {
            return JSON.stringify({ level: i, cls: el.className || '', html: el.outerHTML.slice(0, 6000) }, null, 2);
          }
          el = el.parentElement;
        }
      }
    }
    return 'NOT_FOUND';
  })()`).catch((e) => "ERR:" + e.message);
  console.log(html);
} finally {
  try { page?.close(); } catch {}
  if (targetId) await fetch(new URL("/json/close/" + targetId, cdpUrl)).catch(() => {});
}