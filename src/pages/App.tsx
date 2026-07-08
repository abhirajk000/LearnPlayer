import { useState, useCallback, lazy, Suspense } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Settings,
  FileText,
  Paperclip,
  StickyNote,
  ClipboardList,
  Plus,
  CheckCircle2,
  Circle,
  ListChecks,
  Bot,
  Code2,
} from "lucide-react";
import { VideoPlayer } from "@/components/VideoPlayer";
import { LessonSidebar } from "@/components/LessonSidebar";
import { AppBrand } from "@/components/AppBrand";
import { CourseProgressNav } from "@/components/CourseProgressNav";
import { StudyTimer } from "@/components/StudyTimer";
import { StudyTimerOnboardingModal } from "@/components/StudyTimerOnboardingModal";
import { MarkdownPreview } from "@/components/MarkdownPreview";
import { TheoryQAPreview } from "@/components/TheoryQAPreview";
import { ChatGptPanel } from "@/components/ChatGptPanel";
import { ResourceFileList } from "@/components/ResourceFileList";
import { GlassDistortionFilter } from "@/components/GlassDistortionFilter";
import { useLessonMaterials } from "@/hooks/useLessonMaterials";
import { theorySectionTitle } from "@/utils/lessonFolder";
import { getQuizForLesson, hasQuizForLesson } from "@/data/quizzes";
import { useAppStore } from "@/store/useAppStore";
import { usePlayerStore } from "@/store/usePlayerStore";
import { ipcService } from "@/services/ipc";
import { formatTime } from "@/utils/format";
import { pauseActiveMedia } from "@/utils/media";
import type { StudyTimerMode } from "@/types";

const SettingsModal = lazy(() =>
  import("@/components/SettingsModal").then((m) => ({ default: m.SettingsModal }))
);
const CoursePickerModal = lazy(() =>
  import("@/components/CoursePickerModal").then((m) => ({ default: m.CoursePickerModal }))
);
const CompletionDialog = lazy(() =>
  import("@/components/CompletionDialog").then((m) => ({ default: m.CompletionDialog }))
);
const QuizModal = lazy(() =>
  import("@/components/QuizModal").then((m) => ({ default: m.QuizModal }))
);

type TabKey = "theory" | "resources" | "notes" | "assignment";

const TABS: { key: TabKey; label: string; icon: React.ElementType }[] = [
  { key: "theory", label: "Theory", icon: FileText },
  { key: "resources", label: "Resources", icon: Paperclip },
  { key: "notes", label: "Notes", icon: StickyNote },
  { key: "assignment", label: "Assignment", icon: ClipboardList },
];

function TabButton({
  label,
  icon: Icon,
  active,
  onClick,
  disabled,
  title,
}: {
  label: string;
  icon: React.ElementType;
  active?: boolean;
  onClick: () => void;
  disabled?: boolean;
  title?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={title}
      className="relative flex items-center gap-1.5 px-4 py-3 text-[13px] font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40"
      style={{ color: active ? "var(--text-primary)" : "var(--text-muted)" }}
    >
      <Icon className="h-3.5 w-3.5" />
      {label}
      {active && (
        <motion.div
          layoutId="tab-underline"
          className="absolute -bottom-px left-0 right-0 h-[2px] rounded-full"
          style={{ backgroundColor: "var(--accent)" }}
          transition={{ type: "spring", stiffness: 400, damping: 32 }}
        />
      )}
    </button>
  );
}

function QuizTabButton({
  onClick,
  disabled,
  active,
  title,
}: {
  onClick: () => void;
  disabled?: boolean;
  active?: boolean;
  title?: string;
}) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={title}
      whileHover={disabled ? undefined : { scale: 1.03, y: -1 }}
      whileTap={disabled ? undefined : { scale: 0.97 }}
      className={[
        "quiz-tab-btn",
        active ? "quiz-tab-btn--active" : "",
        disabled ? "quiz-tab-btn--disabled" : "",
      ]
        .filter(Boolean)
        .join(" ")}
      aria-label="Open quiz"
    >
      <ListChecks className="h-3.5 w-3.5" />
      <span>Quiz</span>
    </motion.button>
  );
}

function VsCodeCircleButton({ onClick }: { onClick: () => void }) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      title="Open in VS Code"
      aria-label="Open in VS Code"
      whileHover={{ scale: 1.08 }}
      whileTap={{ scale: 0.94 }}
      className="vscode-circle-btn"
    >
      <Code2 className="h-4 w-4" strokeWidth={2.2} />
    </motion.button>
  );
}

