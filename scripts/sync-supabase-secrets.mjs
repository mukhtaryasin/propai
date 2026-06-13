import { readFileSync, existsSync } from "node:fs";
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const envPath = path.resolve(__dirname, "../.env.local");

const SECRET_KEYS = [
  "OPENAI_API_KEY",
  "RESEND_API_KEY",
  "RESEND_FROM_EMAIL",
  "SITE_URL",
  "NEXT_PUBLIC_SITE_URL",
  "HEALTH_CHECK_SECRET",
];

function loadEnvLocal() {
  if (!existsSync(envPath)) {
    console.error("Missing .env.local");
    process.exit(1);
  }

  const values = {};
  for (const line of readFileSync(envPath, "utf8").split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    values[trimmed.slice(0, eq).trim()] = trimmed.slice(eq + 1).trim();
  }
  return values;
}

const env = loadEnvLocal();
const args = [];

for (const key of SECRET_KEYS) {
  const value = env[key];
  if (!value) continue;
  args.push(`${key}=${value}`);
}

if (args.length === 0) {
  console.error("No secrets found in .env.local to sync.");
  process.exit(1);
}

console.log(`Syncing ${args.length} secret(s) to Supabase...`);

const result = spawnSync("supabase", ["secrets", "set", ...args], {
  stdio: "inherit",
  shell: true,
});

process.exit(result.status ?? 1);
