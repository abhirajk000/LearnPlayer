#!/usr/bin/env node
/** Benchmark course scan performance with synthetic fixtures */
import { mkdir, writeFile, rm } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { performance } from "node:perf_hooks";

const __dirname = dirname(fileURLToPath(import.meta.url));
const BENCH = join(__dirname, "..", "test-fixtures", "bench-large");

async function createFixture(count) {
  await rm(BENCH, { recursive: true, force: true });
  const course = join(BENCH, "Large Course");
  await mkdir(course, { recursive: true });
  for (let i = 1; i <= count; i++) {
    const name = `Episode-${String(i).padStart(5, "0")}.mp4`;
    await writeFile(join(course, name), "x");
  }
}

async function scan(dir) {
  const { readdir } = await import("node:fs/promises");
  const { extname } = await import("node:path");
  const videos = [];
  async function walk(d) {
    for (const e of await readdir(d, { withFileTypes: true })) {
      const p = join(d, e.name);
      if (e.isDirectory()) await walk(p);
      else if ([".mp4", ".mov"].includes(extname(e.name).toLowerCase())) videos.push(p);
    }
  }
  await walk(dir);
  return videos;
}

for (const count of [100, 1000, 5000]) {
  await createFixture(count);
  const start = performance.now();
  const found = await scan(BENCH);
  const ms = performance.now() - start;
  console.log(`${count} videos: scanned ${found.length} in ${ms.toFixed(0)}ms`);
}

await rm(BENCH, { recursive: true, force: true });
