#!/usr/bin/env node
/**
 * QA filesystem & sorting tests (no Electron required)
 */
import { readdir, stat, mkdir, writeFile } from "node:fs/promises";
import { join, extname, basename } from "node:path";
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");
const FIXTURES = join(ROOT, "test-fixtures");

function naturalCompare(a, b) {
  return a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" });
}

function naturalSortBy(items, key) {
  return [...items].sort((a, b) => naturalCompare(key(a), key(b)));
}

const VIDEO_EXTENSIONS = new Set([".mp4", ".mov", ".mkv", ".webm", ".m4v", ".avi"]);

async function collectVideos(dir, results) {
  const entries = await readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = join(dir, entry.name);
    if (entry.isDirectory()) {
      await collectVideos(fullPath, results);
      continue;
    }
    if (!entry.isFile()) continue;
    const ext = extname(entry.name).toLowerCase();
    if (!VIDEO_EXTENSIONS.has(ext)) continue;
    const st = await stat(fullPath);
    if (st.size === 0) continue;
    results.push(entry.name);
  }
}

async function setupFixtures() {
  await mkdir(FIXTURES, { recursive: true });

  const multi = join(FIXTURES, "multi-course");
  await mkdir(join(multi, "Course Alpha", "Module 1"), { recursive: true });
  await mkdir(join(multi, "Course Beta"), { recursive: true });
  await mkdir(join(multi, "Unicode 日本語"), { recursive: true });
  await writeFile(join(multi, "Course Alpha", "Module 1", "Episode-10.mp4"), "fake");
  await writeFile(join(multi, "Course Alpha", "Module 1", "Episode-2.mp4"), "fake");
  await writeFile(join(multi, "Course Alpha", "Module 1", "Episode-1.mp4"), "fake");
  await writeFile(join(multi, "Course Beta", "lesson.mov"), "fake");
  await writeFile(join(multi, "Unicode 日本語", "レッスン 1.mp4"), "fake");

  const flat = join(FIXTURES, "flat-course");
  await mkdir(flat, { recursive: true });
  await writeFile(join(flat, "Episode 1.mov"), "fake-video-content");

  const empty = join(FIXTURES, "empty");
  await mkdir(empty, { recursive: true });

  const withResources = join(FIXTURES, "with-resources");
  await mkdir(join(withResources, "Resources"), { recursive: true });
  await writeFile(join(withResources, "lesson.mp4"), "fake");
  await writeFile(join(withResources, "Resources", "notes.txt"), "notes");
  await writeFile(join(withResources, "Resources", "slides.pdf"), "%PDF");

  const zeroByte = join(FIXTURES, "zero-byte");
  await mkdir(zeroByte, { recursive: true });
  await writeFile(join(zeroByte, "empty.mp4"), "");
}

const results = { passed: [], failed: [], warnings: [] };

function pass(name) {
  results.passed.push(name);
  console.log(`✅ ${name}`);
}

function fail(name, detail) {
  results.failed.push({ name, detail });
  console.log(`❌ ${name}: ${detail}`);
}

function warn(name, detail) {
  results.warnings.push({ name, detail });
  console.log(`⚠️  ${name}: ${detail}`);
}

