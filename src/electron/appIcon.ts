import { app, nativeImage, type NativeImage } from "electron";
import { existsSync } from "node:fs";
import { join } from "node:path";

function iconCandidates(): string[] {
  return [
    join(process.cwd(), "build/icon.png"),
    join(app.getAppPath(), "build/icon.png"),
    join(__dirname, "../../build/icon.png"),
    join(__dirname, "../../../build/icon.png"),
  ];
}

export function resolveAppIcon(): NativeImage | undefined {
  for (const path of iconCandidates()) {
    if (existsSync(path)) {
      const image = nativeImage.createFromPath(path);
      if (!image.isEmpty()) return image;
    }
  }
  return undefined;
}
