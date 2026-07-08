#!/usr/bin/env node
import { readFile, writeFile, rename } from "node:fs/promises";
import { join } from "node:path";
import { homedir } from "node:os";
import { existsSync } from "node:fs";

function episodeLabel(value) {
  if (typeof value !== "string") return value;
  return value.replace(/^Episode /, "E ");
}

const MANIFEST_PATHS = [
  join(homedir(), "Movies", "Namaste React", "namaste-react.course.json"),
  join(homedir(), "Movies", "Courses", "Namaste React", "namaste-react.course.json"),
  join(homedir(), "Movies", "LocalViDEO", "examples", "namaste-react.course.json"),
  "/Volumes/Abhiraj SSD/Course/Namaste React/namaste-react.course.json",
];

async function updateManifest(manifestPath) {
  if (!existsSync(manifestPath)) {
    console.log(`Skip (missing): ${manifestPath}`);
    return;
  }

  const manifest = JSON.parse(await readFile(manifestPath, "utf8"));
  let count = 0;

  for (const mod of manifest.modules ?? []) {
    for (const lesson of mod.lessons ?? []) {
      if (lesson.title?.startsWith("Episode ")) {
        lesson.title = episodeLabel(lesson.title);
        count++;
      }
      if (lesson.video?.startsWith("Episode ")) {
        lesson.video = episodeLabel(lesson.video);
        count++;
      }
    }
  }

  await writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, "utf8");
  console.log(`Updated ${manifestPath} (${count} fields)`);
}

async function renameLocalVideos() {
  const folders = [
    join(homedir(), "Movies", "Namaste React"),
    join(homedir(), "Movies", "Courses", "Namaste React"),
  ];

  for (const folder of folders) {
    const oldPath = join(folder, "Episode 01 - Inception.mp4");
    const newPath = join(folder, "E 01 - Inception.mp4");
    if (existsSync(oldPath) && !existsSync(newPath)) {
      await rename(oldPath, newPath);
      console.log(`Renamed video: ${newPath}`);
    }
  }
}

for (const path of MANIFEST_PATHS) {
  await updateManifest(path);
}
await renameLocalVideos();
console.log("Done.");
