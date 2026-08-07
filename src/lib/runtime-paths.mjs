import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = fileURLToPath(new URL("../../", import.meta.url));

function resolveLarkCli() {
  const bundledDir = path.join(projectRoot, "node_modules", ".bin");
  const candidate = path.join(bundledDir, process.platform === "win32" ? "lark-cli.cmd" : "lark-cli");
  if (!existsSync(candidate)) {
    throw new Error("lark-cli not found in project node_modules, run npm install first");
  }
  return candidate;
}

export function getRuntimePaths() {
  return {
    projectRoot,
    larkCli: resolveLarkCli(),
    larkHome: path.join(projectRoot, ".lark-home"),
  };
}
