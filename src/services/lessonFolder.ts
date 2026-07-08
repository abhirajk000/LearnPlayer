import { readdir, readFile, stat } from "node:fs/promises";
import { existsSync } from "node:fs";
import { basename, extname, join } from "node:path";
import type { LessonFolderEntry, LessonFolderInfo, Resource, ResourceKind } from "@/types";
import { formatFileSize } from "@/services/fileSystem";
import { naturalSortBy } from "@/utils/naturalSort";
import {
  findAssignmentFile,
  findCodeFolder,
  findTheoryFile,
  flattenFolderFiles,
} from "@/utils/lessonFolder";

export const ASSIGNMENTS_DIR = "Namaste React All Asssigments";

const TEXT_EXT = new Set([
  ".md",
  ".txt",
  ".js",
  ".jsx",
  ".ts",
  ".tsx",
  ".css",
  ".html",
  ".json",
  ".csv",
]);
const MAX_TEXT_BYTES = 120_000;
const MAX_DEPTH = 4;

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

async function scanFolderEntries(
  absDir: string,
  relDir: string,
  depth: number
): Promise<LessonFolderEntry[]> {
  if (depth > MAX_DEPTH) return [];

  let entries;
  try {
    entries = await readdir(absDir, { withFileTypes: true });
  } catch {
    return [];
  }

  const items: LessonFolderEntry[] = [];

  for (const entry of entries) {
    if (entry.name.startsWith(".")) continue;

    const absPath = join(absDir, entry.name);
    const relPath = relDir ? `${relDir}/${entry.name}` : entry.name;

    if (entry.isDirectory()) {
      const children = await scanFolderEntries(absPath, relPath, depth + 1);
      items.push({
        name: entry.name,
        path: absPath,
        relativePath: relPath,
        type: "folder",
        children,
      });
      continue;
    }

    if (!entry.isFile()) continue;

    const fileStat = await stat(absPath);
    items.push({
      name: entry.name,
      path: absPath,
      relativePath: relPath,
      type: "file",
      size: formatFileSize(fileStat.size),
      sizeBytes: fileStat.size,
    });
  }

  return items.sort((a, b) => {
    if (a.type !== b.type) return a.type === "folder" ? -1 : 1;
    return a.name.localeCompare(b.name, undefined, { numeric: true });
  });
}

export async function scanLessonAssignmentFolder(
  coursePath: string,
  lessonVideoPath: string
): Promise<LessonFolderInfo | null> {
  const videoFile = basename(lessonVideoPath);
  const folders = await listAssignmentFolders(coursePath);
  const folderName = matchAssignmentFolder(videoFile, folders);
  if (!folderName) return null;

  return scanAssignmentFolderByName(coursePath, folderName);
}

export async function scanAssignmentFolderByName(
  coursePath: string,
  folderName: string
): Promise<LessonFolderInfo | null> {
  const relativePath = `${ASSIGNMENTS_DIR}/${folderName}`;
  const folderPath = join(coursePath, relativePath);
  if (!existsSync(folderPath)) return null;

  const items = await scanFolderEntries(folderPath, "", 0);
  return { folderPath, relativePath, items };
}

export async function readTextResource(filePath: string): Promise<string | null> {
  const ext = extname(filePath).toLowerCase();
  if (!TEXT_EXT.has(ext)) return null;

  try {
    const fileStat = await stat(filePath);
    if (!fileStat.isFile() || fileStat.size > MAX_TEXT_BYTES) return null;
    return await readFile(filePath, "utf8");
  } catch {
    return null;
  }
}

function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function classifyResource(ext: string): ResourceKind {
  const lower = ext.toLowerCase();
  if (lower === ".pdf") return "pdf";
  if ([".zip", ".rar", ".7z", ".tar", ".gz"].includes(lower)) return "zip";
  if ([".png", ".jpg", ".jpeg", ".gif", ".webp", ".svg"].includes(lower)) return "image";
  if ([".md", ".txt"].includes(lower)) return "note";
  return "file";
}

function flattenFiles(items: LessonFolderEntry[]): LessonFolderEntry[] {
  return flattenFolderFiles(items);
}

export function extractLessonMaterials(info: LessonFolderInfo) {
  const assignment = findAssignmentFile(info.items);
  const theory = findTheoryFile(info.items);
  const codeFolder = findCodeFolder(info.items);
  const codeFiles = codeFolder?.children ? flattenFiles(codeFolder.children) : [];

  return { assignment, theory, codeFiles };
}

export async function scanLessonCodeResources(
  coursePath: string,
  lessonId: string,
  lessonVideoPath: string
): Promise<Resource[]> {
  const folderInfo = await scanLessonAssignmentFolder(coursePath, lessonVideoPath);
  if (!folderInfo) return [];

  const { codeFiles } = extractLessonMaterials(folderInfo);
  const sorted = naturalSortBy(codeFiles, (file) => file.name);
  return sorted.map((file) => ({
    id: `${lessonId}-${slugify(file.name)}`,
    lessonId,
    name: file.name,
    path: file.path,
    size: file.size ?? "",
    sizeBytes: file.sizeBytes ?? 0,
    type: "file" as const,
    kind: classifyResource(extname(file.name)),
  }));
}
