import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Circle,
  ClipboardCheck,
  Eye,
  FileDown,
  FolderOpen,
  Loader2,
  Play,
  RefreshCw,
  Save,
  Settings2,
  Sparkles,
  TriangleAlert
} from "lucide-react";
import { designScenarios, type DesignScenario } from "./designStates";
import type {
  AgentEvent,
  PreparationArtifact,
  PreparationRequest,
  PreparationResult,
  PreparationStatus
} from "./types";

type ArtifactOption = {
  value: PreparationArtifact;
  label: string;
};

const artifactOptions: ArtifactOption[] = [
  { value: "brief", label: "产品简报" },
  { value: "prd", label: "PRD" },
  { value: "designSpec", label: "设计规范" },
  { value: "uiFlow", label: "页面流程" },
  { value: "developmentPlan", label: "开发计划" },
  { value: "gapReview", label: "遗漏检查" }
];

const workflowSteps = [
  "需求理解",
  "需求文档",
  "设计规范",
  "页面流程",
  "开发计划",
  "遗漏检查"
];

const starterIdea =
  "我想开发一个帮我做 Vibe Coding 前期准备的 AI Agent 桌面端。它使用 Electron，调用 Claude Agent SDK，基于配置文件、技能文件、规则文件生成产品简报、PRD、设计规范、页面流程、开发计划和遗漏检查。";

function statusLabel(status: PreparationStatus): string {
  switch (status) {
    case "running":
      return "运行中";
    case "done":
      return "已完成";
    case "fallback":
      return "本地草稿";
    case "error":
      return "失败";
    case "idle":
    default:
      return "就绪";
  }
}

function statusIcon(status: PreparationStatus) {
  if (status === "running") {
    return <Loader2 className="spin" size={16} />;
  }

  if (status === "done") {
    return <CheckCircle2 size={16} />;
  }

  if (status === "fallback") {
    return <TriangleAlert size={16} />;
  }

  if (status === "error") {
    return <TriangleAlert size={16} />;
  }

  return <Circle size={16} />;
}

function formatTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return date.toLocaleTimeString("zh-CN", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit"
  });
}

