import { existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { app } from "electron";

function collectSearchRoots(): string[] {
  const roots: string[] = [];

  try {
    roots.push(app.getAppPath());
  } catch {
    /* ignore */
  }

  try {
    roots.push(process.cwd());
  } catch {
    /* ignore */
  }

  let dir = app.getAppPath();
  for (let i = 0; i < 8; i++) {
    roots.push(dir);
    const parent = dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }

  return [...new Set(roots)];
}

export function resolveDefaultVideoFolder(): string | null {
  for (const root of collectSearchRoots()) {
    const candidate = join(root, "VideoFile");
    if (existsSync(candidate)) return candidate;
  }
  return null;
}
