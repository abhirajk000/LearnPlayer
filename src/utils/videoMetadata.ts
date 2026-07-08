import { spawn } from "node:child_process";
import { extname } from "node:path";
import { pathToFileURL } from "node:url";

const MIME_TYPES: Record<string, string> = {
  ".mp4": "video/mp4",
  ".mkv": "video/x-matroska",
  ".mov": "video/mp4",
  ".webm": "video/webm",
  ".m4v": "video/x-m4v",
  ".avi": "video/x-msvideo",
};

export function mimeTypeForVideo(filePath: string): string {
  const ext = extname(filePath).toLowerCase();
  return MIME_TYPES[ext] ?? "video/mp4";
}

export function toLocalVideoUrl(filePath: string): string {
  return pathToFileURL(filePath).href;
}

export function parseLocalVideoPath(requestUrl: string): string | null {
  try {
    const url = new URL(requestUrl);
    const pathParam = url.searchParams.get("path");
    if (pathParam) return decodeURIComponent(pathParam);
  } catch {
    /* fall through */
  }

  const legacy = requestUrl.replace(/^localvideo:\/\//, "");
  if (!legacy) return null;

  if (legacy.includes("%")) {
    try {
      return decodeURIComponent(legacy);
    } catch {
      return null;
    }
  }

  return legacy.startsWith("/") ? legacy : `/${legacy}`;
}

export function probeVideoDuration(filePath: string): Promise<number | null> {
  return new Promise((resolve) => {
    const proc = spawn(
      "ffprobe",
      [
        "-v",
        "error",
        "-probesize",
        "5242880",
        "-analyzeduration",
        "5000000",
        "-show_entries",
        "format=duration",
        "-of",
        "default=noprint_wrappers=1:nokey=1",
        filePath,
      ],
      { stdio: ["ignore", "pipe", "ignore"] }
    );

    let output = "";
    let settled = false;

    const finish = (value: number | null) => {
      if (settled) return;
      settled = true;
      clearTimeout(timeout);
      resolve(value);
    };

    const timeout = setTimeout(() => {
      proc.kill();
      finish(null);
    }, 8000);

    proc.stdout.on("data", (chunk: Buffer) => {
      output += chunk.toString();
    });

    proc.on("error", () => finish(null));
    proc.on("close", (code) => {
      if (code !== 0) {
        finish(null);
        return;
      }
      const duration = Number.parseFloat(output.trim());
      finish(Number.isFinite(duration) && duration > 0 ? duration : null);
    });
  });
}
