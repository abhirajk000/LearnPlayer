import { readFile, readdir, stat, writeFile } from "node:fs/promises";
import { basename, dirname, extname, isAbsolute, join, resolve } from "node:path";
import { existsSync } from "node:fs";
import type { Course, Lesson, Resource } from "@/types";
import type { CourseManifest, CourseManifestLesson } from "@/types/courseManifest";
import { formatTime } from "@/utils/format";

const MANIFEST_SUFFIX = ".course.json";

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function isCourseManifestFile(name: string): boolean {
  return name.endsWith(MANIFEST_SUFFIX) && !name.startsWith(".");
}

export function resolveManifestRoot(manifestPath: string, root: string): string {
  if (root === "." || root === "./") return dirname(manifestPath);
  return isAbsolute(root) ? root : resolve(dirname(manifestPath), root);
}

export async function readCourseManifest(manifestPath: string): Promise<CourseManifest | null> {
  try {
    const raw = await readFile(manifestPath, "utf8");
    const parsed = JSON.parse(raw) as CourseManifest;
    if (!parsed?.id || !parsed?.title || !Array.isArray(parsed.modules)) return null;
    parsed.root = resolveManifestRoot(manifestPath, parsed.root ?? ".");
    return parsed;
  } catch {
    return null;
  }
}

export async function findCourseManifests(folderPath: string): Promise<string[]> {
  const manifests: string[] = [];
  try {
    const entries = await readdir(folderPath, { withFileTypes: true });
    for (const entry of entries) {
      if (entry.isFile() && isCourseManifestFile(entry.name)) {
        manifests.push(join(folderPath, entry.name));
      }
    }
  } catch {
    return [];
  }
  return manifests;
}

function lessonFromManifest(
  manifest: CourseManifest,
  moduleName: string,
  item: CourseManifestLesson,
  order: number
): Lesson {
  const videoPath = resolve(manifest.root, item.video);
  const available = existsSync(videoPath);
  const durationSeconds = item.durationSeconds && item.durationSeconds > 0 ? item.durationSeconds : 0;

  return {
    id: `${manifest.id}-${item.id}`,
    courseId: manifest.id,
    title: item.title,
    duration: durationSeconds > 0 ? formatTime(durationSeconds) : "0:00",
    durationSeconds,
    status: "upcoming",
    module: moduleName,
    videoPath,
    videoFile: item.video,
    videoAvailable: available,
    description: item.description,
    order,
  };
}

export function lessonsFromManifest(manifest: CourseManifest): Lesson[] {
  const lessons: Lesson[] = [];
  let order = 1;

  for (const mod of manifest.modules) {
    for (const item of mod.lessons) {
      lessons.push(lessonFromManifest(manifest, mod.name, item, order));
      order += 1;
    }
  }

  return lessons;
}

export function courseFromManifest(manifest: CourseManifest, manifestPath: string): Course {
  const lessons = lessonsFromManifest(manifest);
  const modules = new Set(lessons.map((l) => l.module));

  return {
    id: manifest.id,
    title: manifest.title,
    path: manifest.root,
    description: manifest.description,
    moduleCount: modules.size,
    lessonCount: lessons.length,
    thumbnailPath: manifestPath,
  };
}

async function resourceFromPath(
  lessonId: string,
  name: string,
  absolutePath: string
): Promise<Resource | null> {
  try {
    const fileStat = await stat(absolutePath);
    const ext = extname(absolutePath).toLowerCase();
    const kind =
      ext === ".pdf"
        ? "pdf"
        : ext === ".zip" || ext === ".rar" || ext === ".7z"
          ? "zip"
          : ext === ".md" || ext === ".txt"
            ? "note"
            : "file";

    return {
      id: `${lessonId}-${basename(absolutePath)}`,
      lessonId,
      name,
      path: absolutePath,
      size: formatFileSize(fileStat.size),
      sizeBytes: fileStat.size,
      type: "file",
      kind,
    };
  } catch {
    return null;
  }
}

export async function resourcesFromManifestLesson(
  manifest: CourseManifest,
  lessonId: string,
  lessonVideoPath: string
): Promise<Resource[]> {
  const resources: Resource[] = [];
  const seen = new Set<string>();

  for (const mod of manifest.modules) {
    for (const item of mod.lessons) {
      const fullLessonId = `${manifest.id}-${item.id}`;
      if (fullLessonId !== lessonId) continue;

      for (const res of item.resources ?? []) {
        const abs = resolve(manifest.root, res.path);
        if (seen.has(abs)) continue;
        seen.add(abs);
        const resource = await resourceFromPath(lessonId, res.name, abs);
        if (resource) resources.push(resource);
      }
    }
  }

  for (const res of manifest.resources ?? []) {
    const abs = resolve(manifest.root, res.path);
    if (seen.has(abs)) continue;
    seen.add(abs);
    const resource = await resourceFromPath(lessonId, res.name, abs);
    if (resource) resources.push(resource);
  }

  return resources;
}

export async function loadManifestForCourse(coursePath: string): Promise<{
  manifest: CourseManifest;
  manifestPath: string;
} | null> {
  const manifests = await findCourseManifests(coursePath);
  if (manifests.length === 0) return null;

  const manifestPath = manifests[0];
  const manifest = await readCourseManifest(manifestPath);
  if (!manifest) return null;

  return { manifest, manifestPath };
}

export async function persistLessonDurationToManifest(
  coursePath: string,
  videoFile: string,
  durationSeconds: number
): Promise<void> {
  if (durationSeconds <= 0) return;

  const loaded = await loadManifestForCourse(coursePath);
  if (!loaded) return;

  const { manifest, manifestPath } = loaded;
  let updated = false;
  const rounded = Math.round(durationSeconds * 10) / 10;

  for (const mod of manifest.modules) {
    for (const lesson of mod.lessons) {
      if (lesson.video === videoFile) {
        if (lesson.durationSeconds === rounded) return;
        lesson.durationSeconds = rounded;
        updated = true;
      }
    }
  }

  if (!updated) return;

  const toWrite = {
    ...manifest,
    root: ".",
    syncedAt: new Date().toISOString(),
  };

  await writeFile(manifestPath, `${JSON.stringify(toWrite, null, 2)}\n`, "utf8");
}