export default function App() {
  const [viewMode, setViewMode] = useState<"workbench" | "design">("workbench");
  const [selectedScenarioId, setSelectedScenarioId] = useState(designScenarios[0].id);
  const [idea, setIdea] = useState(starterIdea);
  const [workspacePath, setWorkspacePath] = useState("");
  const [model, setModel] = useState("");
  const [maxTurns, setMaxTurns] = useState(8);
  const [artifacts, setArtifacts] = useState<PreparationArtifact[]>(
    artifactOptions.map((option) => option.value)
  );
  const [status, setStatus] = useState<PreparationStatus>("idle");
  const [result, setResult] = useState<PreparationResult | null>(null);
  const [logs, setLogs] = useState<AgentEvent[]>([]);
  const [activeTab, setActiveTab] = useState<"result" | "logs">("result");
  const [saveState, setSaveState] = useState("");

  useEffect(() => {
    window.vibeprep.getSystemSnapshot().then((snapshot) => {
      setWorkspacePath(snapshot.projectRoot);
    });

    return window.vibeprep.onAgentEvent((event) => {
      setLogs((current) => [...current, event]);
    });
  }, []);

  const readiness = useMemo(() => {
    const items = [
      { label: "产品想法", done: idea.trim().length > 20 },
      { label: "工作区", done: Boolean(workspacePath.trim()) },
      { label: "产物选择", done: artifacts.length > 0 },
      { label: "SDK 兜底", done: true }
    ];

    const doneCount = items.filter((item) => item.done).length;
    return { items, doneCount };
  }, [idea, workspacePath, artifacts]);

  const canRun = status !== "running" && idea.trim().length > 0 && artifacts.length > 0;
  const selectedScenario =
    designScenarios.find((scenario) => scenario.id === selectedScenarioId) ?? designScenarios[0];

  function toggleArtifact(value: PreparationArtifact) {
    setArtifacts((current) => {
      if (current.includes(value)) {
        return current.filter((item) => item !== value);
      }

      return [...current, value];
    });
  }

  async function selectWorkspace() {
    const selected = await window.vibeprep.selectWorkspace();
    if (selected) {
      setWorkspacePath(selected);
    }
  }

  async function runPreparation() {
    if (!canRun) {
      return;
    }

    const request: PreparationRequest = {
      idea,
      workspacePath,
      model,
      maxTurns,
      artifacts
    };

    setStatus("running");
    setResult(null);
    setLogs([]);
    setSaveState("");
    setActiveTab("result");

    const response = await window.vibeprep.prepare(request);
    setResult(response);
    setLogs(response.events);
    setStatus(response.status);
  }

  async function saveMarkdown() {
    if (!result?.markdown.trim()) {
      setSaveState("没有可保存的内容");
      return;
    }

    const date = new Date().toISOString().slice(0, 10);
    const response = await window.vibeprep.saveMarkdown({
      defaultName: `vibeprep-preparation-${date}.md`,
      markdown: result.markdown
    });

    if (response.ok && response.path) {
      setSaveState(`已保存：${response.path}`);
    } else if (response.error) {
      setSaveState(response.error);
    }
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <div className="brand">
          <div className="brand-mark">
            <Sparkles size={18} />
          </div>
          <div>
            <h1>VibePrep Agent</h1>
            <span>产品经理前期准备</span>
          </div>
        </div>

        <div className={`status-pill status-${status}`}>
          {statusIcon(status)}
          <span>{statusLabel(status)}</span>
        </div>

        <div className="view-switcher" aria-label="视图切换">
          <button
            type="button"
            className={viewMode === "workbench" ? "active" : ""}
            onClick={() => setViewMode("workbench")}
          >
            工作台
          </button>
          <button
            type="button"
            className={viewMode === "design" ? "active" : ""}
            onClick={() => setViewMode("design")}
          >
            设计预览
          </button>
        </div>

        <button
          className="primary-button"
          type="button"
          title="生成准备包"
          disabled={!canRun || viewMode === "design"}
          onClick={runPreparation}
        >
          {status === "running" ? <Loader2 className="spin" size={17} /> : <Play size={17} />}
          <span>生成准备包</span>
        </button>
      </header>

      {viewMode === "workbench" ? (
        <Workbench
          idea={idea}
          setIdea={setIdea}
          workspacePath={workspacePath}
          model={model}
          setModel={setModel}
          maxTurns={maxTurns}
          setMaxTurns={setMaxTurns}
          artifacts={artifacts}
          toggleArtifact={toggleArtifact}
          status={status}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          markdown={result?.markdown || ""}
          logs={logs}
          readiness={readiness}
          selectWorkspace={selectWorkspace}
          saveMarkdown={saveMarkdown}
          saveState={saveState}
          saveTone="neutral"
          notice={result?.error || ""}
          validationMessage={
            !idea.trim()
              ? "请输入产品想法后再生成准备包。"
              : artifacts.length === 0
                ? "至少选择一个产物。"
                : ""
          }
          canSave={Boolean(result?.markdown) && status !== "running"}
          editable
        />
      ) : (
        <DesignPreview
          selectedScenario={selectedScenario}
          onSelectScenario={setSelectedScenarioId}
        />
      )}
    </main>
  );
}

type WorkbenchProps = {
  idea: string;
  setIdea?: (value: string) => void;
  workspacePath: string;
  model: string;
  setModel?: (value: string) => void;
  maxTurns: number;
  setMaxTurns?: (value: number) => void;
  artifacts: PreparationArtifact[];
  toggleArtifact?: (value: PreparationArtifact) => void;
  status: PreparationStatus;
  activeTab: "result" | "logs";
  setActiveTab?: (value: "result" | "logs") => void;
  markdown: string;
  logs: AgentEvent[];
  readiness: { items: { label: string; done: boolean }[]; doneCount: number };
  selectWorkspace?: () => void;
  saveMarkdown?: () => void;
  saveState: string;
  saveTone: "success" | "error" | "neutral";
  notice: string;
  validationMessage: string;
  canSave: boolean;
  editable?: boolean;
  compact?: boolean;
};

