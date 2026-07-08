import { memo, useEffect, useMemo, useRef, useCallback, useState } from "react";
import { motion } from "framer-motion";
import {
  ChevronRight,
  PanelLeftClose,
  PanelLeftOpen,
  ListVideo,
  History,
  Check,
  Search,
} from "lucide-react";
import { LessonRow } from "@/components/LessonRow";
import { useAppStore } from "@/store/useAppStore";
import { usePlayerStore } from "@/store/usePlayerStore";
import { formatTime } from "@/utils/format";
import type { Lesson } from "@/types";

const ROW_HEIGHT = 56;
const HEADER_HEIGHT = 28;
const OVERSCAN = 8;
const SIDEBAR_EXPANDED = 300;
const SIDEBAR_COLLAPSED = 68;

interface FlatRow {
  type: "header" | "lesson";
  module?: string;
  lesson?: Lesson;
}

interface LessonSidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
}

function buildFlatRows(lessons: Lesson[]): FlatRow[] {
  const modules = [...new Set(lessons.map((l) => l.module))];
  const rows: FlatRow[] = [];

  for (const mod of modules) {
    const items = lessons.filter((l) => l.module === mod);
    if (items.length === 0) continue;
    if (modules.length > 1) {
      rows.push({ type: "header", module: mod });
    }
    for (const lesson of items) {
      rows.push({ type: "lesson", lesson });
    }
  }

  return rows;
}

