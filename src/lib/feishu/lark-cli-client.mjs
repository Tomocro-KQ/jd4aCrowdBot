import { execFile, spawn } from "node:child_process";
import { getRuntimePaths } from "../runtime-paths.mjs";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);
const isWindows = process.platform === "win32";
const LARK_CMD = process.env.LARK_CLI || getRuntimePaths().larkCli;
const WIN_OPTS = isWindows ? { shell: true } : {};

function larkEnv() {
  const { larkHome } = getRuntimePaths();
  return { ...process.env, USERPROFILE: larkHome, HOME: larkHome };
}

function quoteWindows(value) {
  return isWindows && /\s/.test(String(value)) ? `"${String(value)}"` : String(value);
}

function createLineReader(stream, onLine) {
  let buffer = "";
  stream.setEncoding("utf8");
  stream.on("data", (chunk) => {
    buffer += chunk;
    while (buffer.includes("\n")) {
      const index = buffer.indexOf("\n");
      const line = buffer.slice(0, index).trim();
      buffer = buffer.slice(index + 1);
      if (line) onLine(line);
    }
  });
}

export async function sendTextMessage({ chatId, text }) {
  const { stdout } = await execFileAsync(
    LARK_CMD,
    [
      "im",
      "+messages-send",
      "--as",
      "bot",
      "--chat-id",
      quoteWindows(chatId),
      "--text",
      quoteWindows(text),
    ],
    {
      maxBuffer: 10 * 1024 * 1024,
      windowsHide: true,
      env: larkEnv(),
      ...WIN_OPTS,
    },
  );
  return JSON.parse(stdout);
}

export async function sendInteractiveCard({ chatId, card }) {
  const json = JSON.stringify(card);
  const escaped = isWindows ? json.replace(/"/g, '""') : json;
  const { stdout } = await execFileAsync(
    LARK_CMD,
    [
      "im",
      "+messages-send",
      "--as",
      "bot",
      "--chat-id",
      quoteWindows(chatId),
      "--msg-type",
      "interactive",
      "--content",
      isWindows ? `"${escaped}"` : json,
    ],
    {
      maxBuffer: 10 * 1024 * 1024,
      windowsHide: true,
      env: larkEnv(),
      ...WIN_OPTS,
    },
  );
  return JSON.parse(stdout);
}

export function startMessageConsumer({ eventKey, onEvent, onError, onReady }) {
  let child = null;
  let stopped = false;
  let restartTimer = null;

  function spawnConsumer() {
    if (stopped) return;
    child = spawn(LARK_CMD, ["event", "consume", eventKey, "--as", "bot"], {
      stdio: ["pipe", "pipe", "pipe"],
      windowsHide: true,
      env: larkEnv(),
      ...WIN_OPTS,
    });

    createLineReader(child.stdout, (line) => {
      try {
        onEvent(JSON.parse(line));
      } catch (error) {
        onError?.(new Error(`Failed to parse event line: ${line}\n${error.message}`));
      }
    });

    createLineReader(child.stderr, (line) => {
      if (line.includes("[event] ready")) {
        onReady?.(line);
        return;
      }
      onError?.(new Error(line));
    });

    child.on("exit", (code, signal) => {
      if (stopped) return;
      if (code === 0 || signal === "SIGTERM") {
        stopped = true;
        return;
      }
      restartTimer = setTimeout(spawnConsumer, 5000);
    });
  }

  spawnConsumer();

  return {
    stop() {
      stopped = true;
      if (restartTimer) clearTimeout(restartTimer);
      if (child) {
        child.stdin.end();
        child.kill("SIGTERM");
      }
    },
  };
}

