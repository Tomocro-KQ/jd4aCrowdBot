import {
  CdpPage,
  captureResponseBody,
  connectToJdPage,
  openNewPage,
  pageTargetUrl,
  sleep,
} from "./cdp-client.mjs";
import { createHmac, randomBytes } from "node:crypto";
import { readFile } from "node:fs/promises";

const AUDIENCE_LIST_PATH =
  "/datamill/api/growthStrategy/audienceManagement/audienceListNewV2";
const CREATE_PAGE_URL =
  "https://4a.jd.com/easyqr/audienceManagement/newAudienceSelectionInner/index.html";
const SOURCE_TAG_KEY = "VGhhbmsgeW91LCBJIGtub3cgdGhpcyBpcyBub3Qgc2FmZQ==";

let lastEstimateAt = 0;
let rateLimitCooldownUntil = 0;
const RATE_LIMIT_COOLDOWN_MS = 30000;

async function waitForEstimateSlot() {
  const now = Date.now();
  if (now < rateLimitCooldownUntil) await sleep(rateLimitCooldownUntil - now);
  lastEstimateAt = Date.now();
}

function formatDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function buildListUrl({ name = "", status = "-1", audienceType = "all", timeFilter = "all" } = {}) {
  const now = new Date();
  const start = new Date(now);
  start.setFullYear(start.getFullYear() - 2);
  const url = new URL(AUDIENCE_LIST_PATH, "https://4a.jd.com");
  url.searchParams.set("name", name);
  url.searchParams.set("status", status);
  url.searchParams.set("audienceType", audienceType);
  url.searchParams.set("timeFilter", timeFilter);
  url.searchParams.set("startDate", formatDate(start));
  url.searchParams.set("endDate", formatDate(now));
  url.searchParams.set("pageNum", "0");
  url.searchParams.set("pageSize", "10");
  return url.toString();
}

async function fetchListRows({ cdpUrl, name }) {
  let page = null;
  let openedTargetId = null;
  try {
    page = await connectToJdPage(cdpUrl);
  } catch {
    openedTargetId = await openNewPage(
      cdpUrl,
      "https://4a.jd.com/dmPage/audienceManagement/audienceList",
    );
    await sleep(5000);
    page = await connectToJdPage(cdpUrl);
  }
  try {
    const url = buildListUrl({ name });
    const result = await page.evaluate(
      `(async () => {
        const response = await fetch(${JSON.stringify(url)}, {
          credentials: 'include',
          headers: { 'SITE': 'DATA_MILL', 'accept': 'application/json' }
        });
        const payload = await response.json();
        return JSON.stringify({ status: response.status, payload });
      })()`,
    );
    const parsed = JSON.parse(result);
    if (parsed.status !== 200) {
      throw new Error(`list API HTTP ${parsed.status}`);
    }
    return Array.isArray(parsed.payload?.result?.data)
      ? parsed.payload.result.data
      : [];
  } finally {
    page.close();
    if (openedTargetId) {
      await fetch(new URL(`/json/close/${openedTargetId}`, cdpUrl)).catch(() => {});
    }
  }
}

export async function listCrowds({ cdpUrl, name = "" } = {}) {
  return fetchListRows({ cdpUrl, name });
}

export async function findCrowdByName({ cdpUrl, name }) {
  const rows = await fetchListRows({ cdpUrl, name });
  return rows.find((row) => String(row.name).trim() === String(name).trim()) || null;
}

export async function fetchCrowdDetailByExternalId({ cdpUrl, externalCrowdId }) {
  const copyUrl = `https://4a.jd.com/easyqr/audienceManagement/newAudienceSelectionInner/index.html?status=copy&audienceId=${externalCrowdId}`;
  const targetId = await openNewPage(cdpUrl, copyUrl);
  try {
    const captured = await captureResponseBody({
      cdpUrl,
      targetId,
      urlPattern: "getCrowdDetail",
      reload: true,
      timeoutMs: 30000,
    });
    const payload = JSON.parse(captured.body);
    if (!payload?.data) throw new Error("crowd detail missing data");
    return payload.data;
  } finally {
    await fetch(new URL(`/json/close/${targetId}`, cdpUrl)).catch(() => {});
  }
}

export async function waitForCrowdResult({
  cdpUrl,
  name,
  timeoutMs = 180000,
  intervalMs = 5000,
}) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const row = await findCrowdByName({ cdpUrl, name });
    if (row) {
      const status = Number(row.status);
      if (status === 0 || status === 2) {
        return row;
      }
    }
    await sleep(intervalMs);
  }
  throw new Error(`Timeout waiting for crowd: ${name}`);
}

