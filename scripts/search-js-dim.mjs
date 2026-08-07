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
  await sleep(10000);
  const result = await page.evaluate(`(async () => {
    const resources = performance.getEntriesByType('resource')
      .map(e => e.name)
      .filter(u => u.includes('.js') || u.includes('chunk') || u.includes('webpack'));
    const keys = ['\u54c1\u724c\u6574\u4f53', '\u5e97\u94fa\u5185\u5546\u54c1', '\u5173\u952e\u8bcd\u4e09\u7ea7\u7c7b\u76ee', '\u54c1\u724c\u4e09\u7ea7\u7c7b\u76ee'];
    const out = [];
    for (const url of resources.slice(0, 80)) {
      try {
        const text = await (await fetch(url)).text();
        for (const key of keys) {
          const idx = text.indexOf(key);
          if (idx >= 0) {
            out.push({ url, key, snippet: text.slice(Math.max(0, idx - 500), idx + 500) });
          }
        }
      } catch {}
    }
    return JSON.stringify(out.slice(0, 20), null, 2);
  })()`).catch((e) => "ERR:" + e.message);
  console.log(result);
} finally {
  try { page?.close(); } catch {}
  if (targetId) await fetch(new URL("/json/close/" + targetId, cdpUrl)).catch(() => {});
}