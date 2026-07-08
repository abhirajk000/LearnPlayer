export type LessonStatus = "completed" | "current" | "upcoming";

export type { ThemeId } from "@/constants/themes";
import type { ThemeId } from "@/constants/themes";
import { DEFAULT_THEME_ID } from "@/constants/themes";

export type ResourceKind = "pdf" | "zip" | "image" | "note" | "file" | "link";

export interface Course {
  id: string;
  title: string;
  path: string;
  description?: string;
  moduleCount: number;
  lessonCount: number;
  thumbnailPath?: string;
}

export interface Lesson {
  id: string;
  courseId: string;
  title: string;
  duration: string;
  durationSeconds: number;
  status: LessonStatus;
  module: string;
  videoPath?: string;
  videoFile?: string;
  videoAvailable: boolean;
  description?: string;
  order: number;
}

export interface LessonFolderEntry {
  name: string;
  path: string;
  relativePath: string;
  type: "file" | "folder";
  size?: string;
  sizeBytes?: number;
  depth?: number;
  children?: LessonFolderEntry[];
}

export interface LessonFolderInfo {
  folderPath: string;
  relativePath: string;
  items: LessonFolderEntry[];
}

export interface Resource {
  id: string;
  lessonId: string;
  name: string;
  path: string;
  size: string;
  sizeBytes: number;
  type: "file" | "link";
  kind: ResourceKind;
}

export interface LessonProgress {
  lessonId: string;
  courseId: string;
  completed: boolean;
  watchPercentage: number;
  lastPosition: number;
  lastWatchedAt: string;
}

export interface CourseProgress {
  courseId: string;
  completedLessons: string[];
  lastOpenedLessonId: string | null;
  lessons: Record<string, LessonProgress>;
}

export interface Progress {
  courses: Record<string, CourseProgress>;
  lastOpenedCourseId: string | null;
}

export type StudyTimerMode = "stopwatch" | "countdown";

export interface StudyTimerAutostartRequest {
  mode: StudyTimerMode;
  durationSeconds?: number;
}

export interface Settings {
  coursesFolder: string | null;
  volume: number;
  playbackSpeed: number;
  theme: ThemeId;
  autoResume: boolean;
  autoNext: boolean;
  lastOpenedLessonId: string | null;
  studyTimerMode: StudyTimerMode;
}

export const DEFAULT_SETTINGS: Settings = {
  coursesFolder: null,
  volume: 72,
  playbackSpeed: 1,
  theme: DEFAULT_THEME_ID,
  autoResume: true,
  autoNext: true,
  lastOpenedLessonId: null,
  studyTimerMode: "stopwatch",
};

export interface LessonNote {
  id: string;
  lessonId: string;
  courseId: string;
  body: string;
  videoTimestamp: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface LessonDraft {
  lessonId: string;
  courseId: string;
  content: string;
  updatedAt: string;
}

export const COMPLETION_THRESHOLD = 0.95;
export const AUTO_NEXT_DELAY_MS = 2000;

export interface VideoSource {
  url: string;
  mimeType: string;
  durationSeconds: number | null;
}

export interface IpcResult<T> {
  success: boolean;
  data?: T;
  error?: string;
}
