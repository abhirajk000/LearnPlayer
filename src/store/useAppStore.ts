import { create } from "zustand";
import { subscribeWithSelector } from "zustand/middleware";
import type { Course, Lesson, LessonNote, LessonProgress, Progress, Resource, Settings, StudyTimerAutostartRequest, StudyTimerMode } from "@/types";
import { AUTO_NEXT_DELAY_MS, COMPLETION_THRESHOLD, DEFAULT_SETTINGS } from "@/types";
import { ipcService } from "@/services/ipc";
import { usePlayerStore } from "@/store/usePlayerStore";
import { formatTime } from "@/utils/format";
import { lessonVideoLookupPath } from "@/utils/lessonVideo";
import { stopAllPlayback } from "@/utils/media";

interface AppState {
  courses: Course[];
  lessons: Lesson[];
  resources: Resource[];
  settings: Settings;
  progress: Progress;
  notes: LessonNote[];
  draftContent: string;
  selectedCourseId: string | null;
  selectedLessonId: string | null;
  isLoading: boolean;
  appInitDone: boolean;
  error: string | null;
  settingsOpen: boolean;
  coursePickerOpen: boolean;
  globalSearch: string;
  recentlyCompletedLessonId: string | null;
  scrollToLessonId: string | null;
  completionDialog: {
    lessonId: string;
    mode: "complete-ended" | "complete-manual" | "incomplete-manual";
  } | null;
  studyTimerAutostartRequest: StudyTimerAutostartRequest | null;

  initialize: () => Promise<void>;
  selectCoursesFolder: () => Promise<void>;
  loadCourses: () => Promise<void>;
  refreshCourse: () => Promise<void>;
  selectCourse: (courseId: string) => Promise<void>;
  selectLesson: (lessonId: string, options?: { autoPlay?: boolean }) => Promise<void>;
  playNextLesson: () => Promise<void>;
  playPreviousLesson: () => Promise<void>;
  continueWatching: () => Promise<void>;
  continueLearning: () => Promise<void>;
  loadResourcesForLesson: (lessonId: string) => Promise<void>;
  updateLessonProgress: (
    lessonId: string,
    updates: Partial<Pick<LessonProgress, "completed" | "watchPercentage" | "lastPosition">>
  ) => Promise<void>;
  handleLessonEnded: () => void;
  openCompletionDialog: (
    lessonId: string,
    mode: "complete-ended" | "complete-manual" | "incomplete-manual"
  ) => void;
  closeCompletionDialog: () => void;
  confirmCompletionDialog: () => Promise<void>;
  updateSettings: (updates: Partial<Settings>) => Promise<void>;
  setSettingsOpen: (open: boolean) => void;
  setCoursePickerOpen: (open: boolean) => void;
  setGlobalSearch: (query: string) => void;
  setDraftContent: (content: string) => void;
  loadNotesForLesson: (lessonId: string) => Promise<void>;
  saveDraft: (lessonId: string, content: string) => void;
  addNote: (body: string, videoTimestamp: number | null) => Promise<void>;
  clearScrollToLesson: () => void;
  clearError: () => void;
  updateLessonDuration: (lessonId: string, durationSeconds: number) => void;
  getCurrentCourse: () => Course | undefined;
  getCurrentLesson: () => Lesson | undefined;
  getLessonStatus: (lessonId: string) => Lesson["status"];
  getCompletedCount: () => number;
  getCompletionPercent: () => number;
  requestStudyTimerAutostart: (request: StudyTimerAutostartRequest) => void;
  clearStudyTimerAutostart: () => void;
}

const emptyProgress = (): Progress => ({
  courses: {},
  lastOpenedCourseId: null,
});

function pickInitialCourseId(
  courses: Course[],
  lastOpenedCourseId: string | null
): string | undefined {
  if (courses.length === 0) return undefined;

  const videoFileCourse = courses.find(
    (c) => c.id === "namaste-react" || c.id === "videofile" || c.title === "VideoFile"
  );
  if (videoFileCourse) return videoFileCourse.id;

  if (lastOpenedCourseId && courses.some((c) => c.id === lastOpenedCourseId)) {
    return lastOpenedCourseId;
  }

  return courses[0]?.id;
}

function prefetchDurationsForLessons(lessons: Lesson[]): void {
  const items = lessons
    .filter((lesson) => lesson.videoPath && lesson.durationSeconds <= 0)
    .map((lesson) => ({ lessonId: lesson.id, videoPath: lesson.videoPath! }));

  if (items.length > 0) {
    void ipcService.prefetchDurations(items);
  }
}

