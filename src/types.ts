export type PreparationArtifact =
  | "brief"
  | "prd"
  | "designSpec"
  | "uiFlow"
  | "developmentPlan"
  | "gapReview";

export type PreparationStatus = "idle" | "running" | "done" | "fallback" | "error";

export type PreparationRequest = {
  idea: string;
  workspacePath: string;
  model: string;
  maxTurns: number;
  artifacts: PreparationArtifact[];
};

export type AgentEvent = {
  level: "info" | "warn" | "error" | "success";
  message: string;
  timestamp: string;
};

export type PreparationResult = {
  ok: boolean;
  status: Exclude<PreparationStatus, "idle" | "running">;
  markdown: string;
  events: AgentEvent[];
  source: "claude-agent-sdk" | "local-draft";
  error?: string;
};

export type SystemSnapshot = {
  projectRoot: string;
  files: string[];
};

export type SaveMarkdownRequest = {
  defaultName: string;
  markdown: string;
};
