import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { DEFAULT_CDP_URL, findJdPageTarget } from "../../lib/jd/cdp-client.mjs";
import { getRuntimePaths } from "../../lib/runtime-paths.mjs";

const execFileAsync = promisify(execFile);

export async function runDoctor(options = {}) {
  const cdpUrl = options["cdp-url"] || DEFAULT_CDP_URL;
  const result = {
    node: process.version,
    cdpUrl,
    chrome: null,
    jdPage: null,
    larkCli: null,
  };

  try {
    const version = await fetch(new URL("/json/version", cdpUrl)).then((r) => r.json());
    result.chrome = version.Browser || "connected";
  } catch (error) {
    result.chrome = `error: ${error.message}`;
  }

  if (result.chrome && !String(result.chrome).startsWith("error")) {
    try {
      const target = await findJdPageTarget(cdpUrl);
      result.jdPage = target.url;
    } catch (error) {
      result.jdPage = `error: ${error.message}`;
    }
  }

  try {
    const { stdout } = await execFileAsync(getRuntimePaths().larkCli, ["--version"], {
      windowsHide: true,
      shell: process.platform === "win32",
      env: { ...process.env, USERPROFILE: getRuntimePaths().larkHome, HOME: getRuntimePaths().larkHome },
    });
    result.larkCli = stdout.trim() || "available";
  } catch (error) {
    result.larkCli = `error: ${error.message}`;
  }

  console.log(JSON.stringify(result, null, 2));
}

