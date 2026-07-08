import { readdir, readFile, stat, writeFile } from "node:fs/promises";
import { existsSync, mkdirSync } from "node:fs";
import { homedir } from "node:os";
import { basename, extname, join } from "node:path";
import { app } from "electron";
import type { CourseManifest, CourseManifestLesson, CourseManifestResource, CourseSyncResult } from "@/types/courseManifest";
import { resolveCachedDuration, resolveCachedDurationByFilename } from "@/services/durationCache";
import { readCourseManifest } from "@/services/courseManifest";
import { scanAssignmentFolderByName } from "@/services/lessonFolder";
import { findAssignmentFile, findTheoryFile } from "@/utils/lessonFolder";

export const COURSES_ROOT_FOLDER = join(homedir(), "Movies", "Courses");
export const NAMASTE_REACT_COURSE_FOLDER = join(COURSES_ROOT_FOLDER, "Namaste React");
export const NAMASTE_REACT_COURSE_ID = "namaste-react";
export const COURSE_MANIFEST_FILENAME = `${NAMASTE_REACT_COURSE_ID}.course.json`;

const VIDEO_EXT = new Set([".mp4", ".mov", ".mkv", ".webm", ".m4v", ".avi"]);
const ASSIGNMENTS_DIR = "Namaste React All Asssigments";
const RESOURCE_EXT = new Set([".md", ".txt", ".pdf", ".zip", ".rar", ".7z"]);

function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function episodeSortKey(filename: string): number {
  const base = basename(filename, extname(filename));
  const main = base.match(/(?:episode|e)\s*(\d+(?:\.\d+)?)/i);
  if (main) return parseFloat(main[1]);
  const extra = base.match(/extra\s*-\s*(\d+)/i);
  if (extra) return 100 + parseInt(extra[1], 10);
  if (/optional/i.test(base)) return 200;
  return 999;
}

function titleFromVideo(filename: string): string {
  return basename(filename, extname(filename)).replace(/\s+/g, " ").trim();
}

function seedManifestPath(): string {
  return join(app.getAppPath(), "examples", COURSE_MANIFEST_FILENAME);
}

async function ensureSeedManifest(coursePath: string): Promise<string> {
  const manifestPath = join(coursePath, COURSE_MANIFEST_FILENAME);
  if (existsSync(manifestPath)) return manifestPath;

  const seedPath = seedManifestPath();
  if (existsSync(seedPath)) {
    const raw = await readFile(seedPath, "utf8");
    await writeFile(manifestPath, raw, "utf8");
    return manifestPath;
  }

  const empty: CourseManifest = {
    schema: "learnplayer-course/v1",
    id: NAMASTE_REACT_COURSE_ID,
    title: "Namaste React",
    description: "Add lesson videos to this folder. LearnPlayer scans filenames and saves metadata to JSON.",
    root: ".",
    modules: [{ name: "Episodes", lessons: [] }],
    resources: [],
  };
  await writeFile(manifestPath, `${JSON.stringify(empty, null, 2)}\n`, "utf8");
  return manifestPath;
}

async function scanVideosOnDisk(coursePath: string): Promise<
  Array<{ filename: string; sizeBytes: number; mtimeMs: number }>
> {
  const entries = await readdir(coursePath, { withFileTypes: true });
  const videos: Array<{ filename: string; sizeBytes: number; mtimeMs: number }> = [];

  for (const entry of entries) {
    if (!entry.isFile() || entry.name.startsWith(".")) continue;
    const ext = extname(entry.name).toLowerCase();
    if (!VIDEO_EXT.has(ext)) continue;

    const fullPath = join(coursePath, entry.name);
    const fileStat = await stat(fullPath);
    if (fileStat.size === 0) continue;

    videos.push({
      filename: entry.name,
      sizeBytes: fileStat.size,
      mtimeMs: fileStat.mtimeMs,
    });
  }

  return videos.sort((a, b) => episodeSortKey(a.filename) - episodeSortKey(b.filename));
}