async function waitForPageReady(page, text, timeoutMs = 60000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const body = await page.getBodyText().catch(() => "");
    if (body.includes(text)) return;
    await sleep(1000);
  }
  throw new Error(`Page ready timeout: ${text}`);
}


async function waitForText(page, text, timeoutMs = 15000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const search = await page.searchText(text);
    if ((search.resultCount || 0) > 0) return;
    await sleep(500);
  }
  throw new Error(`Text not found: ${text}`);
}

async function waitForBodyText(page, text, timeoutMs = 30000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const body = await page.getBodyText().catch(() => "");
    if (body.includes(text)) return;
    await sleep(500);
  }
  throw new Error(`Body text not found: ${text}`);
}

async function getSelectedCount(page) {
  const body = await page.getBodyText().catch(() => "");
  const match = body.match(/\u5df2\u9009(\d+)\/30/);
  return match ? Number(match[1]) : 0;
}

async function waitForSelectedCount(page, minCount, timeoutMs = 20000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const count = await getSelectedCount(page);
    if (count >= minCount) return count;
    await sleep(500);
  }
  throw new Error(`Selected count timeout: expected >= ${minCount}`);
}


async function waitForSearchReady(page, searchText, labelText, timeoutMs = 60000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    await page.setInputByRect({ x: 92, w: 287, value: searchText });
    await sleep(1200);
    const current = await page.getInputValue({ x: 92, w: 287 });
    if (current === searchText) {
      const search = await page.searchText(labelText);
      if ((search.resultCount || 0) > 0) return;
    }
    await page.setInputByRect({ x: 92, w: 287, value: '' });
    await sleep(500);
  }
  throw new Error(`Search input not ready: ${labelText}`);
}


async function closeLabelCard(page) {
  await page.evaluate(`(() => {
    const walk = (root) => {
      for (const el of root.querySelectorAll('[class*="jmtd-modal-delete-icon"]')) {
        const r = el.getBoundingClientRect();
        if (r.width > 0 && r.height > 0) {
          el.click();
          return true;
        }
        if (el.shadowRoot && walk(el.shadowRoot)) return true;
      }
      return false;
    };
    return JSON.stringify({ clicked: walk(document) });
  })()`);
}


async function getSelectedValuesForLabel(page, labelName) {
  const body = await page.getBodyText().catch(() => "");
  const marker = labelName + " \u662f ";
  const idx = body.indexOf(marker);
  if (idx < 0) return [];
  const lineEnd = body.indexOf("\n", idx);
  const line = body.slice(idx + marker.length, lineEnd < 0 ? undefined : lineEnd);
  return line.split(",").flatMap((item) => item.split("，")).map((item) => item.trim()).filter(Boolean);
}


async function buildFinalName(rawName) {
  const now = new Date();
  const stamp = `${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}${String(now.getHours()).padStart(2, "0")}${String(now.getMinutes()).padStart(2, "0")}`;
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `${rawName}_${stamp}_${rand}`.slice(0, 40);
}

async function loadLabelCatalog() {
  return JSON.parse(await readFile("catalog/labels/all-labels.json", "utf8"));
}