async function run() {
  console.log("\n=== QA Filesystem Tests ===\n");
  await setupFixtures();

  // Natural sort
  const sorted = naturalSortBy(
    ["Episode-10", "Episode-2", "Episode-1"],
    (s) => s
  );
  if (JSON.stringify(sorted) === JSON.stringify(["Episode-1", "Episode-2", "Episode-10"])) {
    pass("Natural sort: Episode-1,2,10 order");
  } else {
    fail("Natural sort", `got ${sorted.join(",")}`);
  }

  // Multi course detection
  const courses = (await readdir(join(FIXTURES, "multi-course"), { withFileTypes: true }))
    .filter((e) => e.isDirectory())
    .map((e) => e.name);
  if (courses.length === 3) {
    pass("Multi-course folder: 3 courses detected");
  } else {
    fail("Multi-course detection", `expected 3, got ${courses.length}`);
  }

  // Episode order in module
  const moduleDir = join(FIXTURES, "multi-course", "Course Alpha", "Module 1");
  const episodes = [];
  await collectVideos(moduleDir, episodes);
  const ordered = naturalSortBy(episodes, (n) => n);
  if (ordered[0]?.includes("Episode-1") && ordered[2]?.includes("Episode-10")) {
    pass("Nested folder natural video order");
  } else {
    fail("Nested video order", ordered.join(", "));
  }

  // MOV support
  const movVideos = [];
  await collectVideos(join(FIXTURES, "multi-course", "Course Beta"), movVideos);
  if (movVideos.some((v) => v.endsWith(".mov"))) {
    pass("MOV file detection");
  } else {
    fail("MOV detection", "lesson.mov not found");
  }

  // Unicode
  const unicodeVideos = [];
  await collectVideos(join(FIXTURES, "multi-course", "Unicode 日本語"), unicodeVideos);
  if (unicodeVideos.length === 1) {
    pass("Unicode folder and filename");
  } else {
    fail("Unicode support", `found ${unicodeVideos.length} videos`);
  }

  // Flat course
  const flatVideos = [];
  await collectVideos(join(FIXTURES, "flat-course"), flatVideos);
  if (flatVideos.length === 1 && flatVideos[0].includes("Episode 1")) {
    pass("Flat folder with spaced filename");
  } else {
    fail("Flat course", flatVideos.join(", "));
  }

  // Empty folder
  const emptyVideos = [];
  await collectVideos(join(FIXTURES, "empty"), emptyVideos);
  if (emptyVideos.length === 0) {
    pass("Empty folder: no crash, zero videos");
  } else {
    fail("Empty folder", `unexpected videos: ${emptyVideos.length}`);
  }

  // Zero-byte skip
  const zeroVideos = [];
  await collectVideos(join(FIXTURES, "zero-byte"), zeroVideos);
  if (zeroVideos.length === 0) {
    pass("Zero-byte video skipped");
  } else {
    fail("Zero-byte handling", "zero-byte file included");
  }

  // Resources exist
  const resDir = join(FIXTURES, "with-resources", "Resources");
  const resources = await readdir(resDir);
  if (resources.includes("notes.txt") && resources.includes("slides.pdf")) {
    pass("Resources folder contents");
  } else {
    fail("Resources", resources.join(", "));
  }

  // Completion threshold math
  const THRESHOLD = 0.95;
  const cases = [
    [50, false],
    [80, false],
    [94, false],
    [94.9, false],
    [95, true],
    [99, true],
    [100, true],
  ];
  let thresholdOk = true;
  for (const [pct, expected] of cases) {
    const completed = pct >= THRESHOLD * 100;
    if (completed !== expected) {
      thresholdOk = false;
      fail("Completion threshold", `${pct}% expected ${expected}, got ${completed}`);
    }
  }
  if (thresholdOk) pass("Completion threshold: 95% boundary");

  // VideoFile sample
  const samplePath = join(ROOT, "VideoFile", "Episode 1.mov");
  try {
    const st = await stat(samplePath);
    if (st.size > 0) {
      pass(`Sample video exists: VideoFile/Episode 1.mov (${(st.size / 1024 / 1024).toFixed(1)} MB)`);
    } else {
      warn("Sample video", "Episode 1.mov is zero bytes");
    }
  } catch {
    warn("Sample video", "VideoFile/Episode 1.mov not found");
  }

  console.log("\n=== Summary ===");
  console.log(`Passed: ${results.passed.length}`);
  console.log(`Failed: ${results.failed.length}`);
  console.log(`Warnings: ${results.warnings.length}`);

  process.exit(results.failed.length > 0 ? 1 : 0);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
