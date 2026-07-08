#!/usr/bin/env node
import { readdir, stat, readFile, writeFile } from "node:fs/promises";
import { basename, join } from "node:path";
import { spawn, execFileSync } from "node:child_process";
import { homedir } from "node:os";

const SSD_COURSE = "/Volumes/Abhiraj SSD/Course/Namaste React";
const MANIFEST_PATHS = [
  join(SSD_COURSE, "namaste-react.course.json"),
  join(homedir(), "Movies", "Namaste React", "namaste-react.course.json"),
  join(homedir(), "Movies", "Courses", "Namaste React", "namaste-react.course.json"),
];
const DB_PATH = join(homedir(), "Library", "Application Support", "LearnPlayer", "learnplayer.db");

function sql(query, params = []) {
  const args = params.flatMap((p) => ["-cmd", `.param set ${params.indexOf(p) + 1} '${String(p).replace(/'/g, "''")}'`]);
  // simpler: use parameterized via escaping
  let q = query;
  for (const p of params) {
    const escaped = typeof p === "number" ? p : `'${String(p).replace(/'/g, "''")}'`;
    q = q.replace("?", escaped);
  }
  try {
    return execFileSync("sqlite3", [DB_PATH, q], { encoding: "utf8" }).trim();
  } catch {
    return "";
  }
}

function probeDuration(filePath) {
  return new Promise((resolve) => {
    const proc = spawn(
      "ffprobe",
      [
        "-v", "error",
        "-probesize", "5242880",
        "-analyzeduration", "5000000",
        "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1",
        filePath,
      ],
      { stdio: ["ignore", "pipe", "ignore"] }
    );
    let output = "";
    const timeout = setTimeout(() => { proc.kill(); resolve(null); }, 15000);
    proc.stdout.on("data", (c) => { output += c.toString(); });
    proc.on("error", () => { clearTimeout(timeout); resolve(null); });
    proc.on("close", (code) => {
      clearTimeout(timeout);
      if (code !== 0) return resolve(null);
      const d = Number.parseFloat(output.trim());
      resolve(Number.isFinite(d) && d > 0 ? d : null);
    });
  });
}

function getCachedByFilename(videoFile) {
  const escaped = videoFile.replace(/'/g, "''");
  const out = sql(
    `SELECT duration_seconds FROM video_duration_cache WHERE video_path LIKE '%${escaped.replace(/%/g, "\\%").replace(/_/g, "\\_")}' ESCAPE '\\' AND duration_seconds > 0 ORDER BY updated_at DESC LIMIT 1;`
  );
  const d = Number.parseFloat(out);
  return Number.isFinite(d) && d > 0 ? d : null;
}

function saveCache(videoPath, size, mtimeMs, duration) {
  const p = videoPath.replace(/'/g, "''");
  sql(
    `INSERT INTO video_duration_cache (video_path, file_size, file_mtime_ms, duration_seconds, updated_at)
     VALUES ('${p}', ${size}, ${mtimeMs}, ${duration}, datetime('now'))
     ON CONFLICT(video_path) DO UPDATE SET
       file_size = excluded.file_size,
       file_mtime_ms = excluded.file_mtime_ms,
       duration_seconds = excluded.duration_seconds,
       updated_at = datetime('now');`
  );
}

async function main() {
  const entries = await readdir(SSD_COURSE);
  const videos = entries.filter((f) => f.endsWith(".mp4")).sort();
  console.log(`Found ${videos.length} videos on SSD`);

  const durations = new Map();
  const concurrency = 4;
  let idx = 0;

  async function worker() {
    while (idx < videos.length) {
      const i = idx++;
      const filename = videos[i];
      const fullPath = join(SSD_COURSE, filename);
      const st = await stat(fullPath);

      const byPath = sql(`SELECT duration_seconds FROM video_duration_cache WHERE video_path = '${fullPath.replace(/'/g, "''")}';`);
      let duration = Number.parseFloat(byPath);

      if (!Number.isFinite(duration) || duration <= 0) {
        duration = getCachedByFilename(filename);
      }

      if (!duration || duration <= 0) {
        process.stdout.write(`Probing ${filename}... `);
        duration = await probeDuration(fullPath);
        console.log(duration ? `${Math.round(duration)}s` : "FAILED");
      } else {
        console.log(`Cached ${filename}: ${Math.round(duration)}s`);
      }

      if (duration && duration > 0) {
        const rounded = Math.round(duration * 10) / 10;
        durations.set(filename, rounded);
        saveCache(fullPath, st.size, st.mtimeMs, rounded);
      }
    }
  }

  await Promise.all(Array.from({ length: concurrency }, () => worker()));

  console.log(`\nStored ${durations.size} durations. Updating manifests...`);

  for (const manifestPath of MANIFEST_PATHS) {
    try {
      const raw = await readFile(manifestPath, "utf8");
      const manifest = JSON.parse(raw);
      let updated = 0;

      for (const mod of manifest.modules ?? []) {
        for (const lesson of mod.lessons ?? []) {
          const d = durations.get(lesson.video);
          if (d) {
            if (lesson.durationSeconds !== d) updated++;
            lesson.durationSeconds = d;
            lesson.available = true;
          }
        }
      }

      manifest.root = ".";
      manifest.syncedAt = new Date().toISOString();
      await writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, "utf8");
      console.log(`Updated ${manifestPath} (${updated} lessons)`);
    } catch (err) {
      console.log(`Skip ${manifestPath}: ${err.message}`);
    }
  }

  console.log("Done.");
}

main().catch((err) => { console.error(err); process.exit(1); });
