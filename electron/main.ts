import { app, BrowserWindow, ipcMain, safeStorage } from "electron";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";

const __dirname = dirname(fileURLToPath(import.meta.url));

const DEV_SERVER_URL = process.env.MYAGENT_DESKTOP_DEV_SERVER;

interface AppSettings {
  baseUrl: string;
  apiKey: string;
  model: string;
}

const DEFAULT_SETTINGS: AppSettings = { baseUrl: "", apiKey: "", model: "" };

function settingsFilePath(): string {
  const dir = app.getPath("userData");
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
  return join(dir, "settings.json");
}

function readSettings(): AppSettings {
  const file = settingsFilePath();
  if (!existsSync(file)) return DEFAULT_SETTINGS;
  try {
    const raw = readFileSync(file);
    const encrypted = safeStorage.isEncryptionAvailable();
    const json = encrypted
      ? safeStorage.decryptString(raw)
      : raw.toString("utf-8");
    return { ...DEFAULT_SETTINGS, ...JSON.parse(json) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function writeSettings(settings: AppSettings): void {
  const file = settingsFilePath();
  const json = JSON.stringify(settings);
  const buffer = safeStorage.isEncryptionAvailable()
    ? safeStorage.encryptString(json)
    : Buffer.from(json, "utf-8");
  writeFileSync(file, buffer);
}

ipcMain.handle("app:settings:get", () => readSettings());
ipcMain.handle("app:settings:save", (_event, settings: AppSettings) => {
  writeSettings(settings);
  return true;
});
ipcMain.handle("app:version", () => app.getVersion());

function createWindow(): void {
  const win = new BrowserWindow({
    width: 1180,
    height: 780,
    minWidth: 720,
    minHeight: 480,
    webPreferences: {
      preload: join(__dirname, "electron-preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  if (DEV_SERVER_URL) {
    win.loadURL(DEV_SERVER_URL);
  } else {
    win.loadFile(join(__dirname, "index.html"));
  }
}

app.whenReady().then(() => {
  createWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