async function scanRootResources(coursePath: string): Promise<CourseManifestResource[]> {
  const entries = await readdir(coursePath, { withFileTypes: true });
  const resources: CourseManifestResource[] = [];

  for (const entry of entries) {
    if (!entry.isFile() || entry.name.startsWith(".")) continue;
    const ext = extname(entry.name).toLowerCase();
    if (!RESOURCE_EXT.has(ext)) continue;
    resources.push({ name: basename(entry.name, ext), path: entry.name });
  }

  return resources;
}

function normalizeKey(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "");
}

async function listAssignmentFolders(coursePath: string): Promise<Map<string, string>> {
  const dir = join(coursePath, ASSIGNMENTS_DIR);
  const map = new Map<string, string>();
  try {
    const entries = await readdir(dir, { withFileTypes: true });
    for (const entry of entries) {
      if (!entry.isDirectory() || entry.name.startsWith(".")) continue;
      map.set(normalizeKey(entry.name), entry.name);
    }
  } catch {
    /* no assignments folder */
  }
  return map;
}

function matchAssignmentFolder(videoName: string, folders: Map<string, string>): string | null {
  const videoKey = normalizeKey(basename(videoName, extname(videoName)));
  if (folders.has(videoKey)) return folders.get(videoKey)!;

  for (const [key, folder] of folders) {
    const episodeNum = videoKey.match(/(?:episode|e)(\d+(?:\.\d+)?)/)?.[1];
    const folderNum = key.match(/(?:episode|e)(\d+(?:\.\d+)?)/)?.[1];
    if (episodeNum && folderNum && episodeNum === folderNum) return folder;
  }
  return null;
}

async function resourcesForEpisode(
  coursePath: string,
  folderName: string
): Promise<CourseManifestResource[]> {
  const folderInfo = await scanAssignmentFolderByName(coursePath, folderName);
  if (!folderInfo) return [];

  const assignment = findAssignmentFile(folderInfo.items);
  const theory = findTheoryFile(folderInfo.items);
  const resources: CourseManifestResource[] = [];

  if (assignment) {
    resources.push({
      name: "Assignment",
      path: `${folderInfo.relativePath}/${assignment.name}`,
    });
  }
  if (theory) {
    resources.push({
      name: "Theory",
      path: `${folderInfo.relativePath}/Theory/${theory.name}`,
    });
  }

  return resources;
}

async function hydrateManifestDurations(
  manifest: CourseManifest,
  coursePath: string
): Promise<CourseManifest> {
  for (const mod of manifest.modules) {
    for (const lesson of mod.lessons) {
      if (lesson.durationSeconds && lesson.durationSeconds > 0) continue;

      const videoPath = join(coursePath, lesson.video);
      let cached: number | null = null;

      if (existsSync(videoPath)) {
        cached = await resolveCachedDuration(videoPath);
      } else {
        cached = resolveCachedDurationByFilename(lesson.video);
      }

      if (cached) {
        lesson.durationSeconds = Math.round(cached * 10) / 10;
      }
    }
  }
  return manifest;
}

function lessonFromVideo(
  filename: string,
  resources: CourseManifestResource[] | undefined,
  available: boolean,
  sizeBytes?: number
): CourseManifestLesson {
  return {
    id: slugify(titleFromVideo(filename)),
    title: titleFromVideo(filename),
    video: filename,
    available,
    ...(sizeBytes ? { sizeBytes } : {}),
    ...(resources?.length ? { resources } : {}),
  };
}

function flattenLessons(manifest: CourseManifest): CourseManifestLesson[] {
  return manifest.modules.flatMap((mod) => mod.lessons);
}

