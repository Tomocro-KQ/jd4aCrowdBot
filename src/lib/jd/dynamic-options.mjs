import { readFile, writeFile } from "node:fs/promises";
import { connectToJdPage } from "./cdp-client.mjs";

const BRAND_URL = "https://4a.jd.com/easyqr/api/datamill/api/common/brand";
const AD_LINE_URL = "https://4a.jd.com/easyqr/api/datamill/api/audienceManagement/newCustomAudienceEditInner/lineList";
const CACHE_PATH = "catalog/payloads/dynamic-options-latest.json";

async function fetchJson({ cdpUrl, url }) {
  const page = await connectToJdPage(cdpUrl);
  try {
    const expression =
      "(async () => { const response = await fetch(" + JSON.stringify(url) + ", { credentials: 'include', headers: { 'SITE': 'DATA_MILL', 'accept': 'application/json' } }); const text = await response.text(); return JSON.stringify({ status: response.status, text }); })()";
    const result = await page.evaluate(expression);
    const parsed = JSON.parse(result);
    if (parsed.status !== 200) throw new Error("HTTP " + parsed.status + " for " + url);
    return JSON.parse(parsed.text);
  } finally {
    page.close();
  }
}

export async function fetchDynamicOptions({ cdpUrl }) {
  const [brandPayload, adLinePayload] = await Promise.all([
    fetchJson({ cdpUrl, url: BRAND_URL }),
    fetchJson({ cdpUrl, url: AD_LINE_URL }),
  ]);
  const brands = Array.isArray(brandPayload?.result)
    ? brandPayload.result.map((item) => ({
        brandCode: item.brandCode,
        brandName: item.name,
        available: Boolean(item.available),
        mainBrand: Boolean(item.mainBrand),
      }))
    : [];
  const adLines = Array.isArray(adLinePayload?.result?.data)
    ? adLinePayload.result.data.map((item) => ({
        line: String(item.id),
        lineName: item.name,
        behaviorType: item.behaviorType || "",
      }))
    : [];
  const cache = { updatedAt: new Date().toISOString(), brands, adLines };
  await writeFile(CACHE_PATH, JSON.stringify(cache, null, 2), "utf8");
  return cache;
}

export async function refreshFullDynamicOptions({ cdpUrl }) {
  const latest = await fetchDynamicOptions({ cdpUrl });
  const page = await connectToJdPage(cdpUrl);
  try {
    const expression =
      "(async () => { const codes = " + JSON.stringify(latest.brands.map((b) => String(b.brandCode))) + "; const out = {}; for (const code of codes) { const response = await fetch('https://4a.jd.com/easyqr/api/datamill/api/common/category?brandCode=' + encodeURIComponent(code), { credentials: 'include', headers: { 'SITE': 'DATA_MILL', 'accept': 'application/json' } }); out[code] = await response.json(); } return JSON.stringify(out); })()";
    const result = await page.evaluate(expression);
    const raw = JSON.parse(result);
    const categoriesByBrand = {};
    for (const [code, payload] of Object.entries(raw)) {
      const leaves = [];
      const walk = (nodes, path) => {
        for (const node of nodes || []) {
          const nextPath = [...path, node.name].filter(Boolean);
          if (Array.isArray(node.children) && node.children.length) walk(node.children, nextPath);
          else leaves.push({ categoryCode: node.categoryCode, name: node.name, path: nextPath.join(">"), available: Boolean(node.available), hasAuth: Boolean(node.hasAuth) });
        }
      };
      walk(payload?.result?.category || [], []);
      categoriesByBrand[code] = leaves;
    }
    const full = { updatedAt: new Date().toISOString(), brands: latest.brands, adLines: latest.adLines, categoriesByBrand };
    await writeFile("catalog/enums/dynamic-options-full.json", JSON.stringify(full, null, 2), "utf8");
    return full;
  } finally {
    page.close();
  }
}

export async function loadDynamicOptions() {
  try {
    return JSON.parse(await readFile(CACHE_PATH, "utf8"));
  } catch {
    return { updatedAt: "", brands: [], adLines: [] };
  }
}

export async function loadFullDynamicOptions() {
  try {
    return JSON.parse(await readFile("catalog/enums/dynamic-options-full.json", "utf8"));
  } catch {
    return { categoriesByBrand: {} };
  }
}

export function resolveCategoryCode(cacheFull, brandCode, categoryName) {
  const key = String(brandCode || "");
  const categories = cacheFull?.categoriesByBrand?.[key] || [];
  const text = String(categoryName || "").trim();
  return categories.find(
    (item) => item.name === text || item.path === text || item.path.endsWith(">" + text)
  ) || null;
}

export function resolveBrandCode(cache, brandName) {
  const name = String(brandName || "").trim();
  const brand = (cache?.brands || []).find((item) => String(item.brandName).trim() === name);
  return brand ? String(brand.brandCode) : "";
}

export function resolveAdLineCode(cache, lineName) {
  const name = String(lineName || "").trim();
  const line = (cache?.adLines || []).find((item) => String(item.lineName).trim() === name);
  return line ? String(line.line) : "";
}
