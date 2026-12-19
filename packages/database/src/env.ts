import fs from "node:fs";
import path from "node:path";

let envLoaded = false;

export function findMonorepoRoot(startDir: string = process.cwd()): string {
  let current = path.resolve(startDir);
  for (let i = 0; i < 6; i++) {
    const candidateDbDir = path.join(current, "packages", "database", "prisma");
    if (fs.existsSync(candidateDbDir)) {
      return current;
    }
    const parent = path.dirname(current);
    if (parent === current) break;
    current = parent;
  }
  if (fs.existsSync(path.join(startDir, "prisma", "schema.prisma"))) {
    return path.resolve(startDir, "..", "..");
  }
  return path.resolve(startDir);
}

export function loadRootEnv(): void {
  if (envLoaded) return;
  envLoaded = true;

  const rootDir = findMonorepoRoot();
  const envPath = path.join(rootDir, ".env");
  if (!fs.existsSync(envPath)) return;

  const raw = fs.readFileSync(envPath, "utf8");
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIdx = trimmed.indexOf("=");
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    let value = trimmed.slice(eqIdx + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (process.env[key] === undefined) {
      process.env[key] = value;
    }
  }
}