export async function buildConditionFromConfig(config) {
  const catalog = await loadLabelCatalog();
  const condition = [];
  let lastWasOperator = false;
  for (const item of config.labels || []) {
    if (item.operator) {
      const opMap = {
        AND: { type: 1, name: "\u4ea4", calcType: "AND" },
        OR: { type: 1, name: "\u5e76", calcType: "OR" },
        NOT: { type: 1, name: "\u5dee", calcType: "NOT" },
        EXCLUDE: { type: 1, name: "\u5dee", calcType: "NOT" },
      };
      const op = opMap[String(item.operator).toUpperCase()];
      if (op) condition.push(op);
      lastWasOperator = true;
      continue;
    }
    if (condition.length > 0 && !lastWasOperator) {
      condition.push({ type: 1, name: "\u4ea4", calcType: "AND" });
    }
    if (item.cardType === "search") {
      condition.push({
        key: "search",
        entityType: "behaviorV2",
        cardTitle: "\u641c\u7d22\u884c\u4e3a",
        cardCode: 400675,
        labelId: 400675,
        categoryPath: "\u7528\u6237\u884c\u4e3a>\u6838\u5fc3\u884c\u4e3a>\u641c\u7d22\u884c\u4e3a",
        endDate: item.endDate,
        cardType: "search",
        frequency: item.frequency || { operator: "nolimit" },
        startDate: item.startDate,
        displayDef: item.displayDef || "",
        isRelativeTime: false,
        screen: "all",
        quickAudienceDateRange: {
          startDate: "",
          endDate: "",
          range: 0,
          yesterday: false,
        },
        dimension: 8,
        keyWord: item.keyWord,
        isValid: true,
        type: 2,
        name: "\u641c\u7d22\u884c\u4e3a",
      });
      lastWasOperator = false;
      continue;
    }
    const label = catalog.find((l) =>
      item.labelId ? l.labelId === item.labelId : l.name === item.label,
    );
    if (!label) throw new Error(`Label not found in catalog: ${item.label || item.labelId}`);
    const selected = (item.values || []).map((name) => {
      const value = label.values.find((v) => v.name === name);
      if (!value) throw new Error(`Value not found: ${label.name} / ${name}`);
      return { code: value.code, name: value.name };
    });
    if (!selected.length) throw new Error(`No values configured for ${label.name}`);
    const names = selected.map((v) => v.name);
    const codes = selected.map((v) => v.code);
    condition.push({
      cardType: "YxCard",
      categoryPath: label.themePathName || label.groupPath,
      cardCode: label.labelId,
      cardTitle: label.name,
      value: selected,
      dimValue: codes,
      valueDesc: names.join(","),
      displayDef: `${label.name} \u662f ${names.join(",")}`,
      labelCode: label.labelId,
      labelId: label.labelId,
      labelMetaType: 0,
      labelType: label.labelTypeName || "\u679a\u4e3e\u578b",
      name: label.name,
      nameEn: label.code,
      entityType: label.entityType || "normal",
      type: 2,
      isValid: true,
    });
    lastWasOperator = false;
  }
  return condition;
}

async function buildApiCreateBody(config) {
  const finalName = config.name || await buildFinalName(config.name || "estimate");
  let conditionSource = [];
  if (config.labels?.length) {
    conditionSource = await buildConditionFromConfig(config);
  } else if (Array.isArray(config.condition)) {
    conditionSource = config.condition;
  } else if (config.payloadTemplate) {
    const template = JSON.parse(await readFile(config.payloadTemplate, "utf8"));
    conditionSource = template.condition || [];
  } else {
    const template = JSON.parse(await readFile("catalog/payloads/estimate-template.json", "utf8"));
    conditionSource = template.condition || [];
  }
  const condition = Array.isArray(config.condition)
    ? JSON.stringify(conditionSource)
    : JSON.stringify(
        conditionSource.map((item) => ({ ...item, isAddedFromMenu: false })),
      );
  console.error("[estimate] condition", condition);
  const sourceTag = createHmac("sha256", SOURCE_TAG_KEY).update(condition).digest("hex");
  const body = {
    name: finalName,
    source: config.source || "????",
    appliedScene: config.appliedScene || "",
    sourceDomain: config.sourceDomain ?? 61,
    coverage: config.coverage ?? null,
    condition,
    dataType: config.dataType || "PIN",
    crowdGroupIds: config.crowdGroupIds || [],
    sourceTag,
  };
  return { finalName, body };
}
export async function estimateCrowdCount({ cdpUrl, config }) {
  await waitForEstimateSlot();
  const { finalName, body } = await buildApiCreateBody(config);
  const page = await connectToJdPage(cdpUrl);
  try {
    await page.send("Network.enable");
    await page.send("Network.setBlockedURLs", {
      urls: ["*unilabel/crowd/create*", "*unilabel/crowd/update*"],
    });
    const uuidHeader = randomBytes(11).toString("hex");
    const estimateBody = {
      condition: body.condition,
      dataType: "",
      sourceTag: body.sourceTag,
    };
    const result = await page.evaluate(`(async () => {
      const response = await fetch("https://4a.jd.com/easyqr/api/unilabel/crowd/estimateCount", {
        method: "POST",
        credentials: "include",
        headers: {
          "SITE": "DATA_MILL",
          "Referer": "https://4a.jd.com/easyqr/audienceManagement/newAudienceSelectionInner/index.html",
          "uuid": ${JSON.stringify(uuidHeader)},
          "Content-Type": "application/json;charset=UTF-8",
          "Accept": "application/json, text/plain, */*"
        },
        body: JSON.stringify(${JSON.stringify(estimateBody)})
      });
      const text = await response.text();
      let parsed = null;
      try { parsed = JSON.parse(text); } catch {}
      return JSON.stringify({ status: response.status, text, parsed });
    })()`);
    const parsedResult = JSON.parse(result);
    return {
      name: finalName,
      status: parsedResult.status,
      raw: parsedResult.text,
      parsed: parsedResult.parsed,
    };
  } finally {
    page.close();
  }
}