function enrichLessons(
  lessons: Lesson[],
  courseProgress: Progress["courses"][string] | undefined,
  selectedLessonId: string | null
): Lesson[] {
  return lessons.map((lesson) => {
    const lessonProgress = courseProgress?.lessons[lesson.id];
    let status = lesson.status;

    if (lessonProgress?.completed) {
      status = "completed";
    } else if (selectedLessonId === lesson.id) {
      status = "current";
    } else {
      status = "upcoming";
    }

    return { ...lesson, status };
  });
}

let draftSaveTimer: ReturnType<typeof setTimeout> | null = null;
let autoNextTimer: ReturnType<typeof setTimeout> | null = null;
let lessonLoadSeq = 0;

function flushPlaybackProgress(): void {
  const { selectedLessonId, selectedCourseId, progress } = useAppStore.getState();
  if (!selectedLessonId || !selectedCourseId) return;

  const { currentTime, duration } = usePlayerStore.getState();
  if (duration <= 0) return;

  const pct = (currentTime / duration) * 100;
  const existing = progress.courses[selectedCourseId]?.lessons[selectedLessonId];
  const completed = existing?.completed ?? false;

  void useAppStore.getState().updateLessonProgress(selectedLessonId, {
    lastPosition: completed ? 0 : currentTime,
    watchPercentage: Math.min(100, pct),
  });
}

