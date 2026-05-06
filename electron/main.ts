import { app, BrowserWindow, dialog, ipcMain, shell } from "electron";
import { is } from "@electron-toolkit/utils";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  getProjectRoot,
  getSystemSnapshot,
  runPreparation
} from "./services/agentOrchestrator";
import type { PreparationRequest } from "./types";
import { writeFile } from "node:fs/promises";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

let mainWindow: BrowserWindow | null = null;

function createWindow(): void {
  mainWindow = new BrowserWindow({
    width: 1360,
    height: 860,
    minWidth: 1040,
    minHeight: 720,
    title: "VibePrep Agent",
    show: false,
    backgroundColor: "#f6f7f8",
    titleBarStyle: "hiddenInset",
    webPreferences: {
      preload: path.join(__dirname, "../preload/preload.mjs"),
      sandbox: false,
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  mainWindow.once("ready-to-show", () => {
    mainWindow?.show();
  });

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    void shell.openExternal(url);
    return { action: "deny" };
  });

  if (is.dev && process.env.ELECTRON_RENDERER_URL) {
    void mainWindow.loadURL(process.env.ELECTRON_RENDERER_URL);
  } else {
    void mainWindow.loadFile(path.join(__dirname, "../renderer/index.html"));
  }
}

app.whenReady().then(() => {
  ipcMain.handle("system:getSnapshot", async () => getSystemSnapshot());

  ipcMain.handle("dialog:selectWorkspace", async () => {
    const options: Electron.OpenDialogOptions = {
      title: "选择工作区",
      defaultPath: getProjectRoot(),
      properties: ["openDirectory", "createDirectory"]
    };

    const result = mainWindow
      ? await dialog.showOpenDialog(mainWindow, options)
      : await dialog.showOpenDialog(options);

    if (result.canceled || !result.filePaths[0]) {
      return null;
    }

    return result.filePaths[0];
  });

  ipcMain.handle("agent:prepare", async (event, request: PreparationRequest) => {
    return runPreparation(request, (agentEvent) => {
      event.sender.send("agent:event", agentEvent);
    });
  });

  ipcMain.handle(
    "file:saveMarkdown",
    async (_event, payload: { defaultName: string; markdown: string }) => {
      if (!payload.markdown.trim()) {
        return { ok: false, error: "没有可保存的内容" };
      }

      const options: Electron.SaveDialogOptions = {
        title: "保存准备包",
        defaultPath: path.join(getProjectRoot(), payload.defaultName),
        filters: [{ name: "Markdown", extensions: ["md"] }]
      };

      const result = mainWindow
        ? await dialog.showSaveDialog(mainWindow, options)
        : await dialog.showSaveDialog(options);

      if (result.canceled || !result.filePath) {
        return { ok: false };
      }

      try {
        await writeFile(result.filePath, payload.markdown, "utf8");
        return { ok: true, path: result.filePath };
      } catch (error) {
        return {
          ok: false,
          error: error instanceof Error ? error.message : "保存失败"
        };
      }
    }
  );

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
