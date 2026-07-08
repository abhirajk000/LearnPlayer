import { memo, type MouseEvent } from "react";
import type { LessonStatus } from "@/types";
import { motion } from "framer-motion";
import { Check } from "lucide-react";

interface StatusIconProps {
  status: LessonStatus;
  animate?: boolean;
  onToggle?: (e: MouseEvent<HTMLButtonElement>) => void;
}

export const StatusIcon = memo(function StatusIcon({
  status,
  animate = false,
  onToggle,
}: StatusIconProps) {
  const completed = status === "completed";
  const isCurrent = status === "current";

  const statusClass = [
    "lesson-status",
    completed ? "lesson-status--done" : "",
    isCurrent ? "lesson-status--current" : "",
    !completed && !isCurrent ? "lesson-status--pending" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <motion.button
      type="button"
      onClick={onToggle}
      whileHover={{ scale: 1.08 }}
      whileTap={{ scale: 0.92 }}
      initial={animate ? { scale: 0.4, opacity: 0 } : false}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: "spring", stiffness: 520, damping: 22 }}
      className={statusClass}
      title={completed ? "Mark as incomplete" : "Mark as complete"}
      aria-label={completed ? "Mark lesson incomplete" : "Mark lesson complete"}
    >
      <Check className="lesson-status__icon" strokeWidth={completed ? 3 : 2.5} />
    </motion.button>
  );
});
