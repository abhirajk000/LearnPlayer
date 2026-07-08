import { readdir, stat } from "node:fs/promises";
import { join, extname, basename, dirname } from "node:path";
import type { Course, Lesson, Resource, ResourceKind } from "@/types";
import { naturalSortBy } from "@/utils/naturalSort";
import {
  courseFromManifest,
  findCourseManifests,
  lessonsFromManifest,
  loadManifestForCourse,
  readCourseManifest,
  resourcesFromManifestLesson,
} from "@/services/courseManifest";
import { scanLessonCodeResources } from "@/services/lessonFolder";

const VIDEO_EXTENSIONS = new Set([".mp4", ".mov", ".mkv", ".webm", ".m4v", ".avi"]);
const SKIP_DIRS = new Set([
  "resources",
  ".git",
  "node_modules",
  ".ds_store",
  "src",
  "out",
  "release",
  "dist",
  "dist-node",
  "test-fixtures",
  "scripts",
]);

const IMAGE_EXTENSIONS = new Set([".png", ".jpg", ".jpeg", ".gif", ".webp", ".svg", ".bmp"]);
const NOTE_EXTENSIONS = new Set([".txt", ".md", ".rtf"]);
const ZIP_EXTENSIONS = new Set([".zip", ".rar", ".7z", ".tar", ".gz"]);
const PDF_EXTENSIONS = new Set([".pdf"]);

function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function classifyResource(ext: string): ResourceKind {
  if (PDF_EXTENSIONS.has(ext)) return "pdf";
  if (ZIP_EXTENSIONS.has(ext)) return "zip";
  if (IMAGE_EXTENSIONS.has(ext)) return "image";
  if (NOTE_EXTENSIONS.has(ext)) return "note";
  return "file";
}

function shouldSkipDir(name: string): boolean {
  return SKIP_DIRS.has(name.toLowerCase());
}

function cleanTitle(filename: string): string {
  return basename(filename, extname(filename)).replace(/[-_]/g, " ").trim();
}

async function collectVideoFiles(
  dir: string,
  moduleName: string,
  courseId: string,
  results: Lesson[]
): Promise<void> {
  let entries;
  try {
    entries = await readdir(dir, { withFileTypes: true });
  } catch {
    return;
  }

  const videoFiles: Array<{ name: string; fullPath: string }> = [];
  const subdirs: Array<{ name: string; fullPath: string }> = [];

  for (const entry of entries) {
    const fullPath = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!shouldSkipDir(entry.name)) {
        subdirs.push({ name: entry.name, fullPath });
      }
      continue;
    }
    if (!entry.isFile()) continue;
    const ext = extname(entry.name).toLowerCase();
    if (VIDEO_EXTENSIONS.has(ext)) {
      try {
        const fileStat = await stat(fullPath);
        if (fileStat.size === 0) continue;
      } catch {
        continue;
      }
      videoFiles.push({ name: entry.name, fullPath });
    }
  }

  for (const file of naturalSortBy(videoFiles, (f) => f.name)) {
    const title = cleanTitle(file.name);
    results.push({
      id: `${courseId}-${slugify(file.name)}`,
      courseId,
      title,
      duration: "0:00",
      durationSeconds: 0,
      status: "upcoming",
      module: moduleName,
      videoPath: file.fullPath,
      videoFile: file.name,
      videoAvailable: true,
      order: 0,
    });
  }

  for (const sub of naturalSortBy(subdirs, (d) => d.name)) {
    await collectVideoFiles(sub.fullPath, sub.name, courseId, results);
  }
}

