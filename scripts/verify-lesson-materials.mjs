#!/usr/bin/env node
import { readdir, stat } from "node:fs/promises";
import { existsSync } from "node:fs";
import { basename, extname, join } from "node:path";

const COURSE = process.argv[2] ?? join(process.env.HOME, "Movies", "Namaste React");
const ASSIGNMENTS_DIR = "Namaste React All Asssigments";

function normalizeKey(name) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "");
}

function matchAssignmentFolder(videoName, folders) {
  const videoKey = normalizeKey(basename(videoName, extname(videoName)));
  if (folders.has(videoKey)) return folders.get(videoKey);
  for (const [key, folder] of folders) {
    const episodeNum = videoKey.match(/(?:episode|e)(\d+(?:\.\d+)?)/)?.[1];
    const folderNum = key.match(/(?:episode|e)(\d+(?:\.\d+)?)/)?.[1];
    if (episodeNum && folderNum && episodeNum === folderNum) return folder;
  }
  return null;
}

async function listFolders(coursePath) {
  const map = new Map();
  const dir = join(coursePath, ASSIGNMENTS_DIR);
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (entry.isDirectory() && !entry.name.startsWith(".")) {
      map.set(normalizeKey(entry.name), entry.name);
    }
  }
  return map;
}

async function auditFolder(coursePath, folderName) {
  const base = join(coursePath, ASSIGNMENTS_DIR, folderName);
  const entries = await readdir(base, { withFileTypes: true });
  const assign =
    entries.find((e) => e.isFile() && /^assignment\.md$/i.test(e.name))?.name ??
    entries.find((e) => e.isFile() && /^asss?igment\.md$/i.test(e.name))?.name ??
    entries.find((e) => e.isFile() && /assign.*\.md$/i.test(e.name))?.name ??
    "-";
  const theoryDir = entries.find((e) => e.isDirectory() && e.name.toLowerCase() === "theory");
  let theory = "-";
  if (theoryDir) {
    const files = await readdir(join(base, theoryDir.name));
    theory = files.find((f) => f.endsWith(".md")) ?? "-";
  }
  const codeDir = entries.find((e) => e.isDirectory() && e.name.toLowerCase() === "code");
  let codeCount = 0;
  if (codeDir) {
    const walk = async (dir) => {
      for (const e of await readdir(dir, { withFileTypes: true })) {
        const p = join(dir, e.name);
        if (e.isDirectory()) await walk(p);
        else if (e.isFile() && !e.name.startsWith(".")) codeCount++;
      }
    };
    await walk(join(base, codeDir.name));
  }
  return { assign, theory, codeCount };
}

const manifest = JSON.parse(
  await (await import("node:fs/promises")).readFile(join(COURSE, "namaste-react.course.json"), "utf8")
);
const folders = await listFolders(COURSE);

for (const mod of manifest.modules) {
  for (const lesson of mod.lessons) {
    const folder = matchAssignmentFolder(lesson.video, folders);
    if (!folder) {
      console.log(`${lesson.title} -> (no folder)`);
      continue;
    }
    const audit = await auditFolder(COURSE, folder);
    console.log(
      `${lesson.title} -> ${folder} | theory:${audit.theory} | assign:${audit.assign} | code:${audit.codeCount} files`
    );
  }
}