export const useAppStore = create<AppState>()(
  subscribeWithSelector((set, get) => ({
    courses: [],
    lessons: [],
    resources: [],
    settings: DEFAULT_SETTINGS,
    progress: emptyProgress(),
    notes: [],
    draftContent: "",
    selectedCourseId: null,
    selectedLessonId: null,
    isLoading: false,
    appInitDone: false,
    error: null,
    settingsOpen: false,
    coursePickerOpen: false,
    globalSearch: "",
    recentlyCompletedLessonId: null,
    scrollToLessonId: null,
    completionDialog: null,
    studyTimerAutostartRequest: null,

    initialize: async () => {
      set({ isLoading: true, appInitDone: false, error: null });
      try {
        const [settings, progress] = await Promise.all([
          ipcService.loadSettings(),
          ipcService.loadProgress(),
        ]);

        usePlayerStore.getState().setVolume(settings.volume);
        usePlayerStore.getState().setSpeed(settings.playbackSpeed);

        set({ settings, progress });

        await get().loadCourses();
        const { courses } = get();
        const courseId = pickInitialCourseId(courses, progress.lastOpenedCourseId);

        if (courseId) {
          await get().selectCourse(courseId);
        }
      } catch (err) {
        set({ error: err instanceof Error ? err.message : "Failed to initialize" });
      } finally {
        set({ isLoading: false, appInitDone: true });
      }
    },

    selectCoursesFolder: async () => {
      set({ isLoading: true, error: null });
      try {
        const folderPath = await ipcService.selectCoursesFolder();
        if (folderPath) {
          const settings = { ...get().settings, coursesFolder: folderPath };
          set({ settings });
          await ipcService.saveSettings(settings);
          await get().loadCourses();
          const firstCourse = get().courses[0];
          if (firstCourse) {
            await get().selectCourse(firstCourse.id);
          }
        }
      } catch (err) {
        set({ error: err instanceof Error ? err.message : "Failed to select folder" });
      } finally {
        set({ isLoading: false });
      }
    },

    loadCourses: async () => {
      try {
        const { settings } = get();
        const courses = await ipcService.readCourses(settings.coursesFolder ?? undefined);
        const updatedSettings = await ipcService.loadSettings();
        set({ courses, settings: updatedSettings });
      } catch (err) {
        set({ error: err instanceof Error ? err.message : "Failed to load courses" });
      }
    },

    refreshCourse: async () => {
      const { selectedCourseId } = get();
      if (!selectedCourseId) return;
      await get().selectCourse(selectedCourseId);
    },

    selectCourse: async (courseId: string) => {
      const course = get().courses.find((c) => c.id === courseId);
      if (!course) return;

      set({ isLoading: true, error: null, selectedCourseId: courseId, coursePickerOpen: false });
      try {
        const syncResult = await ipcService.syncCourse(course.path);
        const lessons = await ipcService.readVideos(courseId, course.path);
        const { progress } = get();
        const courseProgress = progress.courses[courseId];

        const availableLessons = lessons.filter((lesson) => lesson.videoAvailable);
        if (syncResult.videosOnDisk === 0 || availableLessons.length === 0) {
          set({
            lessons,
            selectedLessonId: null,
          });
          usePlayerStore.getState().setVideoUrl(null);
          return;
        }

        const lastLessonId =
          courseProgress?.lastOpenedLessonId &&
          availableLessons.some((lesson) => lesson.id === courseProgress.lastOpenedLessonId)
            ? courseProgress.lastOpenedLessonId
            : availableLessons[0]?.id ?? null;

        const enrichedLessons = enrichLessons(lessons, courseProgress, lastLessonId);

        const updatedProgress: Progress = {
          ...progress,
          lastOpenedCourseId: courseId,
          courses: {
            ...progress.courses,
            [courseId]: {
              courseId,
              completedLessons: courseProgress?.completedLessons ?? [],
              lastOpenedLessonId: lastLessonId,
              lessons: courseProgress?.lessons ?? {},
            },
          },
        };

        set({
          lessons: enrichedLessons,
          selectedLessonId: lastLessonId,
          progress: updatedProgress,
        });

        prefetchDurationsForLessons(enrichedLessons);

        await ipcService.saveProgress(updatedProgress);

        if (lastLessonId) {
          await get().selectLesson(lastLessonId, { autoPlay: false });
        }
      } catch (err) {
        set({ error: err instanceof Error ? err.message : "Failed to load lessons" });
      } finally {
        set({ isLoading: false });
      }
    },

    selectLesson: async (lessonId: string, options = {}) => {
      const { selectedCourseId, progress, settings, selectedLessonId } = get();
      if (!selectedCourseId) return;

      const lesson = get().lessons.find((l) => l.id === lessonId);
      if (!lesson) return;

      if (!lesson.videoAvailable) {
        if (selectedLessonId && selectedLessonId !== lessonId) {
          flushPlaybackProgress();
        }

        if (autoNextTimer) {
          clearTimeout(autoNextTimer);
          autoNextTimer = null;
        }

        set({ completionDialog: null });

        await stopAllPlayback();
        const player = usePlayerStore.getState();
        player.prepareForLesson();
        player.setVideoUrl(null);

        const course = get().getCurrentCourse();
        const courseProgress = progress.courses[selectedCourseId] ?? {
          courseId: selectedCourseId,
          completedLessons: [],
          lastOpenedLessonId: null,
          lessons: {},
        };

        const updatedProgress: Progress = {
          ...progress,
          lastOpenedCourseId: selectedCourseId,
          courses: {
            ...progress.courses,
            [selectedCourseId]: {
              ...courseProgress,
              lastOpenedLessonId: lessonId,
            },
          },
        };

        const enrichedLessons = enrichLessons(
          get().lessons,
          updatedProgress.courses[selectedCourseId],
          lessonId
        );

        set({
          selectedLessonId: lessonId,
          lessons: enrichedLessons,
          progress: updatedProgress,
          settings: { ...settings, lastOpenedLessonId: lessonId },
          scrollToLessonId: lessonId,
          draftContent: "",
          notes: [],
          error: null,
        });

        void ipcService.saveProgress(updatedProgress);
        void ipcService.saveSettings({ ...settings, lastOpenedLessonId: lessonId });

        if (course) {
          await Promise.all([
            get().loadResourcesForLesson(lessonId),
            get().loadNotesForLesson(lessonId),
          ]);
        }
        return;
      }

      const videoPath = lesson.videoPath;
      if (!videoPath) {
        set({ error: "Lesson video path is missing." });
        return;
      }

      if (selectedLessonId && selectedLessonId !== lessonId) {
        flushPlaybackProgress();
      }

      if (autoNextTimer) {
        clearTimeout(autoNextTimer);
        autoNextTimer = null;
      }

      set({ completionDialog: null });

      const loadSeq = ++lessonLoadSeq;

      await stopAllPlayback();

      const player = usePlayerStore.getState();
      player.prepareForLesson();
      player.setVideoUrl(null);

      const courseProgress = progress.courses[selectedCourseId] ?? {
        courseId: selectedCourseId,
        completedLessons: [],
        lastOpenedLessonId: null,
        lessons: {},
      };

      const updatedProgress: Progress = {
        ...progress,
        lastOpenedCourseId: selectedCourseId,
        courses: {
          ...progress.courses,
          [selectedCourseId]: {
            ...courseProgress,
            lastOpenedLessonId: lessonId,
          },
        },
      };

      const enrichedLessons = enrichLessons(
        get().lessons,
        updatedProgress.courses[selectedCourseId],
        lessonId
      );

      let videoSource;
      try {
        videoSource = await ipcService.getVideoUrl(videoPath);
      } catch (err) {
        if (loadSeq !== lessonLoadSeq) return;
        set({ error: err instanceof Error ? err.message : "Failed to load video" });
        return;
      }

      if (loadSeq !== lessonLoadSeq) return;

      if (videoSource.durationSeconds && videoSource.durationSeconds > 0) {
        get().updateLessonDuration(lessonId, videoSource.durationSeconds);
      }

      const lessonProgress = courseProgress.lessons[lessonId];
      const resumePosition =
        settings.autoResume && lessonProgress?.lastPosition && !lessonProgress.completed
          ? lessonProgress.lastPosition
          : 0;

      player.setVolume(settings.volume);
      player.setSpeed(settings.playbackSpeed);
      player.setVideoMimeType(videoSource.mimeType);
      player.setVideoUrl(videoSource.url);
      if (videoSource.durationSeconds && videoSource.durationSeconds > 0) {
        player.setDuration(videoSource.durationSeconds);
      }
      player.setPendingSeek(resumePosition > 0 ? resumePosition : null);
      player.setShouldPlay(options.autoPlay ?? false);

      set({
        selectedLessonId: lessonId,
        lessons: enrichedLessons,
        progress: updatedProgress,
        settings: { ...settings, lastOpenedLessonId: lessonId },
        scrollToLessonId: lessonId,
        draftContent: "",
        notes: [],
      });

      void ipcService.saveProgress(updatedProgress);
      void ipcService.saveSettings({ ...settings, lastOpenedLessonId: lessonId });

      await Promise.all([
        get().loadResourcesForLesson(lessonId),
        get().loadNotesForLesson(lessonId),
      ]);
    },

    playNextLesson: async () => {
      const { lessons, selectedLessonId } = get();
      if (!selectedLessonId) return;

      const currentIndex = lessons.findIndex((l) => l.id === selectedLessonId);
      const nextLesson = lessons.slice(currentIndex + 1).find((l) => l.videoAvailable);
      if (nextLesson) {
        await get().selectLesson(nextLesson.id, { autoPlay: true });
      }
    },

    playPreviousLesson: async () => {
      const { lessons, selectedLessonId } = get();
      if (!selectedLessonId) return;

      const currentIndex = lessons.findIndex((l) => l.id === selectedLessonId);
      const prevLesson = lessons
        .slice(0, currentIndex)
        .reverse()
        .find((l) => l.videoAvailable);
      if (prevLesson) {
        await get().selectLesson(prevLesson.id, { autoPlay: true });
      }
    },

    continueWatching: async () => {
      const { progress, courses } = get();
      const courseId = progress.lastOpenedCourseId ?? courses[0]?.id;
      if (!courseId) {
        if (!get().settings.coursesFolder) {
          set({ settingsOpen: true });
        }
        return;
      }

      if (get().selectedCourseId !== courseId) {
        await get().selectCourse(courseId);
      }

      const courseProgress = get().progress.courses[courseId];
      const lessonId = courseProgress?.lastOpenedLessonId ?? get().lessons[0]?.id;
      if (lessonId) {
        await get().selectLesson(lessonId, { autoPlay: true });
      }
    },

    continueLearning: async () => {
      const { lessons, selectedCourseId, progress } = get();
      if (!selectedCourseId) {
        await get().continueWatching();
        return;
      }

      const courseProgress = progress.courses[selectedCourseId];
      const nextIncomplete = lessons.find(
        (l) => !courseProgress?.lessons[l.id]?.completed
      );

      if (nextIncomplete) {
        await get().selectLesson(nextIncomplete.id, { autoPlay: true });
      } else if (lessons[0]) {
        await get().selectLesson(lessons[0].id, { autoPlay: true });
      }
    },

    loadResourcesForLesson: async (lessonId: string) => {
      const course = get().getCurrentCourse();
      const lesson = get().lessons.find((l) => l.id === lessonId);
      const videoLookup = lessonVideoLookupPath(course?.path, lesson);
      if (!course || !videoLookup) return;

      try {
        const resources = await ipcService.readResources(course.path, lessonId, videoLookup);
        set({ resources });
      } catch (err) {
        set({ error: err instanceof Error ? err.message : "Failed to load resources" });
      }
    },

    updateLessonProgress: async (lessonId, updates) => {
      const { selectedCourseId, progress, lessons } = get();
      if (!selectedCourseId) return;

      const courseProgress = progress.courses[selectedCourseId] ?? {
        courseId: selectedCourseId,
        completedLessons: [],
        lastOpenedLessonId: lessonId,
        lessons: {},
      };

      const existing = courseProgress.lessons[lessonId] ?? {
        lessonId,
        courseId: selectedCourseId,
        completed: false,
        watchPercentage: 0,
        lastPosition: 0,
        lastWatchedAt: new Date().toISOString(),
      };

      const wasCompleted = existing.completed;
      const pct = updates.watchPercentage ?? existing.watchPercentage;
      const explicitCompleted = updates.completed;

      let nextCompleted = wasCompleted;
      if (explicitCompleted === true) nextCompleted = true;
      if (explicitCompleted === false) nextCompleted = false;

      const updated: LessonProgress = {
        ...existing,
        ...updates,
        completed: nextCompleted,
        watchPercentage: nextCompleted ? Math.max(pct, 100) : pct,
        lastPosition: nextCompleted ? 0 : (updates.lastPosition ?? existing.lastPosition),
        lastWatchedAt: new Date().toISOString(),
      };

      const completedLessons = updated.completed
        ? [...new Set([...courseProgress.completedLessons, lessonId])]
        : courseProgress.completedLessons.filter((id) => id !== lessonId);

      const updatedProgress: Progress = {
        ...progress,
        courses: {
          ...progress.courses,
          [selectedCourseId]: {
            ...courseProgress,
            completedLessons,
            lessons: {
              ...courseProgress.lessons,
              [lessonId]: updated,
            },
          },
        },
      };

      const enrichedLessons = enrichLessons(
        lessons,
        updatedProgress.courses[selectedCourseId],
        get().selectedLessonId
      );

      const patch: Partial<AppState> = {
        progress: updatedProgress,
        lessons: enrichedLessons,
      };

      if (updated.completed && !wasCompleted) {
        patch.recentlyCompletedLessonId = lessonId;
        setTimeout(() => {
          if (get().recentlyCompletedLessonId === lessonId) {
            set({ recentlyCompletedLessonId: null });
          }
        }, 1200);
      }

      set(patch);
      await ipcService.saveProgress(updatedProgress);
    },

    handleLessonEnded: () => {
      const { selectedLessonId, progress, selectedCourseId, settings } = get();
      if (!selectedLessonId || !selectedCourseId) return;

      void stopAllPlayback();

      const alreadyCompleted =
        progress.courses[selectedCourseId]?.lessons[selectedLessonId]?.completed;

      if (!alreadyCompleted) {
        void get().updateLessonProgress(selectedLessonId, {
          completed: true,
          watchPercentage: 100,
          lastPosition: 0,
        });
      }

      if (settings.autoNext) {
        if (autoNextTimer) clearTimeout(autoNextTimer);
        autoNextTimer = setTimeout(() => {
          void get().playNextLesson();
        }, AUTO_NEXT_DELAY_MS);
      }
    },

    openCompletionDialog: (lessonId, mode) => {
      set({ completionDialog: { lessonId, mode } });
    },

    closeCompletionDialog: () => {
      set({ completionDialog: null });
    },

    confirmCompletionDialog: async () => {
      const { completionDialog, settings } = get();
      if (!completionDialog) return;

      const { lessonId, mode } = completionDialog;
      const shouldAutoNext = mode === "complete-ended" && settings.autoNext;

      set({ completionDialog: null });

      if (mode === "incomplete-manual") {
        const { selectedCourseId, progress } = get();
        const existingPct =
          selectedCourseId != null
            ? progress.courses[selectedCourseId]?.lessons[lessonId]?.watchPercentage ?? 0
            : 0;
        await get().updateLessonProgress(lessonId, {
          completed: false,
          watchPercentage: existingPct,
        });
        return;
      }

      await get().updateLessonProgress(lessonId, {
        completed: true,
        watchPercentage: 100,
        lastPosition: 0,
      });

      if (shouldAutoNext) {
        if (autoNextTimer) clearTimeout(autoNextTimer);
        autoNextTimer = setTimeout(() => {
          void get().playNextLesson();
        }, AUTO_NEXT_DELAY_MS);
      }
    },

    updateSettings: async (updates) => {
      const settings = { ...get().settings, ...updates };
      set({ settings });
      await ipcService.saveSettings(settings);

      if (updates.volume !== undefined) {
        usePlayerStore.getState().setVolume(updates.volume);
      }
      if (updates.playbackSpeed !== undefined) {
        usePlayerStore.getState().setSpeed(updates.playbackSpeed);
      }
    },

    setSettingsOpen: (settingsOpen) => set({ settingsOpen }),
    setCoursePickerOpen: (coursePickerOpen) => {
      set({ coursePickerOpen });
      if (coursePickerOpen) {
        void get().loadCourses();
      }
    },
    setGlobalSearch: (globalSearch) => set({ globalSearch }),

    setDraftContent: (content) => {
      const { selectedLessonId, selectedCourseId } = get();
      set({ draftContent: content });

      if (!selectedLessonId || !selectedCourseId) return;

      if (draftSaveTimer) clearTimeout(draftSaveTimer);
      draftSaveTimer = setTimeout(() => {
        get().saveDraft(selectedLessonId, content);
      }, 600);
    },

    saveDraft: (lessonId, content) => {
      const { selectedCourseId } = get();
      if (!selectedCourseId) return;

      void ipcService.saveLessonDraft({
        lessonId,
        courseId: selectedCourseId,
        content,
        updatedAt: new Date().toISOString(),
      });
    },

    loadNotesForLesson: async (lessonId: string) => {
      try {
        const [notes, draft] = await Promise.all([
          ipcService.loadLessonNotes(lessonId),
          ipcService.loadLessonDraft(lessonId),
        ]);
        set({
          notes,
          draftContent: draft?.content ?? "",
        });
      } catch (err) {
        set({ error: err instanceof Error ? err.message : "Failed to load notes" });
      }
    },

    addNote: async (body, videoTimestamp) => {
      const { selectedLessonId, selectedCourseId } = get();
      if (!selectedLessonId || !selectedCourseId || !body.trim()) return;

      const note = await ipcService.saveLessonNote({
        id: crypto.randomUUID(),
        lessonId: selectedLessonId,
        courseId: selectedCourseId,
        body: body.trim(),
        videoTimestamp,
      });

      set({
        notes: [...get().notes, note],
        draftContent: "",
      });

      get().saveDraft(selectedLessonId, "");
    },

    clearScrollToLesson: () => set({ scrollToLessonId: null }),
    clearError: () => set({ error: null }),

    updateLessonDuration: (lessonId, durationSeconds) => {
      const lesson = get().lessons.find((l) => l.id === lessonId);
      if (!lesson || durationSeconds <= 0 || lesson.durationSeconds === durationSeconds) return;

      const course = get().getCurrentCourse();
      if (lesson.videoPath) {
        void ipcService.cacheVideoDuration(lesson.videoPath, durationSeconds, course?.path);
      } else if (course && lesson.videoFile) {
        void ipcService.persistLessonDuration(course.path, lesson.videoFile, durationSeconds);
      }

      set({
        lessons: get().lessons.map((l) =>
          l.id === lessonId
            ? { ...l, duration: formatTime(durationSeconds), durationSeconds }
            : l
        ),
      });
    },

    getCurrentCourse: () => {
      const { courses, selectedCourseId } = get();
      return courses.find((c) => c.id === selectedCourseId);
    },

    getCurrentLesson: () => {
      const { lessons, selectedLessonId } = get();
      return lessons.find((l) => l.id === selectedLessonId);
    },

    getLessonStatus: (lessonId) => {
      return get().lessons.find((l) => l.id === lessonId)?.status ?? "upcoming";
    },

    getCompletedCount: () => {
      const { selectedCourseId, progress } = get();
      if (!selectedCourseId) return 0;
      return progress.courses[selectedCourseId]?.completedLessons.length ?? 0;
    },

    getCompletionPercent: () => {
      const total = get().lessons.length;
      if (total === 0) return 0;
      return Math.round((get().getCompletedCount() / total) * 100);
    },

    requestStudyTimerAutostart: (request) => set({ studyTimerAutostartRequest: request }),

    clearStudyTimerAutostart: () => set({ studyTimerAutostartRequest: null }),
  }))
);

export { COMPLETION_THRESHOLD };