function ChatGptCircleButton({ onClick, active }: { onClick: () => void; active?: boolean }) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      title={active ? "Close ChatGPT" : "Open ChatGPT in app"}
      aria-label={active ? "Close ChatGPT" : "Open ChatGPT in app"}
      whileHover={{ scale: 1.08 }}
      whileTap={{ scale: 0.94 }}
      className={["chatgpt-circle-btn", active ? "chatgpt-circle-btn--active" : ""].filter(Boolean).join(" ")}
    >
      <Bot className="h-4 w-4" strokeWidth={2.2} />
    </motion.button>
  );
}

export default function App() {
  const [activeTab, setActiveTab] = useState<TabKey>("theory");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [quizOpen, setQuizOpen] = useState(false);
  const [chatGptOpen, setChatGptOpen] = useState(false);
  const [timerOnboardingSkippedSession, setTimerOnboardingSkippedSession] = useState(false);

  const course = useAppStore((s) => s.getCurrentCourse());
  const currentLesson = useAppStore((s) => s.getCurrentLesson());
  const resources = useAppStore((s) => s.resources);
  const notes = useAppStore((s) => s.notes);
  const draftContent = useAppStore((s) => s.draftContent);
  const setDraftContent = useAppStore((s) => s.setDraftContent);
  const addNote = useAppStore((s) => s.addNote);
  const setSettingsOpen = useAppStore((s) => s.setSettingsOpen);
  const currentTime = usePlayerStore((s) => s.currentTime);
  const error = useAppStore((s) => s.error);
  const clearError = useAppStore((s) => s.clearError);
  const isLoading = useAppStore((s) => s.isLoading);
  const appInitDone = useAppStore((s) => s.appInitDone);
  const updateSettings = useAppStore((s) => s.updateSettings);
  const selectedLessonId = useAppStore((s) => s.selectedLessonId);
  const selectedCourseId = useAppStore((s) => s.selectedCourseId);
  const lessonProgress = useAppStore((s) =>
    selectedCourseId && selectedLessonId
      ? s.progress.courses[selectedCourseId]?.lessons[selectedLessonId]
      : undefined
  );
  const openCompletionDialog = useAppStore((s) => s.openCompletionDialog);

  const lessonMaterials = useLessonMaterials(course?.path, currentLesson ?? undefined);
  const lessonQuiz = getQuizForLesson(currentLesson?.id);
  const quizAvailable = hasQuizForLesson(currentLesson?.id);

  const handleAddNote = useCallback(() => {
    void addNote(draftContent, currentTime > 0 ? currentTime : null);
  }, [addNote, draftContent, currentTime]);

  const handleOpenQuiz = useCallback(() => {
    if (!quizAvailable) return;
    pauseActiveMedia();
    usePlayerStore.getState().setShouldPlay(false);
    usePlayerStore.getState().setIsPlaying(false);
    setQuizOpen(true);
  }, [quizAvailable]);

  const handleCloseQuiz = useCallback(() => {
    setQuizOpen(false);
  }, []);

  const handleOpenChatGpt = useCallback(() => {
    setChatGptOpen((open) => {
      const next = !open;
      if (next) {
        pauseActiveMedia();
        usePlayerStore.getState().setShouldPlay(false);
        usePlayerStore.getState().setIsPlaying(false);
      }
      return next;
    });
  }, []);

  const handleCloseChatGpt = useCallback(() => {
    setChatGptOpen(false);
  }, []);

  const handleOpenVSCode = useCallback(() => {
    const folder = lessonMaterials.codeFolderPath ?? course?.path;
    void ipcService.openVSCode(folder ?? undefined);
  }, [lessonMaterials.codeFolderPath, course?.path]);

  const handleTimerOnboardingChoose = useCallback(
    (choice: { mode: StudyTimerMode; durationSeconds?: number }) => {
      void updateSettings({ studyTimerMode: choice.mode });
      useAppStore.getState().requestStudyTimerAutostart(choice);
      setTimerOnboardingSkippedSession(true);
    },
    [updateSettings]
  );

  const handleTimerOnboardingSkipForNow = useCallback(() => {
    setTimerOnboardingSkippedSession(true);
  }, []);

  const showTimerOnboarding = appInitDone && !timerOnboardingSkippedSession;
  const isPlayerFullscreen = usePlayerStore((s) => s.isFullscreen);

  return (
    <div
      className={[
        "app-shell flex h-screen w-screen flex-col overflow-hidden antialiased",
        isPlayerFullscreen ? "app-shell--immersive" : "",
      ]
        .filter(Boolean)
        .join(" ")}
      style={{ backgroundColor: "var(--bg-app)", color: "var(--text-primary)", fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif" }}
    >
      <header
        style={{ height: 48, borderColor: "var(--border)", backgroundColor: "var(--bg-header)" }}
        className="app-header glass-panel glass-panel--flat flex shrink-0 items-center gap-2.5 border-b pl-[72px] pr-3"
      >
        <AppBrand />

        <CourseProgressNav />

        <div className="ml-auto flex shrink-0 items-center gap-1">
          <StudyTimer />

          <motion.button
          onClick={() => setSettingsOpen(true)}
          whileHover={{ scale: 1.05, backgroundColor: "var(--bg-card)" }}
          whileTap={{ scale: 0.95 }}
          title="Settings"
          aria-label="Settings"
          className="ml-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full"
          style={{ color: "var(--text-muted)" }}
        >
          <Settings className="h-4 w-4" />
        </motion.button>
        </div>
      </header>

      {isLoading && (
        <div
          className="flex shrink-0 items-center justify-between px-6 py-2 text-[12px]"
          style={{
            backgroundColor: "var(--accent-muted)",
            borderBottom: "1px solid var(--border)",
            color: "var(--banner-text)",
          }}
        >
          <span>Loading...</span>
        </div>
      )}

      {error && !isLoading && (
        <div
          className="flex shrink-0 items-center justify-between px-6 py-2 text-[12px]"
          style={{
            backgroundColor: "rgba(220,38,38,0.12)",
            borderBottom: "1px solid var(--border)",
            color: "rgba(255,180,180,0.95)",
          }}
        >
          <span>{error}</span>
          <button
            onClick={clearError}
            className="rounded-md px-2 py-0.5 text-[11px] text-white/70 hover:text-white"
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="flex min-h-0 flex-1">
        <LessonSidebar
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        />

        <main className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
          <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-8 py-6">
            <div className="mx-auto w-full max-w-full shrink-0">
              <VideoPlayer
                lessonTitle={currentLesson?.title ?? "No lesson selected"}
                lessonOrder={currentLesson?.order ?? 0}
                moduleName={currentLesson?.module ?? "—"}
              />
            </div>

            <div className="app-lesson-panel mt-8 w-full shrink-0">
            <div className="flex w-full items-end gap-2 border-b pr-1" style={{ borderColor: "var(--border)" }}>
              <div className="flex min-w-0 flex-1 items-center gap-1">
                <TabButton
                  label="Theory"
                  icon={FileText}
                  active={activeTab === "theory"}
                  onClick={() => setActiveTab("theory")}
                />
                {TABS.filter((tab) => tab.key !== "theory").map((tab) => (
                  <TabButton
                    key={tab.key}
                    label={tab.label}
                    icon={tab.icon}
                    active={activeTab === tab.key}
                    onClick={() => setActiveTab(tab.key)}
                  />
                ))}
              </div>
              <div className="tab-side-actions flex shrink-0 flex-row items-center gap-2 pb-1.5">
                <QuizTabButton
                  onClick={handleOpenQuiz}
                  disabled={!quizAvailable}
                  active={quizOpen}
                  title={quizAvailable ? "Take the episode quiz" : "Quiz coming soon for this episode"}
                />
                <ChatGptCircleButton onClick={handleOpenChatGpt} active={chatGptOpen} />
                <VsCodeCircleButton onClick={handleOpenVSCode} />
              </div>
            </div>

            <div className="w-full py-6">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTab}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.18 }}
                >
                  {activeTab === "theory" && (
                    <div className="w-full space-y-6">
                      <div className="flex items-start justify-between gap-4">
                        <h3 className="text-[15px] font-semibold" style={{ color: "var(--text-primary)" }}>
                          {currentLesson ? theorySectionTitle(currentLesson.title) : "Theory"}
                        </h3>
                        {currentLesson && (
                          <button
                            onClick={() => {
                              if (!selectedLessonId) return;
                              if (lessonProgress?.completed) {
                                openCompletionDialog(selectedLessonId, "incomplete-manual");
                              } else {
                                openCompletionDialog(selectedLessonId, "complete-manual");
                              }
                            }}
                            className="flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12px] font-medium transition-colors hover:bg-[var(--hover-bg)]"
                            style={{
                              borderColor: lessonProgress?.completed ? "rgba(16,185,129,0.35)" : "var(--border)",
                              color: lessonProgress?.completed ? "#10b981" : "var(--text-secondary)",
                              backgroundColor: lessonProgress?.completed ? "rgba(16,185,129,0.08)" : "var(--bg-card)",
                            }}
                          >
                            {lessonProgress?.completed ? (
                              <>
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                Completed
                              </>
                            ) : (
                              <>
                                <Circle className="h-3.5 w-3.5" />
                                Mark complete
                              </>
                            )}
                          </button>
                        )}
                      </div>
                      {currentLesson ? (
                        <>
                          <div className="w-full">
                            {lessonMaterials.loading && (
                              <p className="text-[13px]" style={{ color: "var(--text-muted)" }}>
                                Loading theory…
                              </p>
                            )}
                            {!lessonMaterials.loading && lessonMaterials.theoryContent && (
                              <TheoryQAPreview content={lessonMaterials.theoryContent} />
                            )}
                            {!lessonMaterials.loading && !lessonMaterials.theoryContent && (
                              <p className="text-[13px]" style={{ color: "var(--text-muted)" }}>
                                No theory notes found for this lesson.
                              </p>
                            )}
                          </div>
                        </>
                      ) : (
                        <p className="text-[13.5px] leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                          Select a courses folder in Settings, then choose a course and lesson to begin.
                        </p>
                      )}
                    </div>
                  )}

                  {activeTab === "resources" && (
                    <div className="w-full">
                      <ResourceFileList
                        resources={resources}
                        codeFolderPath={lessonMaterials.codeFolderPath}
                      />
                    </div>
                  )}

                  {activeTab === "notes" && (
                    <div className="w-full space-y-4">
                      <div
                        className="rounded-xl border p-4"
                        style={{ borderColor: "var(--border)", backgroundColor: "var(--bg-card)" }}
                      >
                        <textarea
                          value={draftContent}
                          onChange={(e) => setDraftContent(e.target.value)}
                          placeholder="Write a note for this lesson..."
                          rows={3}
                          className="w-full resize-none bg-transparent text-[13px] text-white placeholder:text-white/30 focus:outline-none"
                        />
                        <div className="mt-2 flex justify-end">
                          <motion.button
                            onClick={handleAddNote}
                            whileHover={{ scale: 1.03 }}
                            whileTap={{ scale: 0.97 }}
                            className="flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12px] font-medium text-white"
                            style={{ backgroundColor: "var(--accent)" }}
                          >
                            <Plus className="h-3.5 w-3.5" />
                            Add Note
                          </motion.button>
                        </div>
                      </div>

                      {notes.length === 0 ? (
                        <p className="text-[13px] text-white/40">No notes yet. Your draft autosaves as you type.</p>
                      ) : (
                        notes.map((n) => (
                          <div
                            key={n.id}
                            className="flex gap-3 rounded-xl border px-4 py-3"
                            style={{ borderColor: "var(--border)" }}
                          >
                            {n.videoTimestamp !== null && (
                              <span
                                className="shrink-0 rounded-md px-2 py-0.5 text-[11px] font-medium"
                                style={{ backgroundColor: "var(--bg-elevated)", color: "var(--accent)" }}
                              >
                                {formatTime(n.videoTimestamp)}
                              </span>
                            )}
                            <p className="text-[13px] text-white/60">{n.body}</p>
                          </div>
                        ))
                      )}
                    </div>
                  )}

                  {activeTab === "assignment" && (
                    <div className="w-full">
                      <div className="rounded-xl border p-4" style={{ borderColor: "var(--border)", backgroundColor: "var(--bg-elevated)" }}>
                        <div className="mb-3 flex items-center justify-between gap-3">
                          <h4 className="text-[14px] font-semibold" style={{ color: "var(--text-primary)" }}>
                            {lessonMaterials.assignmentFile?.name ?? "Assignment"}
                          </h4>
                          {lessonMaterials.assignmentFile && (
                            <button
                              type="button"
                              onClick={() => void ipcService.openResource(lessonMaterials.assignmentFile!.path)}
                              className="rounded-full border px-2.5 py-1 text-[10px] font-medium transition-colors hover:bg-[var(--hover-bg)]"
                              style={{ borderColor: "var(--border)", color: "var(--text-secondary)" }}
                            >
                              Open file
                            </button>
                          )}
                        </div>
                        {lessonMaterials.loading && (
                          <p className="text-[13px]" style={{ color: "var(--text-muted)" }}>
                            Loading assignment…
                          </p>
                        )}
                        {!lessonMaterials.loading && lessonMaterials.assignmentContent && (
                          <MarkdownPreview content={lessonMaterials.assignmentContent} />
                        )}
                        {!lessonMaterials.loading && !lessonMaterials.assignmentContent && (
                          <p className="text-[13px]" style={{ color: "var(--text-muted)" }}>
                            No assignment found for this lesson.
                          </p>
                        )}
                      </div>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
          </div>
        </main>
      </div>

      <Suspense fallback={null}>
        <SettingsModal />
        <CoursePickerModal />
        <CompletionDialog />
        <QuizModal open={quizOpen} quiz={lessonQuiz} onClose={handleCloseQuiz} />
      </Suspense>
      <ChatGptPanel open={chatGptOpen} onClose={handleCloseChatGpt} />
      <StudyTimerOnboardingModal
        open={showTimerOnboarding}
        onChoose={handleTimerOnboardingChoose}
        onSkipForNow={handleTimerOnboardingSkipForNow}
      />
      <GlassDistortionFilter />
    </div>
  );
}
