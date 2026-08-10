import path from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = fileURLToPath(new URL("../../", import.meta.url));

function resolveLarkCli() {
  const bundledDir = path.join(projectRoot, "node_modules", ".bin");
  return path.join(bundledDir, process.platform === "win32" ? "lark-cli.cmd" : "lark-cli");
}

export function getRuntimePaths() {
  return {
    projectRoot,
    larkCli: resolveLarkCli(),
    larkHome: path.join(projectRoot, ".lark-home"),
  };
}
