const DEFAULT_CDP_URL = "http://127.0.0.1:9222";

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function buildUrl(base, path) {
  return new URL(path, base).toString();
}

async function fetchJson(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    signal: AbortSignal.timeout(options.timeout || 10000),
  });
  if (!response.ok) {
    throw new Error(`HTTP ${response.status} for ${url}`);
  }
  return response.json();
}

export class CdpPage {
  constructor(wsUrl) {
    this.wsUrl = wsUrl;
    this.ws = null;
    this.nextId = 1;
    this.pending = new Map();
    this.listeners = [];
  }

  async connect() {
    this.ws = new WebSocket(this.wsUrl);
    this.ws.onmessage = (event) => {
      const message = JSON.parse(event.data);
      if (message.id && this.pending.has(message.id)) {
        const { resolve, reject } = this.pending.get(message.id);
        this.pending.delete(message.id);
        if (message.error) {
          reject(new Error(message.error.message));
        } else {
          resolve(message.result);
        }
        return;
      }
      for (const listener of this.listeners) {
        try {
          listener(message);
        } catch {}
      }
    };
    await new Promise((resolve, reject) => {
      this.ws.onopen = resolve;
      this.ws.onerror = reject;
    });
  }

  addEventListener(messageListener) {
    this.listeners.push(messageListener);
  }

