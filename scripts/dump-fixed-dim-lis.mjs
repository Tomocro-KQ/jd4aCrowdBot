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
  const data = await page.evaluate(`(() => {
    const wrap = [...document.querySelectorAll('.fixed-dimension-wrap')][0];
    if (!wrap) return 'NO_WRAP';
    const lists = [...wrap.querySelectorAll('ul')].map((ul, i) => ({
      i,
      html: ul.outerHTML.slice(0, 4000),
      lis: [...ul.querySelectorAll('li')].map((li, j) => ({
        j,
        text: (li.innerText || '').trim().slice(0, 80),
        html: li.outerHTML.slice(0, 800),
        dataset: { ...li.dataset },
        attrs: [...li.attributes].map(a => [a.name, a.value])
      }))
    }));
    return JSON.stringify(lists, null, 2);
  })()`).catch((e) => "ERR:" + e.message);
  console.log(data);
} finally {
  try { page?.close(); } catch {}
  if (targetId) await fetch(new URL("/json/close/" + targetId, cdpUrl)).catch(() => {});
}