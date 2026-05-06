import { contextBridge, ipcRenderer } from "electron";
import type {
  AgentEvent,
  PreparationRequest,
  PreparationResult,
  SystemSnapshot
} from "./types";

const api = {
  prepare: (request: PreparationRequest): Promise<PreparationResult> =>
    ipcRenderer.invoke("agent:prepare", request),
  selectWorkspace: (): Promise<string | null> => ipcRenderer.invoke("dialog:selectWorkspace"),
  saveMarkdown: (request: { defaultName: string; markdown: string }) =>
    ipcRenderer.invoke("file:saveMarkdown", request),
  getSystemSnapshot: (): Promise<SystemSnapshot> => ipcRenderer.invoke("system:getSnapshot"),
  onAgentEvent: (callback: (event: AgentEvent) => void) => {
    const listener = (_event: Electron.IpcRendererEvent, agentEvent: AgentEvent) => {
      callback(agentEvent);
    };

    ipcRenderer.on("agent:event", listener);

    return () => {
      ipcRenderer.removeListener("agent:event", listener);
    };
  }
};

contextBridge.exposeInMainWorld("vibeprep", api);