  send(method, params = {}) {
    return new Promise((resolve, reject) => {
      const id = this.nextId++;
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  async evaluate(expression) {
    const result = await this.send("Runtime.evaluate", {
      expression,
      returnByValue: true,
      awaitPromise: true,
    });
    if (result.exceptionDetails) {
      throw new Error(result.exceptionDetails.text || "Runtime.evaluate failed");
    }
    return result.result?.value;
  }

  async enableDom() {
    await this.send("Runtime.enable");
    await this.send("DOM.enable");
    await this.send("DOM.getDocument", { depth: 1, pierce: true });
  }

  async searchText(query) {
    await this.send("DOM.getDocument", { depth: 1, pierce: true });
    const search = await this.send("DOM.performSearch", {
      query,
      includeUserAgentShadowDOM: true,
    });
    return search;
  }

  async resolveTextNode(query, index = 0) {
    const search = await this.searchText(query);
    const count = search.resultCount || 0;
    if (!count) return null;
    const results = await this.send("DOM.getSearchResults", {
      searchId: search.searchId,
      fromIndex: Math.min(index, count - 1),
      toIndex: Math.min(index + 1, count),
    });
    if (!results.nodeIds?.length) return null;
    const resolved = await this.send("DOM.resolveNode", {
      nodeId: results.nodeIds[0],
    });
    return resolved.object?.objectId || null;
  }

  async callFunctionOn(objectId, functionDeclaration, returnByValue = true) {
    const result = await this.send("Runtime.callFunctionOn", {
      objectId,
      functionDeclaration,
      returnByValue,
    });
    if (result.exceptionDetails) {
      throw new Error(result.exceptionDetails.text || "callFunctionOn failed");
    }
    return result.result?.value;
  }

  async clickText(query, index = 0) {
    const search = await this.searchText(query);
    const count = search.resultCount || 0;
    if (!count) throw new Error(`Text not found: ${query}`);
    const results = await this.send("DOM.getSearchResults", {
      searchId: search.searchId,
      fromIndex: 0,
      toIndex: Math.min(count, 20),
    });
    let found = 0;
    for (const nodeId of results.nodeIds || []) {
      const resolved = await this.send("DOM.resolveNode", { nodeId });
      const inspected = await this.callFunctionOn(
        resolved.object.objectId,
        `function() {
          const el = this.parentElement;
          const r = el.getBoundingClientRect();
          return JSON.stringify({
            visible: r.width > 0 && r.height > 0,
            text: String(el.innerText || ''),
            rect: [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)]
          });
        }`,
      );
      const parsed = JSON.parse(inspected);
      if (!parsed.visible) continue;
      if (found !== index) {
        found += 1;
        continue;
      }
      await this.callFunctionOn(
        resolved.object.objectId,
        `function() {
          const el = this.parentElement;
          el.click();
          return JSON.stringify({ tag: el.tagName, text: String(el.innerText || '').slice(0, 60) });
        }`,
      );
      return parsed;
    }
    throw new Error(`No visible text found: ${query}`);
  }

  async getBodyText() {
    return this.evaluate(`document.body?.innerText || ''`);
  }

  async findInputs() {
    const doc = await this.send("DOM.getDocument", { depth: -1, pierce: true });
    const nodes = [];
    const walk = (node) => {
      if (!node || typeof node !== "object") return;
      if (node.nodeName === "INPUT") nodes.push(node);
      if (Array.isArray(node.children)) node.children.forEach(walk);
    };
    walk(doc.root);
    const inputs = [];
    for (const node of nodes) {
      const resolved = await this.send("DOM.resolveNode", { nodeId: node.nodeId });
      const info = await this.callFunctionOn(
        resolved.object.objectId,
        `function() {
          const r = this.getBoundingClientRect();
          return JSON.stringify({
            value: this.value,
            cls: String(this.className || ''),
            x: Math.round(r.x),
            y: Math.round(r.y),
            w: Math.round(r.width),
            h: Math.round(r.height)
          });
        }`,
      );
      inputs.push({ objectId: resolved.object.objectId, info: JSON.parse(info) });
    }
    return inputs;
  }

  async getInputValue({ x, y, w, cls = "jmtd-input-input" }) {
    const inputs = await this.findInputs();
    const target = inputs.find(
      (item) =>
        item.info.cls === cls &&
        (x === undefined || item.info.x === x) &&
        (w === undefined || item.info.w === w) &&
        (y === undefined || item.info.y === y),
    );
    if (!target) return null;
    const value = await this.callFunctionOn(
      target.objectId,
      `function() { return this.value; }`,
    );
    return value;
  }

  async setInputByRect({ x, y, w, value, cls = "jmtd-input-input" }) {
    const inputs = await this.findInputs();
    const target = inputs.find(
      (item) =>
        item.info.cls === cls &&
        (x === undefined || item.info.x === x) &&
        (w === undefined || item.info.w === w) &&
        (y === undefined || item.info.y === y),
    );
    if (!target) {
      throw new Error(`Input not found at rect ${x},${y}`);
    }
    await this.callFunctionOn(
      target.objectId,
      `function() {
        const value = ${JSON.stringify(value)};
        const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
        setter.call(this, value);
        this.dispatchEvent(new Event('input', { bubbles: true }));
        this.dispatchEvent(new Event('change', { bubbles: true }));
        this.dispatchEvent(new Event('keydown', { bubbles: true }));
        this.dispatchEvent(new Event('keyup', { bubbles: true }));
        return JSON.stringify({ value: this.value });
      }`,
    );
  }

  close() {
    this.ws?.close();
  }
}

export async function listPageTargets(cdpUrl = DEFAULT_CDP_URL) {
  const payload = await fetchJson(buildUrl(cdpUrl, "/json/list"));
  return Array.isArray(payload) ? payload : [];
}

export async function findJdPageTarget(cdpUrl = DEFAULT_CDP_URL) {
  const targets = await listPageTargets(cdpUrl);
  const jdPages = targets.filter(
    (target) =>
      target.type === "page" &&
      target.url?.includes("4a.jd.com"),
  );
  if (!jdPages.length) {
    throw new Error("No logged-in 4A page found in Chrome CDP");
  }
  return (
    jdPages.find((target) => target.url?.includes("audienceList")) ||
    jdPages.find((target) => target.url?.includes("newAudienceSelectionInner")) ||
    jdPages[0]
  );
}

export async function connectToJdPage(cdpUrl = DEFAULT_CDP_URL) {
  const target = await findJdPageTarget(cdpUrl);
  const page = new CdpPage(target.webSocketDebuggerUrl);
  await page.connect();
  return page;
}

export async function openNewPage(cdpUrl = DEFAULT_CDP_URL, url) {
  const version = await fetchJson(buildUrl(cdpUrl, "/json/version"));
  const browser = new CdpPage(version.webSocketDebuggerUrl);
  await browser.connect();
  const result = await browser.send("Target.createTarget", { url });
  browser.close();
  return result.targetId;
}

export async function captureResponseBody({
  cdpUrl,
  targetId,
  urlPattern,
  reload = true,
  timeoutMs = 30000,
}) {
  const ws = new WebSocket(pageTargetUrl(cdpUrl, targetId));
  let nextId = 1;
  const pending = new Map();
  const captured = new Map();
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const id = nextId++;
    pending.set(id, { resolve, reject });
    ws.send(JSON.stringify({ id, method, params }));
  });
  ws.onmessage = (event) => {
    const msg = JSON.parse(event.data);
    if (msg.id && pending.has(msg.id)) {
      const p = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) p.reject(new Error(msg.error.message));
      else p.resolve(msg.result);
    } else if (msg.method === "Network.responseReceived" && msg.params.response.url.includes(urlPattern)) {
      captured.set(msg.params.requestId, msg.params.response.url);
    }
  };
  await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject; });
  await send("Runtime.enable");
  await send("Page.enable");
  await send("Network.enable");
  if (reload) await send("Page.reload", { ignoreCache: true });
  let body = null;
  let url = null;
  for (let i = 0; i < timeoutMs / 1000; i += 1) {
    await sleep(1000);
    if (captured.size) {
      const [requestId, capturedUrl] = captured.entries().next().value;
      try {
        const response = await send("Network.getResponseBody", { requestId });
        body = response.body;
        url = capturedUrl;
        break;
      } catch {
        break;
      }
    }
  }
  ws.close();
  if (!body) throw new Error(`Response not captured: ${urlPattern}`);
  return { url, body };
}

export function pageTargetUrl(cdpUrl = DEFAULT_CDP_URL, targetId) {
  const base = new URL(cdpUrl);
  return `ws://${base.host}/devtools/page/${targetId}`;
}

export { DEFAULT_CDP_URL, sleep };
