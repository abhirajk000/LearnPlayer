#!/usr/bin/env node
/**
 * Generate a LearnPlayer course manifest (.course.json) from a course folder.
 * Usage: node scripts/generate-course-manifest.mjs "/path/to/course"
 */
import { readdir, stat, writeFile } from "node:fs/promises";
import { basename, join, extname } from "node:path";

const VIDEO_EXT = new Set([".mp4", ".mov", ".mkv", ".webm", ".m4v", ".avi"]);
const ASSIGNMENTS_DIR = "Namaste React All Asssigments";

function slugify(name) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function normalizeKey(name) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "");
}

function episodeSortKey(filename) {
  const base = basename(filename, extname(filename));
  const main = base.match(/(?:episode|e)\s*(\d+(?:\.\d+)?)/i);
  if (main) return parseFloat(main[1]);
  const extra = base.match(/extra\s*-\s*(\d+)/i);
  if (extra) return 100 + parseInt(extra[1], 10);
  const optional = base.match(/optional/i);
  if (optional) return 200;
  return 999;
}

function titleFromVideo(filename) {
  return basename(filename, extname(filename)).replace(/\s+/g, " ").trim();
}

async function listAssignmentFolders(coursePath) {
  const dir = join(coursePath, ASSIGNMENTS_DIR);
  try {
    const entries = await readdir(dir, { withFileTypes: true });
    const map = new Map();
    for (const entry of entries) {
      if (!entry.isDirectory() || entry.name.startsWith(".")) continue;
      map.set(normalizeKey(entry.name), entry.name);
    }
    return map;
  } catch {
    return new Map();
  }
}

function matchAssignmentFolder(videoName, assignmentFolders) {
  const videoKey = normalizeKey(basename(videoName, extname(videoName)));
  if (assignmentFolders.has(videoKey)) return assignmentFolders.get(videoKey);

  for (const [key, folder] of assignmentFolders) {
    const episodeNum = videoKey.match(/(?:episode|e)(\d+)/)?.[1];
    const folderNum = key.match(/(?:episode|e)(\d+)/)?.[1];
    if (episodeNum && folderNum && episodeNum === folderNum) return folder;
  }
  return null;
}

async function resourcesForEpisode(coursePath, folderName) {
  const base = join(coursePath, ASSIGNMENTS_DIR, folderName);
  const resources = [];

  const assignment = join(base, "Assignment.md");
  try {
    await stat(assignment);
    resources.push({ name: "Assignment", path: `${ASSIGNMENTS_DIR}/${folderName}/Assignment.md` });
  } catch {
    /* skip */
  }

  const theoryDir = join(base, "Theory");
  try {
    const theoryFiles = await readdir(theoryDir);
    const theory = theoryFiles.find((f) => f.endsWith(".md") && !f.startsWith("."));
    if (theory) {
      resources.push({ name: "Theory", path: `${ASSIGNMENTS_DIR}/${folderName}/Theory/${theory}` });
    }
  } catch {
    /* skip */
  }

  return resources;
}

async function main() {
  const coursePath = process.argv[2];
  if (!coursePath) {
    console.error("Usage: node scripts/generate-course-manifest.mjs \"/path/to/course\"");
    process.exit(1);
  }

  const entries = await readdir(coursePath, { withFileTypes: true });
  const videos = [];

  for (const entry of entries) {
    if (!entry.isFile() || entry.name.startsWith(".")) continue;
    const ext = extname(entry.name).toLowerCase();
    if (!VIDEO_EXT.has(ext)) continue;
    const fullPath = join(coursePath, entry.name);
    const fileStat = await stat(fullPath);
    if (fileStat.size === 0) continue;
    videos.push(entry.name);
  }

  videos.sort((a, b) => episodeSortKey(a) - episodeSortKey(b) || a.localeCompare(b));

  const assignmentFolders = await listAssignmentFolders(coursePath);
  const courseTitle = basename(coursePath);
  const courseId = slugify(courseTitle);

  const episodes = [];
  const extras = [];
  const optional = [];

  for (const video of videos) {
    const assignmentFolder = matchAssignmentFolder(video, assignmentFolders);
    const lesson = {
      id: slugify(titleFromVideo(video)),
      title: titleFromVideo(video),
      video,
    };

    if (assignmentFolder) {
      lesson.resources = await resourcesForEpisode(coursePath, assignmentFolder);
    }

    if (/^extra\s*-/i.test(video)) extras.push(lesson);
    else if (/^optional/i.test(video)) optional.push(lesson);
    else episodes.push(lesson);
  }

  const modules = [
    { name: "Episodes", lessons: episodes },
    ...(extras.length ? [{ name: "Extra", lessons: extras }] : []),
    ...(optional.length ? [{ name: "Optional", lessons: optional }] : []),
  ].filter((m) => m.lessons.length > 0);

  const manifest = {
    schema: "learnplayer-course/v1",
    id: courseId,
    title: courseTitle,
    description: `${courseTitle} — local course manifest for LearnPlayer. Rename this file freely; paths are relative to the course folder.`,
    root: ".",
    modules,
    resources: [{ name: "All Assignments (ZIP)", path: "Namaste React All Asssigments.zip" }],
  };

  const outPath = join(coursePath, `${courseId}.course.json`);
  await writeFile(outPath, `${JSON.stringify(manifest, null, 2)}\n`, "utf8");
  console.log(`Wrote ${outPath}`);
  console.log(`Lessons: ${videos.length} videos across ${modules.length} modules`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
