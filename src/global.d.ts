import type {
  AgentEvent,
  PreparationRequest,
  PreparationResult,
  SaveMarkdownRequest,
  SystemSnapshot
} from "./types";

declare global {
  interface Window {
    vibeprep: {
      prepare: (request: PreparationRequest) => Promise<PreparationResult>;
      selectWorkspace: () => Promise<string | null>;
      saveMarkdown: (request: SaveMarkdownRequest) => Promise<{ ok: boolean; path?: string; error?: string }>;
      getSystemSnapshot: () => Promise<SystemSnapshot>;
      onAgentEvent: (callback: (event: AgentEvent) => void) => () => void;
    };
  }
}