function Workbench({
  idea,
  setIdea,
  workspacePath,
  model,
  setModel,
  maxTurns,
  setMaxTurns,
  artifacts,
  toggleArtifact,
  status,
  activeTab,
  setActiveTab,
  markdown,
  logs,
  readiness,
  selectWorkspace,
  saveMarkdown,
  saveState,
  saveTone,
  notice,
  validationMessage,
  canSave,
  editable = false,
  compact = false
}: WorkbenchProps) {
  return (
    <section className={`workspace ${compact ? "workspace-compact-preview" : ""}`}>
      <aside className="left-panel">
        <div className="panel-title">
          <ClipboardCheck size={16} />
          <span>流程</span>
        </div>

        <ol className={`step-list ${status === "running" ? "step-list-running" : ""}`}>
          {workflowSteps.map((step, index) => (
            <li key={step} className={status === "running" && index <= 2 ? "current" : ""}>
              <span>{index + 1}</span>
              <p>{step}</p>
            </li>
          ))}
        </ol>

        <div className="panel-title panel-title-spaced">
          <FileDown size={16} />
          <span>产物</span>
        </div>

        <div className="artifact-list">
          {artifactOptions.map((option) => (
            <label key={option.value} className="artifact-row">
              <input
                type="checkbox"
                checked={artifacts.includes(option.value)}
                onChange={() => toggleArtifact?.(option.value)}
                disabled={!editable}
              />
              <span>{option.label}</span>
            </label>
          ))}
        </div>

        {artifacts.length === 0 ? (
          <p className="inline-warning">至少选择一个产物</p>
        ) : null}
      </aside>

      <section className="main-panel">
        <label className="field-label" htmlFor={editable ? "idea" : undefined}>
          产品想法
        </label>
        <textarea
          id={editable ? "idea" : undefined}
          className={`idea-input ${validationMessage ? "field-invalid" : ""}`}
          value={idea}
          onChange={(event) => setIdea?.(event.target.value)}
          spellCheck={false}
          readOnly={!editable}
          placeholder="描述你要开发的产品、目标用户、核心场景和期望输出。"
        />

        {validationMessage ? (
          <div className="validation-row">
            <AlertCircle size={15} />
            <span>{validationMessage}</span>
          </div>
        ) : null}

        <div className="tabs">
          <button
            type="button"
            className={activeTab === "result" ? "active" : ""}
            onClick={() => setActiveTab?.("result")}
          >
            结果
          </button>
          <button
            type="button"
            className={activeTab === "logs" ? "active" : ""}
            onClick={() => setActiveTab?.("logs")}
          >
            日志
          </button>
        </div>

        {activeTab === "result" ? (
          markdown ? (
            <pre className="result-view">{markdown}</pre>
          ) : (
            <div className={`result-empty ${status === "running" ? "result-loading" : ""}`}>
              {status === "running" ? <Loader2 className="spin" size={20} /> : <Eye size={20} />}
              <strong>{status === "running" ? "正在生成准备包" : "等待生成结果"}</strong>
              <span>
                {status === "running"
                  ? "Agent 会按产品简报、PRD、设计规范、页面流程、开发计划和遗漏检查依次输出。"
                  : "生成完成后，这里会展示可保存的 Markdown 准备包。"}
              </span>
            </div>
          )
        ) : (
          <div className="log-view">
            {logs.length ? (
              logs.map((log, index) => (
                <div className={`log-row log-${log.level}`} key={`${log.timestamp}-${index}`}>
                  <span>{formatTime(log.timestamp)}</span>
                  <p>{log.message}</p>
                </div>
              ))
            ) : (
              <div className="result-empty">
                <Eye size={20} />
                <strong>暂无日志</strong>
                <span>运行准备流程后，这里会显示 Agent 的阶段进度。</span>
              </div>
            )}
          </div>
        )}
      </section>

      <aside className="right-panel">
        <div className="panel-title">
          <Settings2 size={16} />
          <span>配置</span>
        </div>

        <div className="settings-stack">
          <label className="field-label" htmlFor={editable ? "workspace" : undefined}>
            工作区
          </label>
          <div className="path-row">
            <input id={editable ? "workspace" : undefined} value={workspacePath} readOnly />
            <button type="button" title="选择工作区" onClick={selectWorkspace} disabled={!editable}>
              <FolderOpen size={16} />
            </button>
          </div>

          <label className="field-label" htmlFor={editable ? "model" : undefined}>
            模型
          </label>
          <input
            id={editable ? "model" : undefined}
            value={model}
            onChange={(event) => setModel?.(event.target.value)}
            placeholder="环境默认"
            readOnly={!editable}
          />

          <label className="field-label" htmlFor={editable ? "turns" : undefined}>
            最大轮次
          </label>
          <input
            id={editable ? "turns" : undefined}
            type="number"
            min={1}
            max={20}
            value={maxTurns}
            onChange={(event) => setMaxTurns?.(Number(event.target.value))}
            readOnly={!editable}
          />
        </div>

        <div className="panel-title panel-title-spaced">
          <RefreshCw size={16} />
          <span>准备度</span>
        </div>

        <div className="readiness-meter" aria-label="准备度">
          <div style={{ width: `${(readiness.doneCount / readiness.items.length) * 100}%` }} />
        </div>

        <div className="readiness-list">
          {readiness.items.map((item) => (
            <div key={item.label} className={item.done ? "ready" : ""}>
              {item.done ? <CheckCircle2 size={15} /> : <Circle size={15} />}
              <span>{item.label}</span>
            </div>
          ))}
        </div>

        <button
          className="save-button"
          type="button"
          title="保存 Markdown"
          disabled={!canSave}
          onClick={saveMarkdown}
        >
          <Save size={17} />
          <span>保存 Markdown</span>
        </button>

        {saveState ? <p className={`save-state save-${saveTone}`}>{saveState}</p> : null}

        {notice ? (
          <div className={`notice notice-${status}`}>
            <TriangleAlert size={16} />
            <span>{notice}</span>
          </div>
        ) : null}
      </aside>
    </section>
  );
}

