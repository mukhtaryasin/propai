#!/usr/bin/env node
/**
 * Auto Deploy Agent — run full test gate then Vercel deploy.
 * Usage: node scripts/ship.mjs [--prod] [--skip-e2e]
 */
import { spawnSync } from "node:child_process";

const args = process.argv.slice(2);
const production = args.includes("--prod");
const skipE2e = args.includes("--skip-e2e");

function run(label, command, commandArgs = []) {
  console.log(`\n▶ ${label}`);
  const result = spawnSync(command, commandArgs, {
    stdio: "inherit",
    shell: process.platform === "win32",
  });
  if (result.status !== 0) {
    console.error(`\n✗ Failed: ${label}`);
    process.exit(result.status ?? 1);
  }
}

console.log("PropPilot Auto Deploy Agent");
console.log("=========================");

run("Unit tests", "npm", ["run", "test:unit"]);
run("Integration tests", "npm", ["run", "test:integration"]);

if (!skipE2e) {
  run("E2E tests", "npm", ["run", "test:e2e"]);
} else {
  console.log("\n⏭ Skipping E2E (--skip-e2e)");
}

const vercelArgs = ["vercel@latest", "deploy", "--yes"];
if (production) {
  vercelArgs.push("--prod");
  console.log("\n⚠ Production deploy requested");
} else {
  console.log("\n📦 Preview deploy");
}

run(production ? "Vercel production deploy" : "Vercel preview deploy", "npx", vercelArgs);

console.log("\n✓ Auto Deploy Agent complete");
