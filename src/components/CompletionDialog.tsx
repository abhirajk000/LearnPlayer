import { memo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, X } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";

export const CompletionDialog = memo(function CompletionDialog() {
  const dialog = useAppStore((s) => s.completionDialog);
  const lessons = useAppStore((s) => s.lessons);
  const closeCompletionDialog = useAppStore((s) => s.closeCompletionDialog);
  const confirmCompletionDialog = useAppStore((s) => s.confirmCompletionDialog);

  const lesson = dialog ? lessons.find((l) => l.id === dialog.lessonId) : null;

  const isUnmark = dialog?.mode === "incomplete-manual";
  const isVideoEnded = dialog?.mode === "complete-ended";

  const title = isUnmark
    ? "Mark as incomplete?"
    : isVideoEnded
      ? "Lesson finished"
      : "Mark as complete?";

  const message = isUnmark
    ? `Remove completion status for "${lesson?.title ?? "this lesson"}"?`
    : isVideoEnded
      ? `You've reached the end of "${lesson?.title ?? "this lesson"}". Mark it as complete?`
      : dialog?.mode === "complete-manual"
        ? "Make sure you have watched that video"
        : `Confirm that you've completed "${lesson?.title ?? "this lesson"}"?`;

  const confirmLabel = isUnmark ? "Yes, mark incomplete" : "Yes, mark complete";

  return (
    <AnimatePresence>
      {dialog && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[60] flex items-center justify-center p-4"
          style={{ backgroundColor: "rgba(0,0,0,0.55)" }}
          onClick={() => closeCompletionDialog()}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.18 }}
            className="glass-panel glass-panel--rounded relative w-full max-w-sm rounded-2xl border p-5 shadow-2xl"
            style={{
              borderColor: "var(--border)",
              backgroundColor: "var(--bg-card)",
              boxShadow: "0 24px 48px var(--shadow-color)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => closeCompletionDialog()}
              className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-lg transition-colors hover:bg-[var(--hover-bg)]"
              style={{ color: "var(--text-muted)" }}
              aria-label="Close"
            >
              <X className="h-4 w-4" />
            </button>

            <div
              className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl"
              style={{
                backgroundColor: isUnmark ? "var(--hover-bg)" : "var(--accent-muted)",
                color: isUnmark ? "var(--text-muted)" : "var(--accent)",
              }}
            >
              <CheckCircle2 className="h-5 w-5" />
            </div>

            <h2 className="text-[16px] font-semibold" style={{ color: "var(--text-primary)" }}>
              {title}
            </h2>
            <p className="mt-2 text-[13px] leading-relaxed" style={{ color: "var(--text-muted)" }}>
              {message}
            </p>

            <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                onClick={() => closeCompletionDialog()}
                className="rounded-xl px-4 py-2.5 text-[13px] font-medium transition-colors hover:bg-[var(--hover-bg)]"
                style={{ color: "var(--text-secondary)" }}
              >
                {isVideoEnded ? "Not yet" : "Cancel"}
              </button>
              <button
                onClick={() => void confirmCompletionDialog()}
                className="rounded-xl px-4 py-2.5 text-[13px] font-semibold text-white"
                style={{ backgroundColor: isUnmark ? "var(--bg-elevated)" : "var(--accent)", color: isUnmark ? "var(--text-primary)" : "var(--text-on-accent)" }}
              >
                {confirmLabel}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
});
