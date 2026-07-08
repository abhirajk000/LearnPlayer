import { BrowserWindow, ipcMain, dialog, protocol, shell } from "electron";
import { copyFile, stat } from "node:fs/promises";
import { basename, extname } from "node:path";
import { IPC_CHANNELS } from "@/ipc/channels";
import {
  initDatabase,
  closeDatabase,
  loadSettingsFromDb,
  saveSettingsToDb,
  loadProgressFromDb,
  saveProgressToDb,
  loadLessonNotesFromDb,
  saveLessonNoteToDb,
  deleteLessonNoteFromDb,
  loadLessonDraftFromDb,
  saveLessonDraftToDb,
} from "@/database";
import { scanCourses, scanVideos, scanResources } from "@/services/fileSystem";
import { readTextResource, scanLessonAssignmentFolder } from "@/services/lessonFolder";
import { CHATGPT_URL, openUrlInChrome } from "../electron/openInChrome";
import { openInVSCode } from "../electron/openInVSCode";
import {
  cacheVideoDuration,
  hydrateLessonsWithCachedDurations,
  resolveCachedDuration,
  startDurationPrefetch,
} from "@/services/durationCache";
import { persistLessonDurationToManifest } from "@/services/courseManifest";
import { syncCourseFolder, resolveDefaultCoursesFolder, NAMASTE_REACT_COURSE_FOLDER } from "@/services/courseSync";
import { naturalSortBy } from "@/utils/naturalSort";
import { readFileRange, streamFile } from "@/utils/fileStream";
import {
  mimeTypeForVideo,
  parseLocalVideoPath,
  toLocalVideoUrl,
} from "@/utils/videoMetadata";
import type { LessonDraft, LessonNote, Progress, Settings, VideoSource } from "@/types";

const MIME_TYPES: Record<string, string> = {
  ".mp4": "video/mp4",
  ".mkv": "video/x-matroska",
  ".mov": "video/mp4",
  ".webm": "video/webm",
  ".m4v": "video/x-m4v",
  ".avi": "video/x-msvideo",
};

function buildVideoHeaders(mimeType: string, fileSize: number, extra?: Record<string, string>) {
  return {
    "Content-Type": mimeType,
    "Accept-Ranges": "bytes",
    "Content-Length": String(fileSize),
    "Access-Control-Allow-Origin": "*",
    "Cache-Control": "no-store",
    ...extra,
  };
}

function ipcError(message: string): never {
  throw new Error(message);
}

function wrapHandler<T extends unknown[], R>(label: string, fn: (...args: T) => Promise<R>) {
  return async (...args: T): Promise<R> => {
    try {
      return await fn(...args);
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      console.error(`[IPC ${label}]`, message);
      return ipcError(message);
    }
  };
}

