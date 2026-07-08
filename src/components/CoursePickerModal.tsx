import { memo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ChevronRight } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";

export const CoursePickerModal = memo(function CoursePickerModal() {
  const coursePickerOpen = useAppStore((s) => s.coursePickerOpen);
  const setCoursePickerOpen = useAppStore((s) => s.setCoursePickerOpen);
  const courses = useAppStore((s) => s.courses);
  const selectedCourseId = useAppStore((s) => s.selectedCourseId);
  const selectCourse = useAppStore((s) => s.selectCourse);

  return (
    <AnimatePresence>
      {coursePickerOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center"
          style={{ backgroundColor: "rgba(0,0,0,0.6)" }}
          onClick={() => setCoursePickerOpen(false)}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.18 }}
            className="relative w-full max-w-md rounded-2xl border p-6"
            style={{ borderColor: "var(--border)", backgroundColor: "var(--bg-card)" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-[16px] font-semibold text-white">Select Course</h2>
              <motion.button
                onClick={() => setCoursePickerOpen(false)}
                whileHover={{ scale: 1.05, backgroundColor: "rgba(255,255,255,0.06)" }}
                whileTap={{ scale: 0.95 }}
                className="flex h-8 w-8 items-center justify-center rounded-full text-white/60 hover:text-white"
              >
                <X className="h-4 w-4" />
              </motion.button>
            </div>

            <div className="max-h-80 space-y-1 overflow-y-auto">
              {courses.length === 0 ? (
                <p className="py-4 text-center text-[13px] text-white/40">No courses found</p>
              ) : (
                courses.map((course) => (
                  <motion.button
                    key={course.id}
                    onClick={() => void selectCourse(course.id)}
                    whileHover={{ backgroundColor: "var(--bg-elevated)" }}
                    className="flex w-full items-center justify-between rounded-xl px-4 py-3 text-left"
                    style={{
                      backgroundColor: course.id === selectedCourseId ? "var(--accent-muted)" : "transparent",
                    }}
                  >
                    <div>
                      <p className="text-[13px] font-medium text-white/90">{course.title}</p>
                      <p className="text-[11px] text-white/35">{course.lessonCount} lessons</p>
                    </div>
                    <ChevronRight className="h-4 w-4 text-white/30" />
                  </motion.button>
                ))
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
});
