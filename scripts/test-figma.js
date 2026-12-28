import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const envPath = join(__dirname, "..", ".env");

function loadEnv(path) {
  const raw = readFileSync(path, "utf8");
  const out = {};
  for (const line of raw.split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Za-z0-9_]+)\s*=\s*(.*)?\s*$/);
    if (m && !line.trim().startsWith("#")) out[m[1]] = m[2] ?? "";
  }
  return out;
}

const env = loadEnv(envPath);
const token = env.FIGMA_TOKEN;

if (!token) {
  console.error("FIGMA_TOKEN not found in .env");
  process.exit(1);
}

const response = await fetch("https://api.figma.com/v1/me", {
  headers: {
    "X-Figma-Token": token,
    "X-Figma-Client-Type": "opencode-test",
  },
});

if (!response.ok) {
  const body = await response.text().catch(() => "");
  console.error(`Auth failed (${response.status}): ${body}`);
  process.exit(1);
}

const data = await response.json();

console.log("Figma connection OK");
console.log("User id      :", data.id);
console.log("Display name :", data.handle);
console.log("Email        :", data.email);
console.log("Profile img  :", data.img_url);