export const LessonSidebar = memo(function LessonSidebar({
  collapsed,
  onToggleCollapse,
}: LessonSidebarProps) {
  const lessons = useAppStore((s) => s.lessons);
  const course = useAppStore((s) => s.getCurrentCourse());
  const selectedLessonId = useAppStore((s) => s.selectedLessonId);
  const selectedCourseId = useAppStore((s) => s.selectedCourseId);
  const progress = useAppStore((s) => s.progress);
  const lessonQuery = useAppStore((s) => s.globalSearch);
  const setGlobalSearch = useAppStore((s) => s.setGlobalSearch);
  const recentlyCompletedLessonId = useAppStore((s) => s.recentlyCompletedLessonId);
  const scrollToLessonId = useAppStore((s) => s.scrollToLessonId);
  const clearScrollToLesson = useAppStore((s) => s.clearScrollToLesson);
  const selectLesson = useAppStore((s) => s.selectLesson);
  const continueWatching = useAppStore((s) => s.continueWatching);
  const playerDuration = usePlayerStore((s) => s.duration);

  const totalCount = lessons.length;

  const scrollRef = useRef<HTMLDivElement>(null);
  const [scrollTop, setScrollTop] = useState(0);
  const [viewportHeight, setViewportHeight] = useState(600);

  const filteredLessons = useMemo(() => {
    const q = lessonQuery.toLowerCase().trim();
    if (!q) return lessons;
    return lessons.filter((l) => l.title.toLowerCase().includes(q));
  }, [lessons, lessonQuery]);

  const flatRows = useMemo(() => buildFlatRows(filteredLessons), [filteredLessons]);

  const rowHeights = useMemo(
    () => flatRows.map((r) => (r.type === "header" ? HEADER_HEIGHT : ROW_HEIGHT)),
    [flatRows]
  );

  const totalHeight = useMemo(
    () => rowHeights.reduce((sum, h) => sum + h, 0),
    [rowHeights]
  );

  const handleSelectLesson = useCallback(
    (lessonId: string) => {
      void selectLesson(lessonId, { autoPlay: true });
    },
    [selectLesson]
  );

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const observer = new ResizeObserver(() => setViewportHeight(el.clientHeight));
    observer.observe(el);
    setViewportHeight(el.clientHeight);
    return () => observer.disconnect();
  }, [collapsed]);

  useEffect(() => {
    if (!scrollToLessonId || !scrollRef.current || collapsed) return;

    const index = flatRows.findIndex(
      (r) => r.type === "lesson" && r.lesson?.id === scrollToLessonId
    );
    if (index < 0) return;

    let offset = 0;
    for (let i = 0; i < index; i++) offset += rowHeights[i];

    scrollRef.current.scrollTo({ top: offset, behavior: "smooth" });
    clearScrollToLesson();
  }, [scrollToLessonId, flatRows, rowHeights, clearScrollToLesson, collapsed]);

  let startIndex = 0;
  let offsetY = 0;
  for (let i = 0; i < flatRows.length; i++) {
    if (offsetY + rowHeights[i] > scrollTop) {
      startIndex = Math.max(0, i - OVERSCAN);
      break;
    }
    offsetY += rowHeights[i];
  }

  let endIndex = startIndex;
  let visibleHeight = 0;
  let topPad = 0;
  for (let i = 0; i < startIndex; i++) topPad += rowHeights[i];

  for (let i = startIndex; i < flatRows.length; i++) {
    visibleHeight += rowHeights[i];
    endIndex = i + 1;
    if (visibleHeight > viewportHeight + OVERSCAN * ROW_HEIGHT) break;
  }

  endIndex = Math.min(flatRows.length, endIndex + OVERSCAN);
  const visibleRows = flatRows.slice(startIndex, endIndex);

  return (
    <motion.aside
      animate={{ width: collapsed ? SIDEBAR_COLLAPSED : SIDEBAR_EXPANDED }}
      transition={{ type: "spring", stiffness: 400, damping: 38 }}
      className="lesson-sidebar glass-panel glass-panel--flat flex shrink-0 flex-col overflow-hidden border-r"
      style={{
        borderColor: "var(--border)",
        backgroundColor: "var(--bg-sidebar)",
        boxShadow: "inset -1px 0 0 var(--border)",
      }}
    >
      {collapsed ? (
        <>
          <div className="flex shrink-0 justify-center border-b py-2" style={{ borderColor: "var(--border)" }}>
            <motion.button
              onClick={onToggleCollapse}
              whileHover={{ backgroundColor: "var(--hover-bg)" }}
              whileTap={{ scale: 0.95 }}
              title="Expand sidebar"
              aria-label="Expand sidebar"
              className="flex h-8 w-8 items-center justify-center rounded-lg"
              style={{ color: "var(--text-muted)" }}
            >
              <PanelLeftOpen className="h-4 w-4" />
            </motion.button>
          </div>

          <div className="flex flex-1 flex-col items-center gap-1.5 overflow-y-auto px-2 py-3">
            {lessons.map((lesson) => {
              const isCurrent = lesson.id === selectedLessonId;
              const isCompleted = lesson.status === "completed";
              return (
                <motion.button
                  key={lesson.id}
                  onClick={() => handleSelectLesson(lesson.id)}
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.95 }}
                  title={lesson.title}
                  className={[
                    "collapsed-lesson-btn flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[11px] font-semibold transition-colors",
                    isCompleted ? "collapsed-lesson-btn--done" : "",
                    isCurrent ? "collapsed-lesson-btn--current" : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                  style={
                    !isCompleted && !isCurrent
                      ? {
                          backgroundColor: "var(--bg-card)",
                          color: "var(--text-muted)",
                          border: "1px solid var(--border)",
                        }
                      : undefined
                  }
                >
                  {isCompleted ? (
                    <Check className="h-3.5 w-3.5" strokeWidth={3} />
                  ) : (
                    lesson.order
                  )}
                </motion.button>
              );
            })}
          </div>

          <div className="shrink-0 border-t p-2.5" style={{ borderColor: "var(--border)" }}>
            <motion.button
              onClick={() => void continueWatching()}
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              title="Continue Watching"
              className="sidebar-continue-btn flex h-10 w-full items-center justify-center rounded-xl"
              style={{ backgroundColor: "var(--accent)", color: "var(--text-on-accent)" }}
            >
              <History className="h-4 w-4" />
            </motion.button>
          </div>
        </>
      ) : (
        <>
          <div
            className="flex shrink-0 items-center justify-between gap-2 border-b px-3 py-2.5"
            style={{ borderColor: "var(--border)" }}
          >
            <div className="flex min-w-0 items-center gap-1.5">
              <ListVideo className="h-3.5 w-3.5 shrink-0" style={{ color: "var(--text-faint)" }} />
              <span className="truncate text-[12px] font-semibold" style={{ color: "var(--text-secondary)" }}>
                {course?.title ?? "Namaste React"}
              </span>
              <span
                className="rounded-full px-1.5 py-0.5 text-[10px] font-medium tabular-nums"
                style={{ backgroundColor: "var(--hover-bg)", color: "var(--text-muted)" }}
              >
                {filteredLessons.length}
                {lessonQuery.trim() && filteredLessons.length !== totalCount ? ` / ${totalCount}` : ""}
              </span>
            </div>
            <motion.button
              onClick={onToggleCollapse}
              whileHover={{ backgroundColor: "var(--hover-bg)" }}
              whileTap={{ scale: 0.95 }}
              title="Collapse sidebar"
              aria-label="Collapse sidebar"
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md"
              style={{ color: "var(--text-muted)" }}
            >
              <PanelLeftClose className="h-3.5 w-3.5" />
            </motion.button>
          </div>

          <div className="shrink-0 border-b px-3 py-2" style={{ borderColor: "var(--border)" }}>
            <div
              className="flex items-center gap-2 rounded-lg border px-2.5 py-1.5"
              style={{ borderColor: "var(--border)", backgroundColor: "var(--bg-card)" }}
            >
              <Search className="h-3.5 w-3.5 shrink-0" style={{ color: "var(--text-faint)" }} />
              <input
                value={lessonQuery}
                onChange={(e) => setGlobalSearch(e.target.value)}
                placeholder="Search lessons..."
                className="min-w-0 flex-1 bg-transparent text-[12px] focus:outline-none"
                style={{ color: "var(--text-primary)" }}
              />
            </div>
          </div>

          <div
            ref={scrollRef}
            className="sidebar-scroll min-h-0 flex-1 overflow-y-auto px-2 py-2"
            onScroll={(e) => setScrollTop(e.currentTarget.scrollTop)}
          >
            {filteredLessons.length === 0 ? (
              <p className="px-3 py-6 text-center text-[12px]" style={{ color: "var(--text-muted)" }}>
                {lessonQuery.trim() ? "No lessons match your search" : "No lessons in this course"}
              </p>
            ) : (
              <div style={{ height: totalHeight, position: "relative" }}>
                <div style={{ transform: `translateY(${topPad}px)` }}>
                  {visibleRows.map((row, i) => {
                    const idx = startIndex + i;
                    if (row.type === "header") {
                      return (
                        <p
                          key={`h-${row.module}-${idx}`}
                          className="px-3 pb-1 pt-2 text-[10px] font-semibold uppercase tracking-wider"
                          style={{ height: HEADER_HEIGHT, color: "var(--text-faint)" }}
                        >
                          {row.module}
                        </p>
                      );
                    }

                    const lesson = row.lesson!;
                    const isCurrent = lesson.id === selectedLessonId;
                    const displayDuration =
                      lesson.durationSeconds > 0
                        ? formatTime(lesson.durationSeconds)
                        : isCurrent && playerDuration > 0
                          ? formatTime(playerDuration)
                          : lesson.duration !== "0:00"
                            ? lesson.duration
                            : "—";

                    return (
                      <div key={lesson.id} style={{ height: ROW_HEIGHT }} className="px-0.5">
                        <LessonRow
                          lesson={lesson}
                          isCurrent={isCurrent}
                          recentlyCompleted={lesson.id === recentlyCompletedLessonId}
                          displayDuration={displayDuration}
                          onSelect={handleSelectLesson}
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <div
            className="shrink-0 border-t p-3"
            style={{ borderColor: "var(--border)", backgroundColor: "var(--bg-sidebar)" }}
          >
            <motion.button
              onClick={() => void continueWatching()}
              whileHover={{ scale: 1.01, filter: "brightness(1.05)" }}
              whileTap={{ scale: 0.98 }}
              className="sidebar-continue-btn flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-[13px] font-semibold"
              style={{ backgroundColor: "var(--accent)", color: "var(--text-on-accent)" }}
            >
              <History className="h-4 w-4" />
              Continue Watching
              <ChevronRight className="h-4 w-4 opacity-70" />
            </motion.button>
          </div>
        </>
      )}
    </motion.aside>
  );
});
