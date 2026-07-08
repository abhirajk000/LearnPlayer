import { contextBridge, ipcRenderer } from "electron";
import { IPC_CHANNELS } from "../ipc/channels";
import type { IpcApi } from "../ipc/types";
import type { DurationUpdatePayload } from "../ipc/types";
import type { Course, Lesson, LessonDraft, LessonNote, Progress, Resource, Settings, VideoSource, LessonFolderInfo } from "../types";

const api: IpcApi = {
  selectCoursesFolder: (): Promise<string | null> =>
    ipcRenderer.invoke(IPC_CHANNELS.SELECT_COURSES_FOLDER),

  readCourses: (folderPath?: string): Promise<Course[]> =>
    ipcRenderer.invoke(IPC_CHANNELS.READ_COURSES, folderPath),

  readVideos: (courseId: string, coursePath: string): Promise<Lesson[]> =>
    ipcRenderer.invoke(IPC_CHANNELS.READ_VIDEOS, courseId, coursePath),

  syncCourse: (coursePath?: string) => ipcRenderer.invoke(IPC_CHANNELS.SYNC_COURSE, coursePath),

  readResources: (coursePath: string, lessonId: string, lessonVideoPath: string): Promise<Resource[]> =>
    ipcRenderer.invoke(IPC_CHANNELS.READ_RESOURCES, coursePath, lessonId, lessonVideoPath),

  listLessonFolder: (coursePath: string, lessonVideoPath: string): Promise<LessonFolderInfo | null> =>
    ipcRenderer.invoke(IPC_CHANNELS.LIST_LESSON_FOLDER, coursePath, lessonVideoPath),

  readTextResource: (filePath: string): Promise<string | null> =>
    ipcRenderer.invoke(IPC_CHANNELS.READ_TEXT_RESOURCE, filePath),

  saveProgress: (progress: Progress): Promise<void> =>
    ipcRenderer.invoke(IPC_CHANNELS.SAVE_PROGRESS, progress),

  loadProgress: (): Promise<Progress> =>
    ipcRenderer.invoke(IPC_CHANNELS.LOAD_PROGRESS),

  saveSettings: (settings: Settings): Promise<void> =>
    ipcRenderer.invoke(IPC_CHANNELS.SAVE_SETTINGS, settings),

  loadSettings: (): Promise<Settings> =>
    ipcRenderer.invoke(IPC_CHANNELS.LOAD_SETTINGS),

  getVideoUrl: (videoPath: string): Promise<VideoSource> =>
    ipcRenderer.invoke(IPC_CHANNELS.GET_VIDEO_URL, videoPath),

  loadLessonNotes: (lessonId: string): Promise<LessonNote[]> =>
    ipcRenderer.invoke(IPC_CHANNELS.LOAD_LESSON_NOTES, lessonId),

  saveLessonNote: (note: Omit<LessonNote, "createdAt" | "updatedAt">): Promise<LessonNote> =>
    ipcRenderer.invoke(IPC_CHANNELS.SAVE_LESSON_NOTE, note),

  deleteLessonNote: (noteId: string): Promise<void> =>
    ipcRenderer.invoke(IPC_CHANNELS.DELETE_LESSON_NOTE, noteId),

  loadLessonDraft: (lessonId: string): Promise<LessonDraft | null> =>
    ipcRenderer.invoke(IPC_CHANNELS.LOAD_LESSON_DRAFT, lessonId),

  saveLessonDraft: (draft: LessonDraft): Promise<void> =>
    ipcRenderer.invoke(IPC_CHANNELS.SAVE_LESSON_DRAFT, draft),

  openResource: (resourcePath: string): Promise<void> =>
    ipcRenderer.invoke(IPC_CHANNELS.OPEN_RESOURCE, resourcePath),

  downloadResource: (sourcePath: string): Promise<{ saved: boolean; path?: string }> =>
    ipcRenderer.invoke(IPC_CHANNELS.DOWNLOAD_RESOURCE, sourcePath),

  prefetchDurations: (
    items: Array<{ lessonId: string; videoPath: string }>
  ): Promise<{ started: boolean }> =>
    ipcRenderer.invoke(IPC_CHANNELS.PREFETCH_DURATIONS, items),

  cacheVideoDuration: (
    videoPath: string,
    durationSeconds: number,
    coursePath?: string
  ): Promise<void> =>
    ipcRenderer.invoke(IPC_CHANNELS.CACHE_VIDEO_DURATION, videoPath, durationSeconds, coursePath),

  persistLessonDuration: (
    coursePath: string,
    videoFile: string,
    durationSeconds: number
  ): Promise<void> =>
    ipcRenderer.invoke(IPC_CHANNELS.PERSIST_LESSON_DURATION, coursePath, videoFile, durationSeconds),

  openChatGptInChrome: (): Promise<void> =>
    ipcRenderer.invoke(IPC_CHANNELS.OPEN_CHATGPT_IN_CHROME),

  openVSCode: (folderPath?: string): Promise<void> =>
    ipcRenderer.invoke(IPC_CHANNELS.OPEN_VSCODE, folderPath),

  onDurationUpdated: (callback: (payload: DurationUpdatePayload) => void) => {
    const listener = (_event: Electron.IpcRendererEvent, payload: DurationUpdatePayload) => {
      callback(payload);
    };
    ipcRenderer.on(IPC_CHANNELS.DURATION_UPDATED, listener);
    return () => {
      ipcRenderer.removeListener(IPC_CHANNELS.DURATION_UPDATED, listener);
    };
  },

  toggleWindowFullscreen: (): Promise<boolean> =>
    ipcRenderer.invoke(IPC_CHANNELS.TOGGLE_WINDOW_FULLSCREEN),

  isWindowFullscreen: (): Promise<boolean> =>
    ipcRenderer.invoke(IPC_CHANNELS.IS_WINDOW_FULLSCREEN),

  onWindowFullscreenChanged: (callback: (isFullscreen: boolean) => void) => {
    const listener = (_event: Electron.IpcRendererEvent, isFullscreen: boolean) => {
      callback(isFullscreen);
    };
    ipcRenderer.on(IPC_CHANNELS.WINDOW_FULLSCREEN_CHANGED, listener);
    return () => {
      ipcRenderer.removeListener(IPC_CHANNELS.WINDOW_FULLSCREEN_CHANGED, listener);
    };
  },
};

contextBridge.exposeInMainWorld("api", api);
