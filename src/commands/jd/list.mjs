import { DEFAULT_CDP_URL } from "../../lib/jd/cdp-client.mjs";
import { listCrowds } from "../../lib/jd/audience-api.mjs";

export async function runList(options = {}) {
  const cdpUrl = options["cdp-url"] || DEFAULT_CDP_URL;
  const rows = await listCrowds({ cdpUrl, name: options.name || "" });
  console.log(
    JSON.stringify(
      rows.map((row) => ({
        id: row.id,
        externalCrowdId: row.externalCrowdId,
        name: row.name,
        status: row.status,
        audienceSize: row.audienceSize,
      })),
      null,
      2,
    ),
  );
}

