import { cp, mkdir, stat } from "node:fs/promises";
import path from "node:path";

async function exists(p) {
  try {
    await stat(p);
    return true;
  } catch {
    return false;
  }
}

async function main() {
  const root = process.cwd();

  const nextStatic = path.join(root, ".next", "static");
  const publicDir = path.join(root, "public");

  const standaloneRoot = path.join(root, ".next", "standalone");
  const standaloneNextStatic = path.join(standaloneRoot, ".next", "static");
  const standalonePublic = path.join(standaloneRoot, "public");

  if (!(await exists(standaloneRoot))) {
    throw new Error("Missing .next/standalone. Run `pnpm build` first.");
  }

  await mkdir(path.join(standaloneRoot, ".next"), { recursive: true });

  if (await exists(nextStatic)) {
    await mkdir(standaloneNextStatic, { recursive: true });
    await cp(nextStatic, standaloneNextStatic, { recursive: true });
  }

  if (await exists(publicDir)) {
    await mkdir(standalonePublic, { recursive: true });
    await cp(publicDir, standalonePublic, { recursive: true });
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

