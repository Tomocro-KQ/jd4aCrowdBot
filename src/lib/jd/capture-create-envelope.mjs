import { CdpPage, openNewPage, pageTargetUrl, sleep } from "./cdp-client.mjs";

export async function captureCreateEnvelope({
  cdpUrl,
  externalCrowdId,
  newName,
}) {
  const copyUrl = `https://4a.jd.com/easyqr/audienceManagement/newAudienceSelectionInner/index.html?status=copy&audienceId=${externalCrowdId}`;
  const targetId = await openNewPage(cdpUrl, copyUrl);
  const page = new CdpPage(pageTargetUrl(cdpUrl, targetId));
  await page.connect();
  await page.send("Runtime.enable");
  await page.enableDom();
  await page.send("Network.enable");

  const captured = new Map();
  page.addEventListener((message) => {
    if (
      message.method === "Network.requestWillBeSent" &&
      message.params.request.url.includes("/unilabel/crowd/create")
    ) {
      captured.set(message.params.requestId, message.params.request);
    }
  });

  try {
    for (let i = 0; i < 60; i += 1) {
      const body = await page.getBodyText().catch(() => "");
      if (body.includes("\u4eba\u7fa4\u8ba1\u7b97") || body.includes("\u751f\u6210\u4eba\u7fa4")) break;
      await sleep(1000);
    }
    await sleep(12000);
    await page.clickText("\u751f\u6210\u4eba\u7fa4");
    for (let i = 0; i < 15; i += 1) {
      const body = await page.getBodyText().catch(() => "");
      if (body.includes("\u4eba\u7fa4\u540d\u79f0")) break;
      await sleep(1000);
    }
    await page.setInputByRect({ x: 434, w: 488, value: newName });
    await page.send("Network.setBlockedURLs", {
      urls: ["*unilabel/crowd/create*", "*unilabel/crowd/update*"],
    });
    await sleep(500);
    await page.clickText("\u786e\u5b9a");
    await sleep(6000);

    if (!captured.size) {
      throw new Error("create request not captured");
    }
    const request = captured.values().next().value;
    const body = JSON.parse(request.postData);
    return {
      headers: request.headers,
      body,
      sourceTag: body.sourceTag,
    };
  } finally {
    page.close();
    await fetch(new URL(`/json/close/${targetId}`, cdpUrl)).catch(() => {});
  }
}
