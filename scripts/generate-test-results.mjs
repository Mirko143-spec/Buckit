import { spawnSync } from "node:child_process";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const outDir = join(root, "public");
const outFile = join(outDir, "test-results.ndjson");

mkdirSync(outDir, { recursive: true });

console.log("Generating test results...");

const result = spawnSync("npx", [
  "vitest",
  "run",
  "--reporter=./vitest-stream-reporter.mjs",
], {
  cwd: root,
  timeout: 120000,
  stdio: ["ignore", "pipe", "pipe"],
  encoding: "utf-8",
});

const output = (result.stdout || "") + "\n" + (result.stderr || "");

if (result.status === 0 && result.stdout) {
  writeFileSync(outFile, result.stdout);
  console.log(`Test results saved to ${outFile}`);
} else {
  console.error("Test generation failed, writing placeholder");
  writeFileSync(outFile, JSON.stringify({
    type: "error",
    message: "Kunde inte generera testresultat vid byggtid",
  }) + "\n");
  process.exit(0);
}