function DesignPreview({
  selectedScenario,
  onSelectScenario
}: {
  selectedScenario: DesignScenario;
  onSelectScenario: (id: string) => void;
}) {
  const readiness = useMemo(() => {
    const items = [
      { label: "产品想法", done: selectedScenario.idea.trim().length > 20 },
      { label: "工作区", done: Boolean(selectedScenario.workspacePath.trim()) },
      { label: "产物选择", done: selectedScenario.artifacts.length > 0 },
      { label: "SDK 兜底", done: true }
    ];

    return {
      items,
      doneCount: items.filter((item) => item.done).length
    };
  }, [selectedScenario]);

  return (
    <section className="design-preview">
      <aside className="design-nav">
        <div className="panel-title">
          <Eye size={16} />
          <span>设计状态</span>
        </div>
        <div className="scenario-list">
          {designScenarios.map((scenario) => (
            <button
              key={scenario.id}
              type="button"
              className={selectedScenario.id === scenario.id ? "active" : ""}
              onClick={() => onSelectScenario(scenario.id)}
            >
              <span>{scenario.id}</span>
              <p>{scenario.title}</p>
            </button>
          ))}
        </div>
      </aside>

      <section className="design-stage">
        <div className="design-brief">
          <div>
            <strong>{selectedScenario.title}</strong>
            <p>{selectedScenario.description}</p>
          </div>
          <div className={`status-pill status-${selectedScenario.status}`}>
            {statusIcon(selectedScenario.status)}
            <span>{statusLabel(selectedScenario.status)}</span>
          </div>
        </div>

        <div className="design-frame">
          <Workbench
            idea={selectedScenario.idea}
            workspacePath={selectedScenario.workspacePath}
            model={selectedScenario.model}
            maxTurns={selectedScenario.maxTurns}
            artifacts={selectedScenario.artifacts}
            status={selectedScenario.status}
            activeTab={selectedScenario.activeTab}
            markdown={selectedScenario.markdown}
            logs={selectedScenario.logs}
            readiness={readiness}
            saveState={selectedScenario.saveState}
            saveTone={selectedScenario.saveTone}
            notice={selectedScenario.notice}
            validationMessage={selectedScenario.validationMessage}
            canSave={Boolean(selectedScenario.markdown) && selectedScenario.status !== "running"}
            compact={selectedScenario.compact}
          />
        </div>
      </section>
    </section>
  );
}
