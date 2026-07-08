import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { shell } from "electron";

const execFileAsync = promisify(execFile);

export const CHATGPT_URL = "https://chatgpt.com";

export async function openUrlInChrome(url: string): Promise<void> {
  const platform = process.platform;

  try {
    if (platform === "darwin") {
      await execFileAsync("open", ["-a", "Google Chrome", url]);
      return;
    }

    if (platform === "win32") {
      await execFileAsync("cmd", ["/c", "start", "chrome", url], { windowsHide: true });
      return;
    }

    await execFileAsync("google-chrome", [url]);
  } catch {
    await shell.openExternal(url);
  }
}
