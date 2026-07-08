import { app } from "electron";
import { copyFileSync, existsSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { APP_DB_FILE } from "@/constants/app";

const LEGACY_SUPPORT_DIRS = ["localvideo", "LocalViDEO", "LearnPlayer"];
const LEGACY_DB_FILES = ["localvideo.db", APP_DB_FILE];

export function migrateLegacyUserData(): void {
  const appData = app.getPath("appData");
  const userData = app.getPath("userData");
  const targetDb = join(userData, APP_DB_FILE);

  if (existsSync(targetDb)) return;

  for (const dirName of LEGACY_SUPPORT_DIRS) {
    const legacyDir = join(appData, dirName);
    for (const dbName of LEGACY_DB_FILES) {
      const legacyDb = join(legacyDir, dbName);
      if (existsSync(legacyDb)) {
        mkdirSync(userData, { recursive: true });
        copyFileSync(legacyDb, targetDb);
        return;
      }
    }
  }
}
