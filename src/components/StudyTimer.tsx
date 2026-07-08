import { memo, useCallback, useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Clock, Play, Pause, RotateCcw, Timer } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import type { StudyTimerMode } from "@/types";

function pad2(n: number): string {
  return String(Math.max(0, Math.min(99, n))).padStart(2, "0");
}

function formatStopwatch(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  if (h > 0) return `${h}:${pad2(m)}:${pad2(s)}`;
  return `${pad2(m)}:${pad2(s)}`;
}

export const StudyTimer = memo(function StudyTimer() {
  const studyTimerMode = useAppStore((s) => s.settings.studyTimerMode);
  const updateSettings = useAppStore((s) => s.updateSettings);
  const autostartRequest = useAppStore((s) => s.studyTimerAutostartRequest);
  const clearStudyTimerAutostart = useAppStore((s) => s.clearStudyTimerAutostart);

  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<StudyTimerMode>(studyTimerMode);
  const [running, setRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [remaining, setRemaining] = useState(0);
  const [hours, setHours] = useState(0);
  const [minutes, setMinutes] = useState(25);

  const rootRef = useRef<HTMLDivElement>(null);
  const startedAtRef = useRef<number | null>(null);
  const baseElapsedRef = useRef(0);
  const baseRemainingRef = useRef(0);

  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    setMode(studyTimerMode);
  }, [studyTimerMode]);

  const selectMode = useCallback(
    (next: StudyTimerMode) => {
      setMode(next);
      void updateSettings({ studyTimerMode: next });
    },
    [updateSettings]
  );

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) close();
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("mousedown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, close]);

  useEffect(() => {
    if (!running) return;

    const tick = () => {
      if (startedAtRef.current === null) return;
      const delta = (Date.now() - startedAtRef.current) / 1000;

      if (mode === "stopwatch") {
        setElapsed(baseElapsedRef.current + delta);
        return;
      }

      const next = Math.max(0, baseRemainingRef.current - delta);
      setRemaining(next);
      if (next <= 0) {
        setRunning(false);
        startedAtRef.current = null;
      }
    };

    tick();
    const id = window.setInterval(tick, 200);
    return () => window.clearInterval(id);
  }, [running, mode]);

  const beginSession = useCallback(
    (activeMode: StudyTimerMode, durationOverride?: number) => {
      setMode(activeMode);
      setOpen(false);

      if (activeMode === "countdown") {
        const total = durationOverride ?? hours * 3600 + minutes * 60;
        if (total <= 0) return;
        const nextHours = Math.floor(total / 3600);
        const nextMinutes = Math.floor((total % 3600) / 60);
        setHours(nextHours);
        setMinutes(nextMinutes);
        baseRemainingRef.current = total;
        setRemaining(total);
        baseElapsedRef.current = 0;
        setElapsed(0);
      } else {
        baseElapsedRef.current = 0;
        setElapsed(0);
        baseRemainingRef.current = 0;
        setRemaining(0);
      }

      startedAtRef.current = Date.now();
      setRunning(true);
    },
    [hours, minutes]
  );

  const start = useCallback(() => {
    if (mode === "countdown") {
      const total = hours * 3600 + minutes * 60;
      if (total <= 0 && remaining <= 0) return;
      if (remaining > 0 && remaining < total) {
        startedAtRef.current = Date.now();
        setRunning(true);
        setOpen(false);
        return;
      }
      beginSession(mode);
      return;
    }

    if (elapsed > 0 && !running) {
      baseElapsedRef.current = elapsed;
      startedAtRef.current = Date.now();
      setRunning(true);
      setOpen(false);
      return;
    }

    beginSession(mode);
  }, [mode, running, hours, minutes, elapsed, remaining, beginSession]);

  useEffect(() => {
    if (!autostartRequest) return;
    beginSession(autostartRequest.mode, autostartRequest.durationSeconds);
    clearStudyTimerAutostart();
  }, [autostartRequest, beginSession, clearStudyTimerAutostart]);

  const pause = useCallback(() => {
    if (startedAtRef.current !== null) {
      const delta = (Date.now() - startedAtRef.current) / 1000;
      if (mode === "stopwatch") {
        baseElapsedRef.current += delta;
        setElapsed(baseElapsedRef.current);
      } else {
        baseRemainingRef.current = Math.max(0, baseRemainingRef.current - delta);
        setRemaining(baseRemainingRef.current);
      }
    }
    startedAtRef.current = null;
    setRunning(false);
  }, [mode]);

  const reset = useCallback(() => {
    startedAtRef.current = null;
    baseElapsedRef.current = 0;
    baseRemainingRef.current = 0;
    setRunning(false);
    setElapsed(0);
    setRemaining(0);
  }, [mode]);

  const displayTime =
    mode === "stopwatch" ? formatStopwatch(elapsed) : formatStopwatch(remaining);

  const sessionActive = running || elapsed > 0 || remaining > 0;

  const primaryLabel = running
    ? "Pause"
    : mode === "stopwatch"
      ? elapsed > 0
        ? "Resume"
        : "Start Stopwatch"
      : remaining > 0 && remaining < hours * 3600 + minutes * 60
        ? "Resume"
        : "Start Timer";

  const handleTriggerClick = useCallback(() => {
    if (running) {
      pause();
      return;
    }
    setOpen((v) => !v);
  }, [running, pause]);

  return (
    <div ref={rootRef} className="relative shrink-0">
      <motion.button
        type="button"
        onClick={handleTriggerClick}
        whileHover={{ scale: 1.03 }}
        whileTap={{ scale: 0.97 }}
        title={running ? "Pause" : "Study timer"}
        aria-label={running ? "Pause" : "Study timer"}
        aria-expanded={open}
        className={[
          "study-timer-trigger flex h-7 items-center rounded-full",
          sessionActive ? "study-timer-trigger--active cursor-pointer gap-1.5 px-2" : "w-7 justify-center",
          open ? "study-timer-trigger--active" : "",
        ].join(" ")}
      >
        {sessionActive ? (
          <>
            {running ? <Pause className="h-3.5 w-3.5 shrink-0" /> : <Play className="h-3.5 w-3.5 shrink-0" />}
            <span className="study-timer-display select-none text-sm font-semibold tabular-nums leading-none">
              {displayTime}
            </span>
          </>
        ) : (
          <Timer className="h-4 w-4" />
        )}
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -4, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.15 }}
            className="study-timer-popover surface-popover absolute right-0 top-[calc(100%+6px)] z-50 w-[192px] rounded-xl border p-3 shadow-lg"
            style={{
              boxShadow: "0 12px 32px color-mix(in srgb, var(--timer) 18%, transparent)",
            }}
            role="dialog"
            aria-label="Study timer"
          >
            <div className="flex w-full gap-2">
              <button
                type="button"
                onClick={() => {
                  selectMode("stopwatch");
                  reset();
                }}
                className={[
                  "flex h-[72px] w-[calc(50%-4px)] flex-col items-center justify-center gap-1.5 rounded-lg border px-2 py-1 text-[11px] transition-colors",
                  mode === "stopwatch" ? "study-timer-mode--active" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
                style={{
                  borderColor: mode === "stopwatch" ? "var(--timer)" : "var(--border)",
                  color: mode === "stopwatch" ? "var(--text-primary)" : "var(--text-muted)",
                }}
              >
                <Clock className="study-timer-mode-icon h-5 w-5" />
                Stopwatch
              </button>

              <button
                type="button"
                onClick={() => {
                  selectMode("countdown");
                  reset();
                }}
                className={[
                  "flex h-[72px] w-[calc(50%-4px)] flex-col items-center justify-center gap-1.5 rounded-lg border px-2 py-1 text-[11px] transition-colors",
                  mode === "countdown" ? "study-timer-mode--active" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
                style={{
                  borderColor: mode === "countdown" ? "var(--timer)" : "var(--border)",
                  color: mode === "countdown" ? "var(--text-primary)" : "var(--text-muted)",
                }}
              >
                <Timer className="study-timer-mode-icon h-5 w-5" />
                Timer
              </button>
            </div>

            {mode === "countdown" && !running && remaining === 0 && (
              <div className="mt-3 flex items-center justify-center gap-2">
                <div className="flex items-end gap-1">
                  <input
                    type="number"
                    min={0}
                    max={23}
                    value={hours}
                    onChange={(e) => setHours(Math.min(23, Number.parseInt(e.target.value || "0", 10) || 0))}
                    className="study-timer-input h-8 w-8 rounded-md border p-1 text-center text-sm font-medium"
                    style={{ borderColor: "var(--border)", backgroundColor: "var(--bg-app)", color: "var(--text-primary)" }}
                  />
                  <span className="text-[10px]" style={{ color: "var(--text-faint)" }}>
                    hr
                  </span>
                </div>
                <div className="flex items-end gap-1">
                  <input
                    type="number"
                    min={0}
                    max={59}
                    value={minutes}
                    onChange={(e) => setMinutes(Math.min(59, Number.parseInt(e.target.value || "0", 10) || 0))}
                    className="study-timer-input h-8 w-8 rounded-md border p-1 text-center text-sm font-medium"
                    style={{ borderColor: "var(--border)", backgroundColor: "var(--bg-app)", color: "var(--text-primary)" }}
                  />
                  <span className="text-[10px]" style={{ color: "var(--text-faint)" }}>
                    min
                  </span>
                </div>
              </div>
            )}

            {(running || elapsed > 0 || (mode === "countdown" && remaining > 0)) && (
              <p
                className="study-timer-display mt-3 text-center text-xl font-semibold tabular-nums tracking-tight"
              >
                {displayTime}
              </p>
            )}

            <div className="mt-3 flex gap-2">
              <button
                type="button"
                onClick={running ? pause : start}
                className="study-timer-action flex h-8 flex-1 items-center justify-center gap-1.5 rounded-lg text-[12px] font-semibold text-white"
              >
                {running ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                {primaryLabel}
              </button>
              {(elapsed > 0 || remaining > 0) && (
                <button
                  type="button"
                  onClick={reset}
                  title="Reset"
                  aria-label="Reset"
                  className="flex h-8 w-8 items-center justify-center rounded-lg border"
                  style={{ borderColor: "var(--border)", color: "var(--text-muted)" }}
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
});
