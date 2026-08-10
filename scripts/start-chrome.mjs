import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const port = process.env.CDP_PORT || "9222";
const profileDir =
  process.env.JD4A_CHROME_PROFILE || path.join(os.homedir(), "jd4a-chrome-profile");

function joinEnv(name, ...parts) {
  const base = process.env[name];
  if (!base) return "";
  return path.join(base, ...parts);
}

const candidates = [
  process.env.CHROME_PATH,
  joinEnv("ProgramFiles", "Google", "Chrome", "Application", "chrome.exe"),
  joinEnv("ProgramFiles(x86)", "Google", "Chrome", "Application", "chrome.exe"),
  joinEnv("LOCALAPPDATA", "Google", "Chrome", "Application", "chrome.exe"),
  path.join("C:\\Program Files", "Google", "Chrome", "Application", "chrome.exe"),
  path.join("C:\\Program Files (x86)", "Google", "Chrome", "Application", "chrome.exe"),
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
    "Chrome not found. Set CHROME_PATH to chrome.exe or install Chrome first."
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

console.log(`Chrome started: ${chromePath}`);
console.log(`CDP URL: http://127.0.0.1:${port}`);
console.log(`Profile: ${profileDir}`);