export function registerIpcHandlers(): void {
  ipcMain.handle(
    IPC_CHANNELS.SELECT_COURSES_FOLDER,
    wrapHandler("select-courses-folder", async () => {
      const result = await dialog.showOpenDialog({
        properties: ["openDirectory"],
        title: "Select Courses Folder",
      });

      if (result.canceled || result.filePaths.length === 0) {
        return null;
      }

      const folderPath = result.filePaths[0];
      const settings = loadSettingsFromDb();
      settings.coursesFolder = folderPath;
      saveSettingsToDb(settings);

      return folderPath;
    })
  );

  ipcMain.handle(
    IPC_CHANNELS.READ_COURSES,
    wrapHandler("read-courses", async (_event, folderPath?: string) => {
      const settings = loadSettingsFromDb();
      let path = folderPath ?? settings.coursesFolder;

      if (!path) {
        path = resolveDefaultCoursesFolder();
        settings.coursesFolder = path;
        saveSettingsToDb(settings);
      }

      try {
        await stat(path);
      } catch {
        path = resolveDefaultCoursesFolder();
        settings.coursesFolder = path;
        saveSettingsToDb(settings);
      }

      await syncCourseFolder(NAMASTE_REACT_COURSE_FOLDER);

      let courses = await scanCourses(path);

      if (courses.length === 0) {
        courses = await scanCourses(NAMASTE_REACT_COURSE_FOLDER);
        if (courses.length > 0) {
          settings.coursesFolder = path;
          saveSettingsToDb(settings);
        }
      }

      return naturalSortBy(courses, (c) => c.title);
    })
  );

  ipcMain.handle(
    IPC_CHANNELS.SYNC_COURSE,
    wrapHandler("sync-course", async (_event, coursePath?: string) => {
      return syncCourseFolder(coursePath ?? NAMASTE_REACT_COURSE_FOLDER);
    })
  );

  ipcMain.handle(
    IPC_CHANNELS.READ_VIDEOS,
    wrapHandler("read-videos", async (_event, courseId: string, coursePath: string) => {
      try {
        await stat(coursePath);
      } catch {
        return [];
      }
      await syncCourseFolder(coursePath);
      const lessons = await scanVideos(courseId, coursePath);
      return hydrateLessonsWithCachedDurations(lessons);
    })
  );

  ipcMain.handle(
    IPC_CHANNELS.READ_RESOURCES,
    wrapHandler(
      "read-resources",
      async (_event, coursePath: string, lessonId: string, lessonVideoPath: string) => {
        return scanResources(coursePath, lessonId, lessonVideoPath);
      }
    )
  );

  ipcMain.handle(
    IPC_CHANNELS.LIST_LESSON_FOLDER,
    wrapHandler("list-lesson-folder", async (_event, coursePath: string, lessonVideoPath: string) => {
      return scanLessonAssignmentFolder(coursePath, lessonVideoPath);
    })
  );

  ipcMain.handle(
    IPC_CHANNELS.READ_TEXT_RESOURCE,
    wrapHandler("read-text-resource", async (_event, filePath: string) => {
      return readTextResource(filePath);
    })
  );

  ipcMain.handle(
    IPC_CHANNELS.SAVE_PROGRESS,
    wrapHandler("save-progress", async (_event, progress: Progress) => {
      saveProgressToDb(progress);
    })
  );

  ipcMain.handle(
    IPC_CHANNELS.LOAD_PROGRESS,
    wrapHandler("load-progress", async () => {
      return loadProgressFromDb();
    })
  );

  ipcMain.handle(
    IPC_CHANNELS.SAVE_SETTINGS,
    wrapHandler("save-settings", async (_event, settings: Settings) => {
      saveSettingsToDb(settings);
    })
  );

  ipcMain.handle(
    IPC_CHANNELS.LOAD_SETTINGS,
    wrapHandler("load-settings", async () => {
      return loadSettingsFromDb();
    })
  );

  ipcMain.handle(
    IPC_CHANNELS.GET_VIDEO_URL,
    wrapHandler("get-video-url", async (_event, videoPath: string): Promise<VideoSource> => {
      let fileStat;
      try {
        fileStat = await stat(videoPath);
        if (!fileStat.isFile() || fileStat.size === 0) {
          ipcError("Video file is missing or empty");
        }
      } catch {
        ipcError("Video file not found");
      }

      const durationSeconds = await resolveCachedDuration(videoPath);

      return {
        url: toLocalVideoUrl(videoPath),
        mimeType: mimeTypeForVideo(videoPath),
        durationSeconds,
      };
    })
  );

  ipcMain.handle(
    IPC_CHANNELS.LOAD_LESSON_NOTES,
    wrapHandler("load-lesson-notes", async (_event, lessonId: string) => {
      return loadLessonNotesFromDb(lessonId);
    })
  );

  ipcMain.handle(
    IPC_CHANNELS.SAVE_LESSON_NOTE,
    wrapHandler("save-lesson-note", async (_event, note: Omit<LessonNote, "createdAt" | "updatedAt">) => {
      return saveLessonNoteToDb(note);
    })
  );

  ipcMain.handle(
    IPC_CHANNELS.DELETE_LESSON_NOTE,
    wrapHandler("delete-lesson-note", async (_event, noteId: string) => {
      deleteLessonNoteFromDb(noteId);
    })
  );

  ipcMain.handle(
    IPC_CHANNELS.LOAD_LESSON_DRAFT,
    wrapHandler("load-lesson-draft", async (_event, lessonId: string) => {
      return loadLessonDraftFromDb(lessonId);
    })
  );

  ipcMain.handle(
    IPC_CHANNELS.SAVE_LESSON_DRAFT,
    wrapHandler("save-lesson-draft", async (_event, draft: LessonDraft) => {
      saveLessonDraftToDb(draft);
    })
  );

  ipcMain.handle(
    IPC_CHANNELS.PREFETCH_DURATIONS,
    wrapHandler(
      "prefetch-durations",
      async (event, items: Array<{ lessonId: string; videoPath: string }>) => {
        startDurationPrefetch(event.sender, items);
        return { started: true };
      }
    )
  );

  ipcMain.handle(
    IPC_CHANNELS.CACHE_VIDEO_DURATION,
    wrapHandler(
      "cache-video-duration",
      async (_event, videoPath: string, durationSeconds: number, coursePath?: string) => {
        cacheVideoDuration(videoPath, durationSeconds, coursePath);
      }
    )
  );

  ipcMain.handle(
    IPC_CHANNELS.PERSIST_LESSON_DURATION,
    wrapHandler(
      "persist-lesson-duration",
      async (_event, coursePath: string, videoFile: string, durationSeconds: number) => {
        await persistLessonDurationToManifest(coursePath, videoFile, durationSeconds);
      }
    )
  );

  ipcMain.handle(
    IPC_CHANNELS.OPEN_CHATGPT_IN_CHROME,
    wrapHandler("open-chatgpt-in-chrome", async () => {
      await openUrlInChrome(CHATGPT_URL);
    })
  );

  ipcMain.handle(
    IPC_CHANNELS.OPEN_VSCODE,
    wrapHandler("open-vscode", async (_event, folderPath?: string) => {
      await openInVSCode(folderPath);
    })
  );

  ipcMain.handle(
    IPC_CHANNELS.OPEN_RESOURCE,
    wrapHandler("open-resource", async (_event, resourcePath: string) => {
      try {
        await stat(resourcePath);
      } catch {
        ipcError("Resource file not found");
      }
      const result = await shell.openPath(resourcePath);
      if (result) ipcError(result);
    })
  );

  ipcMain.handle(
    IPC_CHANNELS.DOWNLOAD_RESOURCE,
    wrapHandler("download-resource", async (_event, sourcePath: string) => {
      try {
        await stat(sourcePath);
      } catch {
        ipcError("Resource file not found");
      }

      const result = await dialog.showSaveDialog({
        defaultPath: basename(sourcePath),
        buttonLabel: "Save",
      });

      if (result.canceled || !result.filePath) {
        return { saved: false as const };
      }

      await copyFile(sourcePath, result.filePath);
      return { saved: true as const, path: result.filePath };
    })
  );

  ipcMain.handle(IPC_CHANNELS.TOGGLE_WINDOW_FULLSCREEN, () => {
    const win = BrowserWindow.getFocusedWindow();
    if (!win) return false;
    win.setFullScreen(!win.isFullScreen());
    return win.isFullScreen();
  });

  ipcMain.handle(IPC_CHANNELS.IS_WINDOW_FULLSCREEN, () => {
    return BrowserWindow.getFocusedWindow()?.isFullScreen() ?? false;
  });
}

