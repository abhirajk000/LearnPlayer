import { memo, useCallback, type MouseEvent } from "react";
import { motion } from "framer-motion";
import type { Lesson } from "@/types";
import { StatusIcon } from "@/components/StatusIcon";
import { useAppStore } from "@/store/useAppStore";

interface LessonRowProps {
  lesson: Lesson;
  isCurrent: boolean;
  recentlyCompleted: boolean;
  displayDuration: string;
  onSelect: (lessonId: string) => void;
}

export const LessonRow = memo(function LessonRow({
  lesson,
  isCurrent,
  recentlyCompleted,
  displayDuration,
  onSelect,
}: LessonRowProps) {
  const openCompletionDialog = useAppStore((s) => s.openCompletionDialog);
  const isCompleted = lesson.status === "completed";
  const isMissing = !lesson.videoAvailable;

  const handleClick = useCallback(() => {
    onSelect(lesson.id);
  }, [lesson.id, onSelect]);

  const handleToggleComplete = useCallback(
    (e: MouseEvent<HTMLButtonElement>) => {
      e.stopPropagation();
      if (isCompleted) {
        openCompletionDialog(lesson.id, "incomplete-manual");
      } else {
        openCompletionDialog(lesson.id, "complete-manual");
      }
    },
    [lesson.id, isCompleted, openCompletionDialog]
  );

  const rowClass = [
    "lesson-row group",
    isCurrent ? "lesson-row--current" : "",
    isCompleted && !isCurrent ? "lesson-row--completed" : "",
    isMissing ? "lesson-row--missing opacity-55" : "",
    !isCurrent && !isCompleted && !isMissing ? "lesson-row--upcoming" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <motion.button
      data-lesson-id={lesson.id}
      onClick={handleClick}
      whileTap={{ scale: 0.985 }}
      layout
      className={rowClass}
    >
      <span className="lesson-row__index">{lesson.order}</span>

      <div className="lesson-row__body min-w-0 flex-1">
        <p className="lesson-row__title truncate">{lesson.title}</p>
        <p className="lesson-row__duration tabular-nums">
          {isMissing && lesson.durationSeconds <= 0 ? "Add video" : displayDuration}
        </p>
      </div>

      <StatusIcon
        status={lesson.status}
        animate={recentlyCompleted}
        onToggle={handleToggleComplete}
      />
    </motion.button>
  );
});
