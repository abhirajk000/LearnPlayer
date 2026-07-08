import { memo } from "react";
import { ChevronRight, Check } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";

export const CourseBreadcrumb = memo(function CourseBreadcrumb() {
  const course = useAppStore((s) => s.getCurrentCourse());
  const currentLesson = useAppStore((s) => s.getCurrentLesson());
  const selectedCourseId = useAppStore((s) => s.selectedCourseId);
  const progress = useAppStore((s) => s.progress);
  const setCoursePickerOpen = useAppStore((s) => s.setCoursePickerOpen);

  const lessonCompleted =
    currentLesson &&
    selectedCourseId &&
    progress.courses[selectedCourseId]?.lessons[currentLesson.id]?.completed;

  return (
    <nav aria-label="Course navigation" className="flex min-w-0 items-center gap-2">
      <button
        onClick={() => setCoursePickerOpen(true)}
        className="flex min-w-0 items-center gap-2 text-[13px] transition-colors"
      >
        <span className="shrink-0 text-white/45 hover:text-white/65">Course</span>
        <ChevronRight className="h-3.5 w-3.5 shrink-0 text-white/30" />
        <span className="truncate font-medium text-white/90 hover:text-white">
          {course?.title ?? "Select Course"}
        </span>
      </button>

      {currentLesson && (
        <>
          <ChevronRight className="h-3.5 w-3.5 shrink-0 text-white/30" />
          <span className="flex min-w-0 max-w-[220px] items-center gap-1.5 truncate text-[13px] font-medium text-white/90">
            <span className="truncate">{currentLesson.title}</span>
            {lessonCompleted && (
              <span
                className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full"
                style={{ backgroundColor: "rgba(16, 185, 129, 0.15)", color: "#10b981" }}
                title="Lesson completed"
              >
                <Check className="h-2.5 w-2.5" strokeWidth={3} />
              </span>
            )}
          </span>
        </>
      )}
    </nav>
  );
});