export async function scanCourses(folderPath: string): Promise<Course[]> {
  const entries = await readdir(folderPath, { withFileTypes: true });
  const courses: Course[] = [];
  const manifestPaths = await findCourseManifests(folderPath);

  for (const manifestPath of manifestPaths) {
    const manifest = await readCourseManifest(manifestPath);
    if (!manifest) continue;
    const course = courseFromManifest(manifest, manifestPath);
    if (course.lessonCount > 0) courses.push(course);
  }

  for (const entry of entries) {
    if (!entry.isDirectory() || shouldSkipDir(entry.name)) continue;

    const coursePath = join(folderPath, entry.name);
    const manifest = await loadManifestForCourse(coursePath);
    if (manifest) {
      const course = courseFromManifest(manifest.manifest, manifest.manifestPath);
      if (course.lessonCount > 0) {
        courses.push(course);
        continue;
      }
    }

    const courseId = slugify(entry.name);
    const lessons = await scanVideos(courseId, coursePath);
    const modules = new Set(lessons.map((l) => l.module));

    if (lessons.length === 0) continue;

    courses.push({
      id: courseId,
      title: entry.name,
      path: coursePath,
      moduleCount: modules.size,
      lessonCount: lessons.length,
    });
  }

  if (courses.length === 0) {
    const manifest = await loadManifestForCourse(folderPath);
    if (manifest) {
      const course = courseFromManifest(manifest.manifest, manifest.manifestPath);
      if (course.lessonCount > 0) return [course];
    }

    const courseId = slugify(basename(folderPath));
    const lessons = await scanVideos(courseId, folderPath);
    if (lessons.length > 0) {
      const modules = new Set(lessons.map((l) => l.module));
      courses.push({
        id: courseId,
        title: basename(folderPath),
        path: folderPath,
        moduleCount: modules.size,
        lessonCount: lessons.length,
      });
    }
  }

  return naturalSortBy(courses, (c) => c.title);
}

export async function scanVideos(courseId: string, coursePath: string): Promise<Lesson[]> {
  const manifest = await loadManifestForCourse(coursePath);
  if (manifest && manifest.manifest.id === courseId) {
    return lessonsFromManifest(manifest.manifest);
  }

  const lessons: Lesson[] = [];
  await collectVideoFiles(coursePath, "General", courseId, lessons);

  return lessons.map((lesson, index) => ({
    ...lesson,
    order: index + 1,
  }));
}

async function scanDirectoryResources(
  dir: string,
  lessonId: string,
  resources: Resource[],
  seen: Set<string>
): Promise<void> {
  let entries;
  try {
    entries = await readdir(dir, { withFileTypes: true });
  } catch {
    return;
  }

  for (const entry of entries) {
    if (!entry.isFile()) continue;

    const ext = extname(entry.name).toLowerCase();
    if (VIDEO_EXTENSIONS.has(ext)) continue;

    const fullPath = join(dir, entry.name);
    if (seen.has(fullPath)) continue;
    seen.add(fullPath);

    const fileStat = await stat(fullPath);
    const kind = classifyResource(ext);

    resources.push({
      id: `${lessonId}-${slugify(entry.name)}`,
      lessonId,
      name: entry.name,
      path: fullPath,
      size: formatFileSize(fileStat.size),
      sizeBytes: fileStat.size,
      type: "file",
      kind,
    });
  }
}

export async function scanResources(
  coursePath: string,
  lessonId: string,
  lessonVideoPath: string
): Promise<Resource[]> {
  const codeResources = await scanLessonCodeResources(coursePath, lessonId, lessonVideoPath);
  if (codeResources.length > 0) return codeResources;

  const manifest = await loadManifestForCourse(coursePath);
  if (manifest) {
    const manifestResources = await resourcesFromManifestLesson(
      manifest.manifest,
      lessonId,
      lessonVideoPath
    );
    if (manifestResources.length > 0) return manifestResources;
  }

  const resources: Resource[] = [];
  const seen = new Set<string>();

  const courseResourcesDir = join(coursePath, "Resources");
  await scanDirectoryResources(courseResourcesDir, lessonId, resources, seen);

  const lessonDir = dirname(lessonVideoPath);
  const lessonResourcesDir = join(lessonDir, "Resources");
  await scanDirectoryResources(lessonResourcesDir, lessonId, resources, seen);

  await scanDirectoryResources(lessonDir, lessonId, resources, seen);

  return naturalSortBy(resources, (r) => r.name);
}

export { formatDuration, formatFileSize };
