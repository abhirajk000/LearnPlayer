import { memo, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, Clock, Play, Timer, X } from "lucide-react";
import type { StudyTimerMode } from "@/types";

interface StudyTimerOnboardingModalProps {
  open: boolean;
  onChoose: (choice: { mode: StudyTimerMode; durationSeconds?: number }) => void;
  onSkipForNow: () => void;
}

type OnboardingStep = "mode" | "duration";

export const StudyTimerOnboardingModal = memo(function StudyTimerOnboardingModal({
  open,
  onChoose,
  onSkipForNow,
}: StudyTimerOnboardingModalProps) {
  const [step, setStep] = useState<OnboardingStep>("mode");
  const [hours, setHours] = useState(0);
  const [minutes, setMinutes] = useState(25);

  useEffect(() => {
    if (!open) {
      setStep("mode");
      setHours(0);
      setMinutes(25);
    }
  }, [open]);

  const durationSeconds = hours * 3600 + minutes * 60;
  const canStartTimer = durationSeconds > 0;

  const handleStartTimer = () => {
    if (!canStartTimer) return;
    onChoose({ mode: "countdown", durationSeconds });
  };

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          key="timer-onboarding"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="timer-onboarding-backdrop fixed inset-0 z-[100] flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ type: "spring", stiffness: 380, damping: 32 }}
            className="timer-onboarding-modal relative w-full max-w-[400px] rounded-2xl border p-6 shadow-2xl"
            style={{
              borderColor: "var(--timer-border)",
              backgroundColor: "var(--bg-surface)",
            }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="timer-onboarding-title"
          >
            {step === "mode" ? (
              <>
                <button
                  type="button"
                  onClick={onSkipForNow}
                  title="Not now"
                  aria-label="Not now"
                  className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full transition-colors hover:bg-[var(--hover-bg)]"
                  style={{ color: "var(--text-muted)" }}
                >
                  <X className="h-4 w-4" />
                </button>

                <div className="text-center">
                  <div
                    className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full"
                    style={{
                      backgroundColor: "var(--timer-muted)",
                      color: "var(--timer)",
                    }}
                  >
                    <Timer className="h-5 w-5" />
                  </div>
                  <h2
                    id="timer-onboarding-title"
                    className="text-[18px] font-semibold tracking-tight"
                    style={{ color: "var(--text-primary)" }}
                  >
                    Choose your study timer
                  </h2>
                </div>

                <div className="mt-6 grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => onChoose({ mode: "stopwatch" })}
                    className="timer-onboarding-option flex flex-col items-center gap-2 rounded-xl border px-3 py-5 transition-colors"
                  >
                    <Clock className="h-7 w-7" style={{ color: "var(--timer)" }} />
                    <span className="text-[14px] font-semibold" style={{ color: "var(--text-primary)" }}>
                      Stopwatch
                    </span>
                    <span className="text-center text-[11px] leading-snug" style={{ color: "var(--text-muted)" }}>
                      Count up while you study
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setStep("duration")}
                    className="timer-onboarding-option flex flex-col items-center gap-2 rounded-xl border px-3 py-5 transition-colors"
                  >
                    <Timer className="h-7 w-7" style={{ color: "var(--timer)" }} />
                    <span className="text-[14px] font-semibold" style={{ color: "var(--text-primary)" }}>
                      Timer
                    </span>
                    <span className="text-center text-[11px] leading-snug" style={{ color: "var(--text-muted)" }}>
                      Count down to a set goal
                    </span>
                  </button>
                </div>

                <div className="mt-4 flex justify-center">
                  <button
                    type="button"
                    onClick={onSkipForNow}
                    className="text-[12px] font-medium transition-opacity hover:opacity-80"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    Not now
                  </button>
                </div>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => setStep("mode")}
                  title="Back"
                  aria-label="Back"
                  className="absolute left-3 top-3 flex h-8 w-8 items-center justify-center rounded-full transition-colors hover:bg-[var(--hover-bg)]"
                  style={{ color: "var(--text-muted)" }}
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={onSkipForNow}
                  title="Not now"
                  aria-label="Not now"
                  className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full transition-colors hover:bg-[var(--hover-bg)]"
                  style={{ color: "var(--text-muted)" }}
                >
                  <X className="h-4 w-4" />
                </button>

                <div className="text-center">
                  <div
                    className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full"
                    style={{
                      backgroundColor: "var(--timer-muted)",
                      color: "var(--timer)",
                    }}
                  >
                    <Timer className="h-5 w-5" />
                  </div>
                  <h2
                    id="timer-onboarding-title"
                    className="text-[18px] font-semibold tracking-tight"
                    style={{ color: "var(--text-primary)" }}
                  >
                    Set your timer
                  </h2>
                  <p className="mt-1.5 text-[13px] leading-relaxed" style={{ color: "var(--text-muted)" }}>
                    How long do you want to study?
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-center gap-4">
                  <div className="flex flex-col items-center gap-1.5">
                    <input
                      type="number"
                      min={0}
                      max={23}
                      value={hours}
                      onChange={(e) =>
                        setHours(Math.min(23, Number.parseInt(e.target.value || "0", 10) || 0))
                      }
                      className="study-timer-input h-12 w-14 rounded-xl border p-1 text-center text-lg font-semibold tabular-nums"
                      style={{
                        borderColor: "var(--border)",
                        backgroundColor: "var(--bg-app)",
                        color: "var(--text-primary)",
                      }}
                      aria-label="Hours"
                    />
                    <span className="text-[11px] font-medium" style={{ color: "var(--text-muted)" }}>
                      hours
                    </span>
                  </div>
                  <span className="mb-5 text-2xl font-light" style={{ color: "var(--text-faint)" }}>
                    :
                  </span>
                  <div className="flex flex-col items-center gap-1.5">
                    <input
                      type="number"
                      min={0}
                      max={59}
                      value={minutes}
                      onChange={(e) =>
                        setMinutes(Math.min(59, Number.parseInt(e.target.value || "0", 10) || 0))
                      }
                      className="study-timer-input h-12 w-14 rounded-xl border p-1 text-center text-lg font-semibold tabular-nums"
                      style={{
                        borderColor: "var(--border)",
                        backgroundColor: "var(--bg-app)",
                        color: "var(--text-primary)",
                      }}
                      aria-label="Minutes"
                    />
                    <span className="text-[11px] font-medium" style={{ color: "var(--text-muted)" }}>
                      minutes
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleStartTimer}
                  disabled={!canStartTimer}
                  className="study-timer-action mt-6 flex h-10 w-full items-center justify-center gap-2 rounded-xl text-[13px] font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Play className="h-4 w-4" />
                  Start Timer
                </button>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
});
