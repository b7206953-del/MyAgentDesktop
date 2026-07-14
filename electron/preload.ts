import { contextBridge, ipcRenderer } from "electron";

interface AppSettings {
  baseUrl: string;
  apiKey: string;
  model: string;
}

contextBridge.exposeInMainWorld("myAgentDesktop", {
  getSettings: (): Promise<AppSettings> => ipcRenderer.invoke("app:settings:get"),
  saveSettings: (settings: AppSettings): Promise<boolean> =>
    ipcRenderer.invoke("app:settings:save", settings),
  getVersion: (): Promise<string> => ipcRenderer.invoke("app:version"),
});
