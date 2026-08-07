import { openNewPage, pageTargetUrl, CdpPage, sleep } from "../src/lib/jd/cdp-client.mjs";
import { writeFile } from "node:fs/promises";

const cdpUrl = "http://127.0.0.1:9222";
const CREATE_URL = "https://4a.jd.com/easyqr/audienceManagement/newAudienceSelectionInner/index.html";
const outputPath = "catalog/payloads/dynamic-options-capture.json";

let targetId = null;
let page = null;
const requests = new Map();
const captured = [];

try {
  targetId = await openNewPage(cdpUrl, CREATE_URL);
  page = new CdpPage(pageTargetUrl(cdpUrl, targetId));
  await page.connect();
  await page.send("Runtime.enable");
  await page.send("Page.enable");
  await page.send("Network.enable");
  await page.enableDom();
  await page.send("Network.setBlockedURLs", { urls: ["*unilabel/crowd/create*", "*unilabel/crowd/update*"] });

  page.addEventListener((msg) => {
    if (msg.method === "Network.requestWillBeSent") {
      const req = msg.params?.request || {};
      if (req.url?.includes("/api/") && !req.url.includes(".js") && !req.url.includes(".css") && !req.url.includes(".png") && !req.url.includes(".woff")) {
        requests.set(msg.params.requestId, { url: req.url, method: req.method, postData: req.postData || "", headers: req.headers });
      }
    }
    if (msg.method === "Network.responseReceived") {
      const req = requests.get(msg.params?.requestId);
      if (req) req.status = msg.params?.response?.status;
    }
  });

  await sleep(8000);
  await page.clickText("\u6211\u7684\u6536\u85cf", 0);
  await sleep(2000);
  await page.clickText("\u8d2d\u4e70\u884c\u4e3a", 0);
  await sleep(5000);
  await page.clickText("\u5e7f\u544a\u884c\u4e3a", 0);
  await sleep(5000);
  await page.clickText("4A\u5206\u5e03", 0);
  await sleep(5000);

  for (const [requestId, req] of requests) {
    try {
      const body = await page.send("Network.getResponseBody", { requestId });
      req.responseBody = body.body || "";
      req.base64 = Boolean(body.base64Encoded);
    } catch {}
    captured.push(req);
  }

  await writeFile(outputPath, JSON.stringify(captured, null, 2), "utf8");
  console.log("CAPTURED_DYNAMIC=" + captured.length);
  for (const item of captured) console.log(item.method + " " + item.url);
} finally {
  try { page?.close(); } catch {}
  if (targetId) await fetch(new URL("/json/close/" + targetId, cdpUrl)).catch(() => {});
}