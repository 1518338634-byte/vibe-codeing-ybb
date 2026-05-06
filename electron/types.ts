export type PreparationArtifact =
  | "brief"
  | "prd"
  | "designSpec"
  | "uiFlow"
  | "developmentPlan"
  | "gapReview";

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
  status: "done" | "fallback" | "error";
  markdown: string;
  events: AgentEvent[];
  source: "claude-agent-sdk" | "local-draft";
  error?: string;
};

export type SystemSnapshot = {
  projectRoot: string;
  files: string[];
};