function rebuildModules(lessons: CourseManifestLesson[]): CourseManifest["modules"] {
  const episodes: CourseManifestLesson[] = [];
  const extras: CourseManifestLesson[] = [];
  const optional: CourseManifestLesson[] = [];

  for (const lesson of lessons) {
    if (/^extra\s*-/i.test(lesson.video)) extras.push(lesson);
    else if (/^optional/i.test(lesson.video)) optional.push(lesson);
    else episodes.push(lesson);
  }

  return [
    { name: "Episodes", lessons: episodes },
    ...(extras.length ? [{ name: "Extra", lessons: extras }] : []),
    ...(optional.length ? [{ name: "Optional", lessons: optional }] : []),
  ];
}

async function mergeManifestWithDisk(
  manifest: CourseManifest,
  coursePath: string,
  videosOnDisk: Array<{ filename: string; sizeBytes: number; mtimeMs: number }>
): Promise<CourseManifest> {
  const diskByName = new Map(videosOnDisk.map((v) => [v.filename, v]));
  const assignmentFolders = await listAssignmentFolders(coursePath);
  const existing = flattenLessons(manifest);
  const merged: CourseManifestLesson[] = [];

  for (const lesson of existing) {
    const onDisk = diskByName.get(lesson.video);
    const assignmentFolder = matchAssignmentFolder(lesson.video, assignmentFolders);
    const resources = assignmentFolder
      ? await resourcesForEpisode(coursePath, assignmentFolder)
      : lesson.resources;

    merged.push({
      ...lesson,
      available: Boolean(onDisk),
      sizeBytes: onDisk?.sizeBytes,
      ...(resources?.length ? { resources } : {}),
    });
    if (onDisk) diskByName.delete(lesson.video);
  }

  for (const [filename, meta] of diskByName) {
    const assignmentFolder = matchAssignmentFolder(filename, assignmentFolders);
    const resources = assignmentFolder
      ? await resourcesForEpisode(coursePath, assignmentFolder)
      : undefined;
    merged.push(lessonFromVideo(filename, resources, true, meta.sizeBytes));
  }

  merged.sort((a, b) => episodeSortKey(a.video) - episodeSortKey(b.video) || a.video.localeCompare(b.video));

  const rootResources = await scanRootResources(coursePath);
  const zipResource = rootResources.find((r) => r.path.toLowerCase().endsWith(".zip"));

  return {
    ...manifest,
    root: ".",
    modules: rebuildModules(merged),
    resources: zipResource ? [zipResource] : manifest.resources,
  };
}

export function ensureCourseFolder(coursePath: string = NAMASTE_REACT_COURSE_FOLDER): string {
  mkdirSync(coursePath, { recursive: true });
  return coursePath;
}

export async function syncCourseFolder(
  coursePath: string = NAMASTE_REACT_COURSE_FOLDER
): Promise<CourseSyncResult> {
  ensureCourseFolder(coursePath);
  const manifestPath = await ensureSeedManifest(coursePath);
  const videosOnDisk = await scanVideosOnDisk(coursePath);

  let manifest = await readCourseManifest(manifestPath);
  if (!manifest) {
    manifest = {
      schema: "learnplayer-course/v1",
      id: NAMASTE_REACT_COURSE_ID,
      title: basename(coursePath),
      root: coursePath,
      modules: [{ name: "Episodes", lessons: [] }],
    };
  }

  manifest = await mergeManifestWithDisk(manifest, coursePath, videosOnDisk);
  manifest = await hydrateManifestDurations(manifest, coursePath);
  manifest.root = ".";

  const toWrite = {
    ...manifest,
    root: ".",
    syncedAt: new Date().toISOString(),
    videosOnDisk: videosOnDisk.length,
  };

  await writeFile(manifestPath, `${JSON.stringify(toWrite, null, 2)}\n`, "utf8");

  const lessons = flattenLessons(manifest);
  return {
    coursePath,
    manifestPath,
    videosOnDisk: videosOnDisk.length,
    lessonsInManifest: lessons.length,
    lessonsAvailable: lessons.filter((l) => l.available).length,
  };
}

export function resolveDefaultCoursesFolder(): string {
  ensureCourseFolder(NAMASTE_REACT_COURSE_FOLDER);
  return COURSES_ROOT_FOLDER;
}
