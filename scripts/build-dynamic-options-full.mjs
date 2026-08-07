import fs from "node:fs";
import { connectToJdPage } from "../src/lib/jd/cdp-client.mjs";

const cdpUrl = "http://127.0.0.1:9222";
const cache = JSON.parse(fs.readFileSync("catalog/payloads/dynamic-options-latest.json", "utf8"));
const brands = cache.brands || [];
const adLines = cache.adLines || [];
const page = await connectToJdPage(cdpUrl);
try {
  const expression = `(async () => {
    const codes = ${JSON.stringify(brands.map((b) => String(b.brandCode)))};
    const out = {};
    for (const code of codes) {
      const response = await fetch("https://4a.jd.com/easyqr/api/datamill/api/common/category?brandCode=" + encodeURIComponent(code), {
        credentials: "include",
        headers: { "SITE": "DATA_MILL", "accept": "application/json" }
      });
      out[code] = await response.json();
    }
    return JSON.stringify(out);
  })()`;
  const result = await page.evaluate(expression);
  const raw = JSON.parse(result);
  const categoriesByBrand = {};
  for (const [code, payload] of Object.entries(raw)) {
    const leaves = [];
    const walk = (nodes, path) => {
      for (const node of nodes || []) {
        const nextPath = [...path, node.name].filter(Boolean);
        if (Array.isArray(node.children) && node.children.length) {
          walk(node.children, nextPath);
        } else {
          leaves.push({
            categoryCode: node.categoryCode,
            name: node.name,
            path: nextPath.join(">"),
            available: Boolean(node.available),
            hasAuth: Boolean(node.hasAuth)
          });
        }
      }
    };
    walk(payload?.result?.category || [], []);
    categoriesByBrand[code] = leaves;
  }
  const full = {
    updatedAt: new Date().toISOString(),
    brands,
    adLines,
    categoriesByBrand
  };
  fs.writeFileSync("catalog/enums/dynamic-options-full.json", JSON.stringify(full, null, 2), "utf8");
  const total = Object.values(categoriesByBrand).reduce((sum, list) => sum + list.length, 0);
  console.log("FULL_DYNAMIC_OK brands=" + brands.length + " adLines=" + adLines.length + " categories=" + total);
} finally {
  page.close();
}