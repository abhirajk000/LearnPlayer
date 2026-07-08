import { execFile } from "node:child_process";
import { access } from "node:fs/promises";
import { promisify } from "node:util";
import { shell } from "electron";

const execFileAsync = promisify(execFile);

const MAC_APP_NAMES = ["Visual Studio Code", "Code"] as const;

async function pathExists(targetPath: string): Promise<boolean> {
  try {
    await access(targetPath);
    return true;
  } catch {
    return false;
  }
}

async function openMacApp(appName: string, folderPath?: string): Promise<void> {
  const args = folderPath ? ["-a", appName, folderPath] : ["-a", appName];
  await execFileAsync("open", args);
}

async function openWithCodeCli(folderPath?: string): Promise<void> {
  const args = folderPath ? [folderPath] : [];
  await execFileAsync("code", args);
}

export async function openInVSCode(folderPath?: string): Promise<void> {
  if (folderPath && !(await pathExists(folderPath))) {
    throw new Error("Folder not found");
  }

  const platform = process.platform;

  try {
    if (platform === "darwin") {
      for (const appName of MAC_APP_NAMES) {
        try {
          await openMacApp(appName, folderPath);
          return;
        } catch {
          // try next app name
        }
      }
      await openWithCodeCli(folderPath);
      return;
    }

    if (platform === "win32") {
      const args = folderPath ? [folderPath] : ["."];
      await execFileAsync("cmd", ["/c", "code", ...args], { windowsHide: true });
      return;
    }

    await openWithCodeCli(folderPath);
  } catch {
    if (folderPath) {
      const result = await shell.openPath(folderPath);
      if (result) throw new Error(result);
      return;
    }
    throw new Error("VS Code is not installed or not available in PATH");
  }
}
