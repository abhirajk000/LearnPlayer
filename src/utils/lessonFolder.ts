import type { LessonFolderEntry } from "@/types";

export function theorySectionTitle(lessonTitle: string): string {
  const match = lessonTitle.match(/E\s*(\d+(?:\.\d+)?)/i);
  if (match) {
    const raw = match[1];
    const num = raw.includes(".") ? raw : raw.padStart(2, "0");
    return `Episode ${num} - Theory`;
  }
  return "Theory";
}

export function findAssignmentFile(
  items: Array<{ name: string; path: string; type: "file" | "folder" }>
): { name: string; path: string } | null {
  const rootFiles = items.filter((item) => item.type === "file");
  const match =
    rootFiles.find((f) => /^assignment\.md$/i.test(f.name)) ??
    rootFiles.find((f) => /^asss?igment\.md$/i.test(f.name)) ??
    rootFiles.find((f) => /assign.*\.md$/i.test(f.name));
  return match ?? null;
}

export function findTheoryFile(
  items: Array<{
    name: string;
    path: string;
    type: "file" | "folder";
    children?: Array<{ name: string; path: string; type: "file" | "folder" }>;
  }>
): { name: string; path: string } | null {
  const theoryFolder = items.find(
    (item) => item.type === "folder" && item.name.toLowerCase() === "theory"
  );
  if (!theoryFolder?.children?.length) return null;
  return (
    theoryFolder.children.find(
      (item) => item.type === "file" && item.name.toLowerCase().endsWith(".md")
    ) ?? null
  );
}

export function findCodeFolder(
  items: Array<{
    name: string;
    path: string;
    type: "file" | "folder";
    children?: LessonFolderEntry[];
  }>
): { name: string; path: string; children?: LessonFolderEntry[] } | null {
  const folder = items.find((item) => item.type === "folder" && item.name.toLowerCase() === "code");
  return folder ?? null;
}

export function extractLessonMaterialsFromItems(
  items: Array<{
    name: string;
    path: string;
    type: "file" | "folder";
    children?: Array<{ name: string; path: string; type: "file" | "folder" }>;
  }>
) {
  return {
    assignment: findAssignmentFile(items),
    theory: findTheoryFile(items),
  };
}

export function flattenFolderFiles(items: LessonFolderEntry[], depth = 0): LessonFolderEntry[] {
  const out: LessonFolderEntry[] = [];
  for (const item of items) {
    if (item.type === "file") {
      out.push({ ...item, depth });
    }
    if (item.children?.length) {
      out.push(...flattenFolderFiles(item.children, depth + 1));
    }
  }
  return out;
}
