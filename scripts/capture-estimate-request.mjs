import { openNewPage, pageTargetUrl } from "../src/lib/jd/cdp-client.mjs";
import { writeFile } from "node:fs/promises";

const cdpUrl = process.env.CDP_URL || "http://127.0.0.1:9222";
const CREATE_URL = "https://4a.jd.com/easyqr/audienceManagement/newAudienceSelectionInner/index.html";
const outputPath = process.argv[2] || "catalog/payloads/estimate-business-capture.json";
const timeoutMs = Number(process.env.CAPTURE_TIMEOUT_MS || 600000);
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function safeParse(text) {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

let targetId = null;
let ws = null;
try {
  targetId = await openNewPage(cdpUrl, CREATE_URL);
  ws = new WebSocket(pageTargetUrl(cdpUrl, targetId));
  let nextId = 1;
  const pending = new Map();
  let captured = null;

  function send(method, params = {}) {
    return new Promise((resolve, reject) => {
      const id = nextId++;
      pending.set(id, { resolve, reject });
      ws.send(JSON.stringify({ id, method, params }));
    });
  }

  await new Promise((resolve, reject) => {
    ws.onopen = resolve;
    ws.onerror = reject;
  });

  ws.onmessage = (event) => {
    const message = JSON.parse(event.data);
    if (message.id && pending.has(message.id)) {
      const p = pending.get(message.id);
      pending.delete(message.id);
      if (message.error) p.reject(new Error(message.error.message));
      else p.resolve(message.result);
      return;
    }
    if (message.method === "Network.requestWillBeSent") {
      const req = message.params?.request || {};
      if (req.url?.includes("/easyqr/api/unilabel/crowd/estimateCount") && req.postData) {
        captured = {
          url: req.url,
          method: req.method,
          postData: req.postData,
          headers: req.headers,
        };
      }
    }
  };

  await send("Runtime.enable");
  await send("Page.enable");
  await send("Network.enable");
  await send("Network.setBlockedURLs", {
    urls: ["*unilabel/crowd/create*", "*unilabel/crowd/update*"]
  });

  console.log("CAPTURE_READY " + targetId);
  const deadline = Date.now() + timeoutMs;
  while (!captured && Date.now() < deadline) {
    await sleep(500);
  }
  if (!captured) {
    throw new Error("Capture timeout: no estimateCount request received");
  }

  const output = {
    capturedAt: new Date().toISOString(),
    targetId,
    url: captured.url,
    method: captured.method,
    postData: captured.postData,
    parsed: safeParse(captured.postData),
    requestHeaders: captured.headers,
  };
  await writeFile(outputPath, JSON.stringify(output, null, 2), "utf8");
  console.log("CAPTURED " + outputPath);
} finally {
  try {
    ws?.close();
  } catch {}
  if (targetId) {
    await fetch(new URL("/json/close/" + targetId, cdpUrl)).catch(() => {});
  }
}