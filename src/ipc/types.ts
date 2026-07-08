import type { Course, Lesson, LessonDraft, LessonNote, Progress, Resource, Settings, VideoSource, LessonFolderInfo } from "@/types";

import type { CourseSyncResult } from "@/types/courseManifest";

export interface DurationUpdatePayload {
  lessonId: string;
  durationSeconds: number;
}

export interface IpcApi {
  selectCoursesFolder: () => Promise<string | null>;
  readCourses: (folderPath?: string) => Promise<Course[]>;
  readVideos: (courseId: string, coursePath: string) => Promise<Lesson[]>;
  syncCourse: (coursePath?: string) => Promise<CourseSyncResult>;
  readResources: (coursePath: string, lessonId: string, lessonVideoPath: string) => Promise<Resource[]>;
  listLessonFolder: (coursePath: string, lessonVideoPath: string) => Promise<LessonFolderInfo | null>;
  readTextResource: (filePath: string) => Promise<string | null>;
  saveProgress: (progress: Progress) => Promise<void>;
  loadProgress: () => Promise<Progress>;
  saveSettings: (settings: Settings) => Promise<void>;
  loadSettings: () => Promise<Settings>;
  getVideoUrl: (videoPath: string) => Promise<VideoSource>;
  loadLessonNotes: (lessonId: string) => Promise<LessonNote[]>;
  saveLessonNote: (note: Omit<LessonNote, "createdAt" | "updatedAt">) => Promise<LessonNote>;
  deleteLessonNote: (noteId: string) => Promise<void>;
  loadLessonDraft: (lessonId: string) => Promise<LessonDraft | null>;
  saveLessonDraft: (draft: LessonDraft) => Promise<void>;
  openResource: (resourcePath: string) => Promise<void>;
  downloadResource: (sourcePath: string) => Promise<{ saved: boolean; path?: string }>;
  prefetchDurations: (items: Array<{ lessonId: string; videoPath: string }>) => Promise<{ started: boolean }>;
  cacheVideoDuration: (videoPath: string, durationSeconds: number, coursePath?: string) => Promise<void>;
  persistLessonDuration: (coursePath: string, videoFile: string, durationSeconds: number) => Promise<void>;
  openChatGptInChrome: () => Promise<void>;
  openVSCode: (folderPath?: string) => Promise<void>;
  onDurationUpdated: (callback: (payload: DurationUpdatePayload) => void) => () => void;
  toggleWindowFullscreen: () => Promise<boolean>;
  isWindowFullscreen: () => Promise<boolean>;
  onWindowFullscreenChanged: (callback: (isFullscreen: boolean) => void) => () => void;
}

declare global {
  interface Window {
    api: IpcApi;
  }
}

export {};
