import { app, BrowserWindow, shell, protocol } from "electron";
import { join } from "node:path";
import {
  registerIpcHandlers,
  registerLocalVideoProtocol,
  initializeDatabase,
  shutdownDatabase,
} from "../ipc/handlers";
import { IPC_CHANNELS } from "../ipc/channels";
import { APP_NAME } from "@/constants/app";
import { resolveAppIcon } from "./appIcon";
import { migrateLegacyUserData } from "./migrateUserData";

app.setName(APP_NAME);

app.commandLine.appendSwitch("disable-http-cache");
app.commandLine.appendSwitch("disk-cache-size", "1");

protocol.registerSchemesAsPrivileged([
  {
    scheme: "localvideo",
    privileges: {
      standard: true,
      secure: true,
      supportFetchAPI: true,
      stream: true,
      bypassCSP: true,
      corsEnabled: true,
    },
  },
]);

function bindFullscreenEvents(mainWindow: BrowserWindow): void {
  const notify = (isFullscreen: boolean) => {
    mainWindow.webContents.send(IPC_CHANNELS.WINDOW_FULLSCREEN_CHANGED, isFullscreen);
  };

  mainWindow.on("enter-full-screen", () => notify(true));
  mainWindow.on("leave-full-screen", () => notify(false));
}

function createWindow(): void {
  const isDev = !app.isPackaged;
  const appIcon = resolveAppIcon();

  const mainWindow = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 1024,
    minHeight: 700,
    show: false,
    title: APP_NAME,
    backgroundColor: "#090B10",
    titleBarStyle: "hiddenInset",
    trafficLightPosition: { x: 16, y: 16 },
    ...(appIcon ? { icon: appIcon } : {}),
    webPreferences: {
      preload: join(__dirname, "../preload/index.js"),
      sandbox: false,
      contextIsolation: true,
      nodeIntegration: false,
      webSecurity: false,
      webviewTag: true,
      backgroundThrottling: true,
      spellcheck: false,
    },
  });

  mainWindow.on("ready-to-show", () => {
    mainWindow.show();
  });

  bindFullscreenEvents(mainWindow);

  mainWindow.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url);
    return { action: "deny" };
  });

  mainWindow.webContents.session.setPermissionRequestHandler((_webContents, permission, callback, details) => {
    if (permission === "media" && details.mediaTypes?.includes("audio")) {
      callback(true);
      return;
    }
    callback(false);
  });

  if (isDev && process.env["ELECTRON_RENDERER_URL"]) {
    mainWindow.loadURL(process.env["ELECTRON_RENDERER_URL"]);
  } else {
    mainWindow.loadFile(join(__dirname, "../renderer/index.html"));
  }
}

app.whenReady().then(() => {
  const appIcon = resolveAppIcon();
  if (process.platform === "darwin" && appIcon) {
    app.dock?.setIcon(appIcon);
  }

  migrateLegacyUserData();
  initializeDatabase();
  registerLocalVideoProtocol();
  registerIpcHandlers();
  createWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});

app.on("will-quit", () => {
  shutdownDatabase();
});
