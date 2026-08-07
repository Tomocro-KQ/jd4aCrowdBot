import { readFile } from "node:fs/promises";
import path from "node:path";
import { DEFAULT_CDP_URL } from "../../lib/jd/cdp-client.mjs";
import { estimateCrowdCount } from "../../lib/jd/audience-api.mjs";

export async function runEstimate(options = {}) {
  const configPath = path.resolve(options.config || "examples/jd/estimate.complex.example.json");
  const config = JSON.parse(await readFile(configPath, "utf8"));
  const cdpUrl = options["cdp-url"] || DEFAULT_CDP_URL;
  const result = await estimateCrowdCount({ cdpUrl, config });
  console.log(JSON.stringify(result, null, 2));
}