export function registerLocalVideoProtocol(): void {
  protocol.handle("localvideo", async (request) => {
    try {
      const filePath = parseLocalVideoPath(request.url);
      if (!filePath) {
        return new Response("Invalid video path", { status: 400 });
      }

      const ext = extname(filePath).toLowerCase();
      const mimeType = MIME_TYPES[ext] ?? "video/mp4";

      let fileStat;
      try {
        fileStat = await stat(filePath);
      } catch {
        return new Response("Video not found", { status: 404 });
      }

      if (!fileStat.isFile() || fileStat.size === 0) {
        return new Response("Invalid video file", { status: 404 });
      }

      const fileSize = fileStat.size;

      if (request.method === "HEAD") {
        return new Response(null, {
          status: 200,
          headers: buildVideoHeaders(mimeType, fileSize),
        });
      }

      const rangeHeader = request.headers.get("range");

      if (rangeHeader) {
        const parts = rangeHeader.replace(/bytes=/, "").split("-");
        const start = parseInt(parts[0], 10);
        const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;
        const safeEnd = Math.min(end, fileSize - 1);
        const chunkSize = safeEnd - start + 1;
        const chunk = await readFileRange(filePath, start, safeEnd);

        return new Response(new Uint8Array(chunk), {
          status: 206,
          headers: buildVideoHeaders(mimeType, fileSize, {
            "Content-Range": `bytes ${start}-${safeEnd}/${fileSize}`,
            "Content-Length": String(chunkSize),
          }),
        });
      }

      return new Response(streamFile(filePath), {
        headers: buildVideoHeaders(mimeType, fileSize),
      });
    } catch (err) {
      console.error("[localvideo protocol]", err);
      return new Response("Internal Server Error", { status: 500 });
    }
  });
}

export function initializeDatabase(): void {
  try {
    initDatabase();
  } catch (err) {
    console.error("[database] init failed:", err);
  }
}

export function shutdownDatabase(): void {
  closeDatabase();
}
