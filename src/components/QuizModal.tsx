import { memo, useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, RotateCcw, Sparkles, Trophy, X, XCircle } from "lucide-react";
import type { LessonQuiz } from "@/types/quiz";

interface QuizModalProps {
  open: boolean;
  quiz: LessonQuiz | null;
  onClose: () => void;
}

type Phase = "quiz" | "results";

export const QuizModal = memo(function QuizModal({ open, quiz, onClose }: QuizModalProps) {
  const [phase, setPhase] = useState<Phase>("quiz");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [selected, setSelected] = useState<string | null>(null);
  const [revealed, setRevealed] = useState(false);

  const questions = quiz?.questions ?? [];
  const current = questions[currentIndex];
  const total = questions.length;

  const score = useMemo(() => {
    if (!quiz) return 0;
    return quiz.questions.filter((q) => answers[q.id] === q.correctOptionId).length;
  }, [answers, quiz]);

  const reset = useCallback(() => {
    setPhase("quiz");
    setCurrentIndex(0);
    setAnswers({});
    setSelected(null);
    setRevealed(false);
  }, []);

  useEffect(() => {
    if (open) reset();
  }, [open, quiz, reset]);

  const handleClose = () => {
    onClose();
    reset();
  };

  const handleSelect = (optionId: string) => {
    if (revealed || !current) return;
    setSelected(optionId);
  };

  const handleCheck = () => {
    if (!selected || !current) return;
    setAnswers((prev) => ({ ...prev, [current.id]: selected }));
    setRevealed(true);
  };

  const handleNext = () => {
    if (currentIndex < total - 1) {
      setCurrentIndex((i) => i + 1);
      setSelected(null);
      setRevealed(false);
      return;
    }
    setPhase("results");
  };

  if (!quiz) return null;

  const isCorrect = revealed && selected === current?.correctOptionId;
  const progress = ((currentIndex + (revealed ? 1 : 0)) / total) * 100;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="quiz-modal-backdrop fixed inset-0 z-50 flex items-center justify-center p-4"
          onClick={handleClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.2 }}
            className="quiz-modal glass-panel glass-panel--rounded relative flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border"
            style={{ borderColor: "var(--border)" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="quiz-modal-header flex items-start justify-between gap-3 border-b px-5 py-4" style={{ borderColor: "var(--border)" }}>
              <div className="min-w-0">
                <div className="mb-1 flex items-center gap-2">
                  <Sparkles className="h-4 w-4 shrink-0" style={{ color: "var(--accent)" }} />
                  <span className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: "var(--accent)" }}>
                    Quiz
                  </span>
                </div>
                <h2 className="text-[16px] font-semibold leading-snug" style={{ color: "var(--text-primary)" }}>
                  {quiz.title}
                </h2>
                <p className="mt-0.5 text-[12px]" style={{ color: "var(--text-muted)" }}>
                  {quiz.subtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={handleClose}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-[var(--hover-bg)]"
                style={{ color: "var(--text-muted)" }}
                aria-label="Close quiz"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {phase === "quiz" && current && (
              <>
                <div className="px-5 pt-4">
                  <div className="mb-2 flex items-center justify-between text-[11px] font-medium" style={{ color: "var(--text-muted)" }}>
                    <span>
                      Question {currentIndex + 1} of {total}
                    </span>
                    <span>{Math.round(progress)}%</span>
                  </div>
                  <div className="quiz-progress-track h-1.5 overflow-hidden rounded-full" style={{ backgroundColor: "var(--sidebar-track)" }}>
                    <motion.div
                      className="quiz-progress-fill h-full rounded-full"
                      animate={{ width: `${progress}%` }}
                      transition={{ duration: 0.3 }}
                    />
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto px-5 py-4">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={current.id}
                      initial={{ opacity: 0, x: 16 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -16 }}
                      transition={{ duration: 0.2 }}
                      className="space-y-4"
                    >
                      <p className="text-[15px] font-semibold leading-snug" style={{ color: "var(--text-primary)" }}>
                        {current.question}
                      </p>

                      <div className="space-y-2">
                        {current.options.map((option) => {
                          const isSelected = selected === option.id;
                          const isAnswer = option.id === current.correctOptionId;
                          let optionClass = "quiz-option";
                          if (revealed) {
                            if (isAnswer) optionClass += " quiz-option--correct";
                            else if (isSelected) optionClass += " quiz-option--wrong";
                          } else if (isSelected) {
                            optionClass += " quiz-option--selected";
                          }

                          return (
                            <button
                              key={option.id}
                              type="button"
                              disabled={revealed}
                              onClick={() => handleSelect(option.id)}
                              className={optionClass}
                            >
                              <span className="quiz-option-letter">{option.id.toUpperCase()}</span>
                              <span className="flex-1 text-left text-[13px] leading-snug">{option.label}</span>
                              {revealed && isAnswer && (
                                <CheckCircle2 className="h-4 w-4 shrink-0" style={{ color: "#10b981" }} />
                              )}
                              {revealed && isSelected && !isAnswer && (
                                <XCircle className="h-4 w-4 shrink-0" style={{ color: "#ef4444" }} />
                              )}
                            </button>
                          );
                        })}
                      </div>

                      {revealed && (
                        <motion.div
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="quiz-explanation rounded-xl border px-3.5 py-3 text-[12.5px] leading-relaxed"
                          style={{
                            borderColor: isCorrect ? "rgba(16,185,129,0.35)" : "rgba(239,68,68,0.3)",
                            backgroundColor: isCorrect ? "rgba(16,185,129,0.08)" : "rgba(239,68,68,0.06)",
                            color: "var(--text-secondary)",
                          }}
                        >
                          <span className="font-semibold" style={{ color: isCorrect ? "#10b981" : "#ef4444" }}>
                            {isCorrect ? "Correct! " : "Not quite. "}
                          </span>
                          {current.explanation}
                        </motion.div>
                      )}
                    </motion.div>
                  </AnimatePresence>
                </div>

                <div className="flex items-center justify-end gap-2 border-t px-5 py-4" style={{ borderColor: "var(--border)" }}>
                  {!revealed ? (
                    <button
                      type="button"
                      onClick={handleCheck}
                      disabled={!selected}
                      className="quiz-primary-btn rounded-full px-5 py-2 text-[13px] font-semibold disabled:opacity-40"
                    >
                      Check answer
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleNext}
                      className="quiz-primary-btn rounded-full px-5 py-2 text-[13px] font-semibold"
                    >
                      {currentIndex < total - 1 ? "Next question" : "See results"}
                    </button>
                  )}
                </div>
              </>
            )}

            {phase === "results" && (
              <div className="flex flex-1 flex-col items-center justify-center px-5 py-10 text-center">
                <div
                  className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl"
                  style={{ background: "linear-gradient(135deg, var(--accent), var(--accent-hover))" }}
                >
                  <Trophy className="h-8 w-8" style={{ color: "var(--text-on-accent)" }} />
                </div>
                <h3 className="text-[20px] font-bold" style={{ color: "var(--text-primary)" }}>
                  {score === total ? "Perfect score!" : score >= 3 ? "Well done!" : "Keep practicing!"}
                </h3>
                <p className="mt-2 text-[14px]" style={{ color: "var(--text-secondary)" }}>
                  You got <strong style={{ color: "var(--accent)" }}>{score}</strong> out of{" "}
                  <strong>{total}</strong> correct
                </p>
                <div className="mt-6 flex gap-2">
                  <button
                    type="button"
                    onClick={reset}
                    className="flex items-center gap-1.5 rounded-full border px-4 py-2 text-[13px] font-medium transition-colors hover:bg-[var(--hover-bg)]"
                    style={{ borderColor: "var(--border)", color: "var(--text-secondary)" }}
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Try again
                  </button>
                  <button type="button" onClick={handleClose} className="quiz-primary-btn rounded-full px-4 py-2 text-[13px] font-semibold">
                    Done
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
});
