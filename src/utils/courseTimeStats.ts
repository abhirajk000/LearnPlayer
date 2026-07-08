import type { CourseProgress, Lesson } from "@/types";

function isLessonCompleted(
  lessonId: string,
  courseProgress?: CourseProgress
): boolean {
  if (!courseProgress) return false;
  if (courseProgress.completedLessons.includes(lessonId)) return true;
  return courseProgress.lessons[lessonId]?.completed ?? false;
}

/** Watched seconds for one lesson from saved progress (not live player). */
function getLessonProgressSeconds(
  lesson: Lesson,
  lessonProgress?: { watchPercentage: number; lastPosition: number }
): number {
  if (!lessonProgress) return 0;

  const duration = lesson.durationSeconds;
  if (duration > 0) {
    const fromPct = (lessonProgress.watchPercentage / 100) * duration;
    return Math.min(duration, Math.max(fromPct, lessonProgress.lastPosition));
  }

  return lessonProgress.lastPosition;
}

/**
 * Course time from manifest JSON durations + saved lesson progress.
 * Total = sum of all lesson durationSeconds in the course manifest.
 * Watched = completed lesson durations + progress on the active lesson only.
 */
export function getCourseTimeStats(
  lessons: Lesson[],
  courseProgress?: CourseProgress,
  activeLessonId?: string | null
): {
  totalSeconds: number;
  watchedSeconds: number;
  completedSeconds: number;
  currentSeconds: number;
} {
  let totalSeconds = 0;
  let completedSeconds = 0;
  let currentSeconds = 0;

  for (const lesson of lessons) {
    const duration = lesson.durationSeconds;
    if (duration > 0) totalSeconds += duration;

    if (isLessonCompleted(lesson.id, courseProgress)) {
      if (duration > 0) completedSeconds += duration;
      continue;
    }

    if (lesson.id === activeLessonId) {
      currentSeconds += getLessonProgressSeconds(
        lesson,
        courseProgress?.lessons[lesson.id]
      );
    }
  }

  return {
    totalSeconds,
    watchedSeconds: completedSeconds + currentSeconds,
    completedSeconds,
    currentSeconds,
  };
}

export function formatDurationHm(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return "0m";

  const total = Math.floor(seconds);
  const hrs = Math.floor(total / 3600);
  const mins = Math.floor((total % 3600) / 60);

  if (hrs > 0) return `${hrs}h ${mins}m`;
  return `${mins}m`;
}
