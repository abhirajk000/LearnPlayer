import { stat } from "node:fs/promises";
import { basename, dirname } from "node:path";
import type { WebContents } from "electron";
import type { Lesson } from "@/types";
import { getCachedVideoDuration, getCachedVideoDurationByFilename, saveCachedVideoDuration } from "@/database";
import { persistLessonDurationToManifest } from "@/services/courseManifest";
import { probeVideoDuration } from "@/utils/videoMetadata";
import { formatTime } from "@/utils/format";
import { IPC_CHANNELS } from "@/ipc/channels";

interface DurationItem {
  lessonId: string;
  videoPath: string;
}

let prefetchGeneration = 0;

async function fileFingerprint(videoPath: string): Promise<{ size: number; mtimeMs: number } | null> {
  try {
    const fileStat = await stat(videoPath);
    if (!fileStat.isFile() || fileStat.size === 0) return null;
    return { size: fileStat.size, mtimeMs: fileStat.mtimeMs };
  } catch {
    return null;
  }
}

export async function resolveCachedDuration(videoPath: string): Promise<number | null> {
  const fp = await fileFingerprint(videoPath);
  if (!fp) return getCachedVideoDurationByFilename(basename(videoPath));

  const byPath = getCachedVideoDuration(videoPath, fp.size, fp.mtimeMs);
  if (byPath) return byPath;

  return getCachedVideoDurationByFilename(basename(videoPath), fp.size);
}

export function resolveCachedDurationByFilename(videoFile: string): number | null {
  return getCachedVideoDurationByFilename(videoFile);
}

export async function probeAndCacheDuration(videoPath: string): Promise<number | null> {
  const fp = await fileFingerprint(videoPath);
  if (!fp) return null;

  const cached = getCachedVideoDuration(videoPath, fp.size, fp.mtimeMs);
  if (cached) return cached;

  const duration = await probeVideoDuration(videoPath);
  if (duration) {
    saveCachedVideoDuration(videoPath, fp.size, fp.mtimeMs, duration);
  }
  return duration;
}

function withDuration(lesson: Lesson, durationSeconds: number): Lesson {
  return {
    ...lesson,
    durationSeconds,
    duration: formatTime(durationSeconds),
  };
}

export async function hydrateLessonsWithCachedDurations(lessons: Lesson[]): Promise<Lesson[]> {
  return Promise.all(
    lessons.map(async (lesson) => {
      if (lesson.durationSeconds > 0) return lesson;

      let cached: number | null = null;
      if (lesson.videoPath) {
        cached = await resolveCachedDuration(lesson.videoPath);
      }
      if (!cached && lesson.videoFile) {
        cached = resolveCachedDurationByFilename(lesson.videoFile);
      }

      return cached ? withDuration(lesson, cached) : lesson;
    })
  );
}

export function startDurationPrefetch(sender: WebContents, items: DurationItem[]): void {
  const generation = ++prefetchGeneration;
  const pending = items.filter((item) => item.videoPath);

  if (pending.length === 0) return;

  const concurrency = 1;

  const worker = async () => {
    while (pending.length > 0) {
      if (generation !== prefetchGeneration) return;
      const item = pending.shift();
      if (!item) return;

      const duration = await probeAndCacheDuration(item.videoPath);
      if (generation !== prefetchGeneration || !duration) continue;

      const videoFile = basename(item.videoPath);
      const coursePath = dirname(item.videoPath);
      await persistLessonDurationToManifest(coursePath, videoFile, duration);

      if (!sender.isDestroyed()) {
        sender.send(IPC_CHANNELS.DURATION_UPDATED, {
          lessonId: item.lessonId,
          durationSeconds: duration,
        });
      }
    }
  };

  void Promise.all(Array.from({ length: concurrency }, () => worker()));
}

export function cacheVideoDuration(
  videoPath: string,
  durationSeconds: number,
  coursePath?: string
): void {
  void fileFingerprint(videoPath).then(async (fp) => {
    if (fp && durationSeconds > 0) {
      saveCachedVideoDuration(videoPath, fp.size, fp.mtimeMs, durationSeconds);
    }
    const folder = coursePath ?? dirname(videoPath);
    const videoFile = basename(videoPath);
    if (videoFile && folder) {
      await persistLessonDurationToManifest(folder, videoFile, durationSeconds);
    }
  });
}
