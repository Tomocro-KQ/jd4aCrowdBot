import { DEFAULT_CDP_URL } from "../../lib/jd/cdp-client.mjs";
import { findCrowdByName } from "../../lib/jd/audience-api.mjs";

export async function runCount(options = {}) {
  const cdpUrl = options["cdp-url"] || DEFAULT_CDP_URL;
  const name = options.name || "test";
  const row = await findCrowdByName({ cdpUrl, name });
  if (!row) {
    throw new Error(`Crowd not found: ${name}`);
  }
  console.log(
    JSON.stringify(
      {
        name: row.name,
        status: row.status,
        audienceSize: row.audienceSize,
        id: row.id,
        externalCrowdId: row.externalCrowdId,
      },
      null,
      2,
    ),
  );
}