function isRateLimitMessage(message) {
  const text = String(message || "");
  return text.includes("操作频繁") || text.includes("频繁") || text.includes("限流") || text.includes("retry");
}

export async function estimateBatch({ cdpUrl, calculations = [], intervalMs = 0, retryDelayMs = 5000, maxRetries = 3, onProgress }) {
  const results = [];
  for (const item of calculations) {
    const startedAt = Date.now();
    let pushed = false;
    for (let attempt = 0; attempt <= maxRetries; attempt += 1) {
      try {
        const result = await estimateCrowdCount({ cdpUrl, config: item });
        const parsed = result?.parsed || {};
        const rawCount = Number(parsed.data);
        const count = Number.isFinite(rawCount) ? rawCount : null;
        const ok = count !== null && (parsed.code === 200 || parsed.code === 0 || Number(parsed.code) === 200);
        const message = parsed?.msg || (result.raw || "").slice(0, 300);
        const countFromMessageMatch = String(message).match(/预估人群数[：:]\s*(\d+)/);
        if (!ok && countFromMessageMatch) {
          results.push({
            name: item.name || result.name,
            ok: true,
            count: Number(countFromMessageMatch[1]),
            raw: result.raw,
            error: undefined,
            note: "平台提示预估人数低于1000",
            elapsedMs: Date.now() - startedAt,
          });
          pushed = true;
          break;
        }
        if (!ok && isRateLimitMessage(message)) {
          rateLimitCooldownUntil = Date.now() + RATE_LIMIT_COOLDOWN_MS;
          if (attempt < maxRetries) {
            await sleep(retryDelayMs * (attempt + 1));
            continue;
          }
        }
        results.push({
          name: item.name || result.name,
          ok,
          count,
          raw: result.raw,
          error: ok ? undefined : message,
          elapsedMs: Date.now() - startedAt,
        });
        pushed = true;
        break;
      } catch (error) {
        if (isRateLimitMessage(error.message)) {
          rateLimitCooldownUntil = Date.now() + RATE_LIMIT_COOLDOWN_MS;
          if (attempt < maxRetries) {
            await sleep(retryDelayMs * (attempt + 1));
            continue;
          }
        }
        results.push({
          name: item.name || "unnamed",
          ok: false,
          error: error.message,
          elapsedMs: Date.now() - startedAt,
        });
        pushed = true;
        break;
      }
    }
    if (!pushed) {
      results.push({
        name: item.name || "unnamed",
        ok: false,
        error: "平台限流，请稍后重试",
        elapsedMs: Date.now() - startedAt,
      });
    }
    if (onProgress) {
      await onProgress({ done: results.length, total: calculations.length, result: results[results.length - 1] });
    }
    if (intervalMs > 0) await sleep(intervalMs);
  }
  return results;
}

