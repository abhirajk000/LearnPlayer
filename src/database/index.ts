import Database from "better-sqlite3";
import { app } from "electron";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { randomUUID } from "node:crypto";
import type {
  CourseProgress,
  LessonDraft,
  LessonNote,
  LessonProgress,
  Progress,
  Settings,
} from "@/types";
import { DEFAULT_SETTINGS } from "@/types";
import { normalizeThemeId } from "@/constants/themes";
import { APP_DB_FILE } from "@/constants/app";
import { resolveDefaultCoursesFolder } from "@/services/courseSync";

let db: Database.Database | null = null;

function getDbPath(): string {
  return join(app.getPath("userData"), APP_DB_FILE);
}

export function initDatabase(): Database.Database {
  if (db) return db;

  db = new Database(getDbPath());
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");

  db.exec(`
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS course_progress (
      course_id TEXT PRIMARY KEY,
      last_opened_lesson_id TEXT,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS lesson_progress (
      lesson_id TEXT PRIMARY KEY,
      course_id TEXT NOT NULL,
      completed INTEGER NOT NULL DEFAULT 0,
      watch_percentage REAL NOT NULL DEFAULT 0,
      last_position REAL NOT NULL DEFAULT 0,
      last_watched_at TEXT,
      FOREIGN KEY (course_id) REFERENCES course_progress(course_id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS app_state (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS lesson_notes (
      id TEXT PRIMARY KEY,
      lesson_id TEXT NOT NULL,
      course_id TEXT NOT NULL,
      body TEXT NOT NULL,
      video_timestamp REAL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS lesson_drafts (
      lesson_id TEXT PRIMARY KEY,
      course_id TEXT NOT NULL,
      content TEXT NOT NULL DEFAULT '',
      updated_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_lesson_notes_lesson ON lesson_notes(lesson_id);

    CREATE TABLE IF NOT EXISTS video_duration_cache (
      video_path TEXT PRIMARY KEY,
      file_size INTEGER NOT NULL,
      file_mtime_ms INTEGER NOT NULL,
      duration_seconds REAL NOT NULL,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  return db;
}

export function closeDatabase(): void {
  if (db) {
    db.close();
    db = null;
  }
}

function getSetting<T>(key: string, fallback: T): T {
  const database = initDatabase();
  const row = database.prepare("SELECT value FROM settings WHERE key = ?").get(key) as
    | { value: string }
    | undefined;
  if (!row) return fallback;
  try {
    return JSON.parse(row.value) as T;
  } catch {
    return fallback;
  }
}

function setSetting(key: string, value: unknown): void {
  const database = initDatabase();
  database
    .prepare(
      "INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value"
    )
    .run(key, JSON.stringify(value));
}

export function loadSettingsFromDb(): Settings {
  const stored = getSetting<Partial<Settings> & { studyTimerOnboardingDone?: boolean }>(
    "app_settings",
    {}
  );
  const { studyTimerOnboardingDone: _legacyOnboardingDone, ...storedSettings } = stored;
  const settings = { ...DEFAULT_SETTINGS, ...storedSettings };
  settings.theme = normalizeThemeId(settings.theme);

  if (settings.coursesFolder && !existsSync(settings.coursesFolder)) {
    settings.coursesFolder = null;
  }

  if (!settings.coursesFolder) {
    settings.coursesFolder = resolveDefaultCoursesFolder();
    setSetting("app_settings", settings);
  }

  return settings;
}

export function saveSettingsToDb(settings: Settings): void {
  setSetting("app_settings", settings);
}

export function loadProgressFromDb(): Progress {
  const database = initDatabase();

  const lastOpenedRow = database
    .prepare("SELECT value FROM app_state WHERE key = 'last_opened_course_id'")
    .get() as { value: string } | undefined;

  const courseRows = database
    .prepare("SELECT course_id, last_opened_lesson_id FROM course_progress")
    .all() as Array<{ course_id: string; last_opened_lesson_id: string | null }>;

  const lessonRows = database
    .prepare(
      `SELECT lesson_id, course_id, completed, watch_percentage, last_position, last_watched_at
       FROM lesson_progress`
    )
    .all() as Array<{
    lesson_id: string;
    course_id: string;
    completed: number;
    watch_percentage: number;
    last_position: number;
    last_watched_at: string | null;
  }>;

  const courses: Record<string, CourseProgress> = {};

  for (const course of courseRows) {
    courses[course.course_id] = {
      courseId: course.course_id,
      completedLessons: [],
      lastOpenedLessonId: course.last_opened_lesson_id,
      lessons: {},
    };
  }

  for (const lesson of lessonRows) {
    if (!courses[lesson.course_id]) {
      courses[lesson.course_id] = {
        courseId: lesson.course_id,
        completedLessons: [],
        lastOpenedLessonId: null,
        lessons: {},
      };
    }

    const lessonProgress: LessonProgress = {
      lessonId: lesson.lesson_id,
      courseId: lesson.course_id,
      completed: lesson.completed === 1,
      watchPercentage: lesson.watch_percentage,
      lastPosition: lesson.last_position,
      lastWatchedAt: lesson.last_watched_at ?? new Date().toISOString(),
    };

    courses[lesson.course_id].lessons[lesson.lesson_id] = lessonProgress;

    if (lessonProgress.completed) {
      courses[lesson.course_id].completedLessons.push(lesson.lesson_id);
    }
  }

  return {
    courses,
    lastOpenedCourseId: lastOpenedRow?.value ?? null,
  };
}

export function saveProgressToDb(progress: Progress): void {
  const database = initDatabase();

  const upsertCourse = database.prepare(`
    INSERT INTO course_progress (course_id, last_opened_lesson_id, updated_at)
    VALUES (?, ?, datetime('now'))
    ON CONFLICT(course_id) DO UPDATE SET
      last_opened_lesson_id = excluded.last_opened_lesson_id,
      updated_at = datetime('now')
  `);

  const upsertLesson = database.prepare(`
    INSERT INTO lesson_progress (lesson_id, course_id, completed, watch_percentage, last_position, last_watched_at)
    VALUES (?, ?, ?, ?, ?, ?)
    ON CONFLICT(lesson_id) DO UPDATE SET
      course_id = excluded.course_id,
      completed = excluded.completed,
      watch_percentage = excluded.watch_percentage,
      last_position = excluded.last_position,
      last_watched_at = excluded.last_watched_at
  `);

  const setAppState = database.prepare(`
    INSERT INTO app_state (key, value) VALUES (?, ?)
    ON CONFLICT(key) DO UPDATE SET value = excluded.value
  `);

  const transaction = database.transaction(() => {
    if (progress.lastOpenedCourseId) {
      setAppState.run("last_opened_course_id", progress.lastOpenedCourseId);
    }

    for (const courseProgress of Object.values(progress.courses)) {
      upsertCourse.run(courseProgress.courseId, courseProgress.lastOpenedLessonId);

      for (const lessonProgress of Object.values(courseProgress.lessons)) {
        upsertLesson.run(
          lessonProgress.lessonId,
          lessonProgress.courseId,
          lessonProgress.completed ? 1 : 0,
          lessonProgress.watchPercentage,
          lessonProgress.lastPosition,
          lessonProgress.lastWatchedAt
        );
      }
    }
  });

  transaction();
}

export function loadLessonNotesFromDb(lessonId: string): LessonNote[] {
  const database = initDatabase();
  const rows = database
    .prepare(
      `SELECT id, lesson_id, course_id, body, video_timestamp, created_at, updated_at
       FROM lesson_notes WHERE lesson_id = ? ORDER BY video_timestamp ASC, created_at ASC`
    )
    .all(lessonId) as Array<{
    id: string;
    lesson_id: string;
    course_id: string;
    body: string;
    video_timestamp: number | null;
    created_at: string;
    updated_at: string;
  }>;

  return rows.map((row) => ({
    id: row.id,
    lessonId: row.lesson_id,
    courseId: row.course_id,
    body: row.body,
    videoTimestamp: row.video_timestamp,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }));
}

export function saveLessonNoteToDb(note: Omit<LessonNote, "id" | "createdAt" | "updatedAt"> & { id?: string }): LessonNote {
  const database = initDatabase();
  const now = new Date().toISOString();
  const id = note.id ?? randomUUID();

  database
    .prepare(
      `INSERT INTO lesson_notes (id, lesson_id, course_id, body, video_timestamp, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET
         body = excluded.body,
         video_timestamp = excluded.video_timestamp,
         updated_at = excluded.updated_at`
    )
    .run(id, note.lessonId, note.courseId, note.body, note.videoTimestamp, now, now);

  return {
    id,
    lessonId: note.lessonId,
    courseId: note.courseId,
    body: note.body,
    videoTimestamp: note.videoTimestamp,
    createdAt: now,
    updatedAt: now,
  };
}

export function deleteLessonNoteFromDb(noteId: string): void {
  const database = initDatabase();
  database.prepare("DELETE FROM lesson_notes WHERE id = ?").run(noteId);
}

export function loadLessonDraftFromDb(lessonId: string): LessonDraft | null {
  const database = initDatabase();
  const row = database
    .prepare("SELECT lesson_id, course_id, content, updated_at FROM lesson_drafts WHERE lesson_id = ?")
    .get(lessonId) as
    | { lesson_id: string; course_id: string; content: string; updated_at: string }
    | undefined;

  if (!row) return null;

  return {
    lessonId: row.lesson_id,
    courseId: row.course_id,
    content: row.content,
    updatedAt: row.updated_at,
  };
}

export function saveLessonDraftToDb(draft: LessonDraft): void {
  const database = initDatabase();
  database
    .prepare(
      `INSERT INTO lesson_drafts (lesson_id, course_id, content, updated_at)
       VALUES (?, ?, ?, ?)
       ON CONFLICT(lesson_id) DO UPDATE SET
         content = excluded.content,
         updated_at = excluded.updated_at`
    )
    .run(draft.lessonId, draft.courseId, draft.content, draft.updatedAt);
}

export function getCachedVideoDuration(
  videoPath: string,
  fileSize: number,
  fileMtimeMs: number
): number | null {
  const database = initDatabase();
  const row = database
    .prepare(
      `SELECT duration_seconds, file_size, file_mtime_ms
       FROM video_duration_cache WHERE video_path = ?`
    )
    .get(videoPath) as
    | { duration_seconds: number; file_size: number; file_mtime_ms: number }
    | undefined;

  if (!row) return null;
  if (row.file_size !== fileSize || row.file_mtime_ms !== fileMtimeMs) return null;
  return row.duration_seconds > 0 ? row.duration_seconds : null;
}

export function getCachedVideoDurationByFilename(
  videoFile: string,
  fileSize?: number
): number | null {
  const candidates = [videoFile];
  if (videoFile.startsWith("E ")) {
    candidates.push(videoFile.replace(/^E /, "Episode "));
  } else if (videoFile.startsWith("Episode ")) {
    candidates.push(videoFile.replace(/^Episode /, "E "));
  }

  for (const candidate of candidates) {
    const duration = lookupCachedVideoDurationByFilename(candidate, fileSize);
    if (duration) return duration;
  }
  return null;
}

function lookupCachedVideoDurationByFilename(
  videoFile: string,
  fileSize?: number
): number | null {
  const database = initDatabase();
  const escaped = videoFile.replace(/\\/g, "\\\\").replace(/%/g, "\\%").replace(/_/g, "\\_");
  const pattern = `%${escaped}`;

  let query = `SELECT duration_seconds FROM video_duration_cache
    WHERE video_path LIKE ? ESCAPE '\\' AND duration_seconds > 0`;
  const params: Array<string | number> = [pattern];

  if (fileSize !== undefined) {
    query += ` AND file_size = ?`;
    params.push(fileSize);
  }

  query += ` ORDER BY updated_at DESC LIMIT 1`;

  const row = database.prepare(query).get(...params) as { duration_seconds: number } | undefined;
  return row?.duration_seconds ?? null;
}

export function saveCachedVideoDuration(
  videoPath: string,
  fileSize: number,
  fileMtimeMs: number,
  durationSeconds: number
): void {
  if (durationSeconds <= 0) return;
  const database = initDatabase();
  database
    .prepare(
      `INSERT INTO video_duration_cache (video_path, file_size, file_mtime_ms, duration_seconds, updated_at)
       VALUES (?, ?, ?, ?, datetime('now'))
       ON CONFLICT(video_path) DO UPDATE SET
         file_size = excluded.file_size,
         file_mtime_ms = excluded.file_mtime_ms,
         duration_seconds = excluded.duration_seconds,
         updated_at = datetime('now')`
    )
    .run(videoPath, fileSize, fileMtimeMs, durationSeconds);
}
