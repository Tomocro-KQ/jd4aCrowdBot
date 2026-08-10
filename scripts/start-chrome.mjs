import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const port = process.env.CDP_PORT || "9222";
const profileDir =
  process.env.JD4A_CHROME_PROFILE || path.join(os.homedir(), "jd4a-chrome-profile");

function runCommand(command, args) {
  const result = spawnSync(command, args, {
    encoding: "utf8",
    windowsHide: true,
    timeout: 5000,
    stdio: ["ignore", "pipe", "pipe"],
  });
  return result.stdout || "";
}

function joinEnv(name, ...parts) {
  const base = process.env[name];
  if (!base) return "";
  return path.join(base, ...parts);
}

function registryCandidates() {
  if (process.platform !== "win32") return [];
  const keys = [
    "HKCU\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\App Paths\\chrome.exe",
    "HKLM\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\App Paths\\chrome.exe",
    "HKLM\\SOFTWARE\\WOW6432Node\\Microsoft\\Windows\\CurrentVersion\\App Paths\\chrome.exe",
  ];
  const result = [];
  for (const key of keys) {
    const text = runCommand("reg", ["query", key, "/ve"]);
    const match = text.match(/REG_SZ\s+(.+)/);
    if (match) result.push(match[1].trim());
  }
  return result;
}

function pathCandidates() {
  const command = process.platform === "win32" ? "where.exe" : "which";
  const text = runCommand(command, ["chrome"]);
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && line.toLowerCase().endsWith("chrome.exe"));
}

const candidates = [
  process.env.CHROME_PATH,
  joinEnv("ProgramFiles", "Google", "Chrome", "Application", "chrome.exe"),
  joinEnv("ProgramFiles(x86)", "Google", "Chrome", "Application", "chrome.exe"),
  joinEnv("LOCALAPPDATA", "Google", "Chrome", "Application", "chrome.exe"),
  path.join("C:\\Program Files", "Google", "Chrome", "Application", "chrome.exe"),
  path.join("C:\\Program Files (x86)", "Google", "Chrome", "Application", "chrome.exe"),
  ...registryCandidates(),
  ...pathCandidates(),
].filter(Boolean);

const chromePath = candidates.find((candidate) => {
  try {
    return fs.existsSync(candidate);
  } catch {
    return false;
  }
});

if (!chromePath) {
  console.error(
    "Chrome not found automatically. Install Chrome, or set CHROME_PATH to the full chrome.exe path."
  );
  process.exit(1);
}

async function cdpReady() {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 1500);
    const response = await fetch(`http://127.0.0.1:${port}/json/version`, {
      signal: controller.signal,
    });
    clearTimeout(timer);
    return response.ok;
  } catch {
    return false;
  }
}

if (await cdpReady()) {
  console.log(`Chrome is already running on CDP port ${port}`);
  console.log(`Profile: ${profileDir}`);
  process.exit(0);
}

fs.mkdirSync(profileDir, { recursive: true });
const child = spawn(
  chromePath,
  [`--remote-debugging-port=${port}`, `--user-data-dir=${profileDir}`],
  { detached: true, stdio: "ignore" }
);
child.unref();

let ready = false;
for (let i = 0; i < 20; i += 1) {
  await sleep(500);
  if (await cdpReady()) {
    ready = true;
    break;
  }
}

if (!ready) {
  console.error(
    `Chrome did not start on port ${port}. If Chrome is already open, close it and run again.`
  );
  process.exit(1);
}

console.log(`Chrome started: ${chromePath}`);
console.log(`CDP URL: http://127.0.0.1:${port}`);
console.log(`Profile: ${profileDir}`);