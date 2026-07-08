import { memo, useMemo } from "react";
import { motion } from "framer-motion";
import { Clock } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import {
  formatDurationHm,
  getCourseTimeStats,
} from "@/utils/courseTimeStats";

export const CourseProgressNav = memo(function CourseProgressNav() {
  const lessons = useAppStore((s) => s.lessons);
  const selectedCourseId = useAppStore((s) => s.selectedCourseId);
  const selectedLessonId = useAppStore((s) => s.selectedLessonId);
  const progress = useAppStore((s) => s.progress);

  const stats = useMemo(() => {
    const totalCount = lessons.length;
    const courseProgress = selectedCourseId ? progress.courses[selectedCourseId] : undefined;
    const completedCount = courseProgress?.completedLessons.length ?? 0;
    const completionPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
    const remaining = Math.max(0, totalCount - completedCount);

    const { totalSeconds, watchedSeconds, completedSeconds, currentSeconds } =
      getCourseTimeStats(lessons, courseProgress, selectedLessonId);
    const timePct =
      totalSeconds > 0 ? Math.round((watchedSeconds / totalSeconds) * 100) : 0;

    return {
      totalCount,
      completedCount,
      completionPct,
      remaining,
      totalSeconds,
      watchedSeconds,
      timePct,
      watchedLabel: formatDurationHm(watchedSeconds),
      completedLabel: formatDurationHm(completedSeconds),
      currentLabel: formatDurationHm(currentSeconds),
      totalLabel: formatDurationHm(totalSeconds),
    };
  }, [lessons, selectedCourseId, progress, selectedLessonId]);

  if (stats.totalCount === 0) return null;

  return (
    <div
      className="course-progress-nav flex min-w-0 flex-1 items-center gap-2 rounded-full border px-3 py-1.5"
      style={{
        borderColor: "var(--border)",
        backgroundColor: "var(--bg-elevated)",
      }}
      title={`${stats.completedCount} of ${stats.totalCount} lessons · ${stats.watchedLabel} watched (${stats.completedLabel} completed + ${stats.currentLabel} current) / ${stats.totalLabel} total`}
    >
      <span
        className="hidden shrink-0 text-[10px] font-semibold uppercase tracking-wider sm:inline"
        style={{ color: "var(--text-muted)" }}
      >
        Progress
      </span>

      <div
        className="course-progress-nav__track relative h-2 min-w-[72px] flex-1 overflow-hidden rounded-full"
        role="progressbar"
        aria-valuenow={stats.completionPct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`Course progress ${stats.completionPct}%`}
      >
        <motion.div
          className="course-progress-nav__fill absolute inset-y-0 left-0 rounded-full"
          initial={false}
          animate={{ width: `${stats.completionPct}%` }}
          transition={{ duration: 0.4, ease: "easeOut" }}
        />
      </div>

      <span
        className="shrink-0 text-[11px] font-semibold tabular-nums"
        style={{ color: "var(--accent)" }}
      >
        {stats.completionPct}%
      </span>

      <span
        className="hidden shrink-0 text-[11px] tabular-nums md:inline"
        style={{ color: "var(--text-secondary)" }}
      >
        {stats.completedCount}
        <span style={{ color: "var(--text-faint)" }}>/</span>
        {stats.totalCount}
      </span>

      <span
        className="hidden shrink-0 items-center gap-1 text-[10px] tabular-nums sm:inline-flex"
        style={{ color: "var(--text-secondary)" }}
        title={`${stats.completedLabel} completed + ${stats.currentLabel} current / ${stats.totalLabel} total (${stats.timePct}% time)`}
      >
        <Clock className="h-3 w-3 shrink-0" style={{ color: "var(--timer)" }} />
        <span>{stats.watchedLabel}</span>
        <span style={{ color: "var(--text-faint)" }}>/</span>
        <span>{stats.totalLabel}</span>
      </span>

      <span
        className="hidden shrink-0 text-[10px] xl:inline"
        style={{ color: "var(--text-faint)" }}
      >
        · {stats.remaining} left
      </span>
    </div>
  );
});
