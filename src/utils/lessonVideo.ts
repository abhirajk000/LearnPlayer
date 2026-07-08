import type { Lesson } from "@/types";

/** Path used to match assignment folders — works even when the video file is not on disk. */
export function lessonVideoLookupPath(
  coursePath: string | undefined,
  lesson: Pick<Lesson, "videoPath" | "videoFile"> | undefined
): string | undefined {
  if (!lesson) return undefined;
  if (lesson.videoPath) return lesson.videoPath;
  if (coursePath && lesson.videoFile) {
    const base = coursePath.replace(/[/\\]+$/, "");
    return `${base}/${lesson.videoFile}`;
  }
  return lesson.videoFile;
}
