import type { Course, Lesson, LessonDraft, LessonNote, Progress, Resource, Settings, VideoSource, LessonFolderInfo } from "@/types";
import type { DurationUpdatePayload } from "@/ipc/types";

export const ipcService = {
  selectCoursesFolder: (): Promise<string | null> => window.api.selectCoursesFolder(),

  readCourses: (folderPath?: string): Promise<Course[]> =>
    window.api.readCourses(folderPath),

  readVideos: (courseId: string, coursePath: string): Promise<Lesson[]> =>
    window.api.readVideos(courseId, coursePath),

  syncCourse: (coursePath?: string) => window.api.syncCourse(coursePath),

  readResources: (coursePath: string, lessonId: string, lessonVideoPath: string): Promise<Resource[]> =>
    window.api.readResources(coursePath, lessonId, lessonVideoPath),

  listLessonFolder: (coursePath: string, lessonVideoPath: string): Promise<LessonFolderInfo | null> =>
    window.api.listLessonFolder(coursePath, lessonVideoPath),

  readTextResource: (filePath: string): Promise<string | null> =>
    window.api.readTextResource(filePath),

  saveProgress: (progress: Progress): Promise<void> => window.api.saveProgress(progress),

  loadProgress: (): Promise<Progress> => window.api.loadProgress(),

  saveSettings: (settings: Settings): Promise<void> => window.api.saveSettings(settings),

  loadSettings: (): Promise<Settings> => window.api.loadSettings(),

  getVideoUrl: (videoPath: string): Promise<VideoSource> => window.api.getVideoUrl(videoPath),

  loadLessonNotes: (lessonId: string): Promise<LessonNote[]> =>
    window.api.loadLessonNotes(lessonId),

  saveLessonNote: (note: Omit<LessonNote, "createdAt" | "updatedAt">): Promise<LessonNote> =>
    window.api.saveLessonNote(note),

  deleteLessonNote: (noteId: string): Promise<void> => window.api.deleteLessonNote(noteId),

  loadLessonDraft: (lessonId: string): Promise<LessonDraft | null> =>
    window.api.loadLessonDraft(lessonId),

  saveLessonDraft: (draft: LessonDraft): Promise<void> => window.api.saveLessonDraft(draft),

  openResource: (resourcePath: string): Promise<void> => window.api.openResource(resourcePath),

  downloadResource: (sourcePath: string): Promise<{ saved: boolean; path?: string }> =>
    window.api.downloadResource(sourcePath),

  prefetchDurations: (
    items: Array<{ lessonId: string; videoPath: string }>
  ): Promise<{ started: boolean }> => window.api.prefetchDurations(items),

  cacheVideoDuration: (
    videoPath: string,
    durationSeconds: number,
    coursePath?: string
  ): Promise<void> => window.api.cacheVideoDuration(videoPath, durationSeconds, coursePath),

  persistLessonDuration: (
    coursePath: string,
    videoFile: string,
    durationSeconds: number
  ): Promise<void> => window.api.persistLessonDuration(coursePath, videoFile, durationSeconds),

  openChatGptInChrome: (): Promise<void> => window.api.openChatGptInChrome(),

  openVSCode: (folderPath?: string): Promise<void> => window.api.openVSCode(folderPath),

  onDurationUpdated: (callback: (payload: DurationUpdatePayload) => void): (() => void) =>
    window.api.onDurationUpdated(callback),

  toggleWindowFullscreen: (): Promise<boolean> => window.api.toggleWindowFullscreen(),

  isWindowFullscreen: (): Promise<boolean> => window.api.isWindowFullscreen(),

  onWindowFullscreenChanged: (callback: (isFullscreen: boolean) => void): (() => void) =>
    window.api.onWindowFullscreenChanged(callback),
};