export async function submitCrowdViaApi({ cdpUrl, config }) { throw new Error("create disabled: estimate only");
  const { finalName, body } = await buildApiCreateBody(config);
  const uuidHeader = randomBytes(11).toString("hex");
  const targetId = await openNewPage(cdpUrl, CREATE_PAGE_URL);
  const page = new CdpPage(pageTargetUrl(cdpUrl, targetId));
  await page.connect();
  await page.send("Runtime.enable");
  await page.send("Page.enable");
  try {
    for (let i = 0; i < 60; i++) {
      const b = await page.getBodyText().catch(() => "");
      if (b.includes("\u4eba\u7fa4\u8ba1\u7b97")) break;
      await sleep(1000);
    }
    const result = await page.evaluate(`(async () => {
      const response = await fetch("https://4a.jd.com/easyqr/api/unilabel/crowd/create", {
        method: "POST",
        credentials: "include",
        headers: { "SITE": "DATA_MILL", "Content-Type": "application/json", "accept": "application/json", "uuid": "uuidHeader", "Referer": "https://4a.jd.com/easyqr/audienceManagement/newAudienceSelectionInner/index.html" },
        body: JSON.stringify(${JSON.stringify(body)})
      });
      const text = await response.text();
      let parsed = null;
      try { parsed = JSON.parse(text); } catch {}
      return JSON.stringify({ status: response.status, text, parsed });
    })()`);
    const parsedResult = JSON.parse(result);
    if (parsedResult.status !== 200) {
      throw new Error(`create API HTTP ${parsedResult.status}: ${(parsedResult.text || "").slice(0, 500)}`);
    }
    const payload = parsedResult.parsed || {};
    const ok = payload.code === 200 || payload.status === 0 || payload.code === 0;
    if (!ok) {
      throw new Error(`create API failed: ${(parsedResult.text || "").slice(0, 800)}`);
    }
    const rawData = payload.data ?? payload.result?.data ?? payload.result;
    let id = null;
    let externalCrowdId = null;
    if (typeof rawData === "number" || typeof rawData === "string") {
      externalCrowdId = rawData;
    } else if (rawData && typeof rawData === "object") {
      id = rawData.id || rawData.crowdId || rawData.audienceId || null;
      externalCrowdId = rawData.externalCrowdId || rawData.crowdId || null;
    }
    return { name: finalName, id, externalCrowdId, raw: parsedResult.text };
  } finally {
    page.close();
    await fetch(new URL(`/json/close/${targetId}`, cdpUrl)).catch(() => {});
  }
}
export async function createCrowdViaApi({ cdpUrl, config }) {
  const submission = await submitCrowdViaApi({ cdpUrl, config });
  console.error("[estimate] submitted", submission.name);
  const row = await waitForCrowdResult({ cdpUrl, name: submission.name });
  console.error("[estimate] done", row.id);
  return row;
}

export async function createCrowdFromConfig({ cdpUrl, config }) { throw new Error("create disabled: estimate only");
  if (!config?.name) throw new Error("config.name is required");
  if (!Array.isArray(config.labels) || !config.labels.length) {
    throw new Error("config.labels must be a non-empty array");
  }

  const now = new Date();
  const stamp = `${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}${String(now.getHours()).padStart(2, "0")}${String(now.getMinutes()).padStart(2, "0")}`;
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  const finalName = `${config.name}_${stamp}_${rand}`.slice(0, 40);

  const targetId = await openNewPage(cdpUrl, CREATE_PAGE_URL);
  const page = new CdpPage(pageTargetUrl(cdpUrl, targetId));
  await page.connect();
  await page.send("Runtime.enable");
  await page.send("Page.enable");
  await page.enableDom();

  try {
    await waitForPageReady(page, "\u4eba\u7fa4\u8ba1\u7b97");
    console.error("[create] page ready");

    let expectedCount = 0;
    for (const label of config.labels) {
      const before = await getSelectedCount(page);
      await waitForSearchReady(page, label.search, label.label);
      await page.clickText(label.label);
      await waitForSelectedCount(page, before + 1, 20000);
      expectedCount += 1;

      for (const value of label.values || []) {
        const selected = await getSelectedValuesForLabel(page, label.label);
        if (!selected.includes(value)) {
          await waitForText(page, value, 10000);
          await page.clickText(value);
          await sleep(500);
        }
      }
      for (const value of label.deselect || []) {
        const selected = await getSelectedValuesForLabel(page, label.label);
        if (selected.includes(value)) {
          await waitForText(page, value, 10000);
          await page.clickText(value);
          await sleep(500);
        }
      }
      await closeLabelCard(page);
      await sleep(500);
    }

    await waitForSelectedCount(page, expectedCount, 20000);
    console.error("[create] labels done", expectedCount);
    await page.clickText("\u4eba\u7fa4\u8ba1\u7b97");
    await waitForBodyText(page, "\u9884\u4f30\u4eba\u6570", 30000);
    console.error("[create] estimate ok");

    await page.clickText("\u751f\u6210\u4eba\u7fa4");
    await waitForBodyText(page, "\u4eba\u7fa4\u540d\u79f0", 15000);
    console.error("[create] modal ok");
    await page.setInputByRect({ x: 434, w: 488, value: finalName });
    const nameValue = await page.getInputValue({ x: 434, w: 488 });
    console.error("[create] name ok", finalName);
    if (nameValue !== finalName) {
      throw new Error(`Crowd name input mismatch: ${nameValue}`);
    }
    console.error("[create] confirm clicked");
    await page.clickText("\u786e\u5b9a");
    await sleep(10000);

    const created = await waitForCrowdResult({ cdpUrl, name: finalName });
    console.error("[create] done", created.id);
    return created;
  } finally {
    page.close();
    await fetch(new URL(`/json/close/${targetId}`, cdpUrl)).catch(() => {});
  }
}
