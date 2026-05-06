import type { AgentEvent, PreparationArtifact, PreparationStatus } from "./types";

export type DesignSurface = "workbench" | "components" | "responsive";

export type SaveTone = "success" | "error" | "neutral";

export type DesignScenario = {
  id: string;
  title: string;
  surface: DesignSurface;
  description: string;
  status: PreparationStatus;
  idea: string;
  workspacePath: string;
  model: string;
  maxTurns: number;
  artifacts: PreparationArtifact[];
  activeTab: "result" | "logs";
  markdown: string;
  logs: AgentEvent[];
  saveState: string;
  saveTone: SaveTone;
  notice: string;
  validationMessage: string;
  compact?: boolean;
};

const allArtifacts: PreparationArtifact[] = [
  "brief",
  "prd",
  "designSpec",
  "uiFlow",
  "developmentPlan",
  "gapReview"
];

function event(level: AgentEvent["level"], message: string, offset = 0): AgentEvent {
  return {
    level,
    message,
    timestamp: new Date(Date.UTC(2026, 4, 6, 5, 30, offset)).toISOString()
  };
}

const successMarkdown = `# VibePrep Agent 开发前准备包

## 产品简报

VibePrep Agent 是一款用于 Vibe Coding 前期准备的桌面端 AI Agent，帮助用户在编码前生成 PRD、设计规范、页面流程、开发计划和遗漏检查。

## PRD 摘要

| 模块 | 功能 | 优先级 | 验收标准 |
| --- | --- | --- | --- |
| 输入 | 产品想法输入 | P0 | 支持长文本、空状态和校验 |
| 编排 | Claude Agent SDK | P0 | 按产品经理角色生成准备包 |
| 输出 | Markdown 预览 | P0 | 结果可阅读、可保存 |

## 页面状态

- 默认态
- 生成中
- 成功态
- SDK 失败兜底态
- 保存反馈态

## 是否允许进入开发

允许进入 MVP 开发。`;

const fallbackMarkdown = `# VibePrep Agent 本地草稿

> Claude Agent SDK 当前不可用，已切换到本地草稿模式。

## 已确定

- 产品方向：Vibe Coding 前期准备 AI Agent
- 输出：产品简报、PRD、设计规范、页面流程、开发计划、遗漏检查

## 风险与遗漏

- 需要配置 Claude 认证后才能生成正式准备包。
- 当前草稿只能作为结构参考。

## 下一步

完成 SDK 认证后重新生成。`;

export const designScenarios: DesignScenario[] = [
  {
    id: "D-01",
    title: "主工作台默认态",
    surface: "workbench",
    description: "打开应用后的主界面，展示示例产品想法、默认产物和空结果区。",
    status: "idle",
    idea:
      "我想开发一个帮我做 Vibe Coding 前期准备的 AI Agent 桌面端。它使用 Electron，调用 Claude Agent SDK，基于配置文件、技能文件、规则文件生成产品简报、PRD、设计规范、页面流程、开发计划和遗漏检查。",
    workspacePath: "/Users/yyt/Documents/New project 3",
    model: "",
    maxTurns: 8,
    artifacts: allArtifacts,
    activeTab: "result",
    markdown: "",
    logs: [],
    saveState: "",
    saveTone: "neutral",
    notice: "",
    validationMessage: ""
  },
  {
    id: "D-02",
    title: "首次启动空状态",
    surface: "workbench",
    description: "无产品想法时，结果区给出行动提示，生成按钮禁用。",
    status: "idle",
    idea: "",
    workspacePath: "未选择工作区",
    model: "",
    maxTurns: 8,
    artifacts: allArtifacts,
    activeTab: "result",
    markdown: "",
    logs: [],
    saveState: "",
    saveTone: "neutral",
    notice: "先写下产品想法，Agent 会按产品经理工作系统补齐开发前文档。",
    validationMessage: "请输入产品想法后再生成准备包。"
  },
  {
    id: "D-03",
    title: "输入校验异常态",
    surface: "workbench",
    description: "产品想法过短且产物全部取消时，主按钮禁用并展示具体原因。",
    status: "idle",
    idea: "做一个工具",
    workspacePath: "/Users/yyt/Documents/New project 3",
    model: "",
    maxTurns: 8,
    artifacts: [],
    activeTab: "result",
    markdown: "",
    logs: [],
    saveState: "",
    saveTone: "neutral",
    notice: "",
    validationMessage: "至少选择一个产物，并补充更具体的产品想法。"
  },
  {
    id: "D-04",
    title: "生成中状态",
    surface: "workbench",
    description: "点击生成后展示 loading、阶段日志和结果占位，避免用户以为卡住。",
    status: "running",
    idea:
      "我想开发一个帮我做 Vibe Coding 前期准备的 AI Agent 桌面端，自动生成 PRD、设计规范和开发计划。",
    workspacePath: "/Users/yyt/Documents/New project 3",
    model: "claude-sonnet-4-5",
    maxTurns: 8,
    artifacts: allArtifacts,
    activeTab: "logs",
    markdown: "",
    logs: [
      event("info", "正在读取内置产品经理工作系统", 1),
      event("info", "正在编排产品经理 Agent 队伍", 2),
      event("info", "Claude Agent SDK 已启动", 3)
    ],
    saveState: "",
    saveTone: "neutral",
    notice: "正在生成准备包，请保持窗口打开。",
    validationMessage: ""
  },
  {
    id: "D-05",
    title: "生成成功结果态",
    surface: "workbench",
    description: "生成完成后展示完整 Markdown，状态为已完成，保存按钮可用。",
    status: "done",
    idea:
      "我想开发一个帮我做 Vibe Coding 前期准备的 AI Agent 桌面端，自动生成 PRD、设计规范和开发计划。",
    workspacePath: "/Users/yyt/Documents/New project 3",
    model: "claude-sonnet-4-5",
    maxTurns: 8,
    artifacts: allArtifacts,
    activeTab: "result",
    markdown: successMarkdown,
    logs: [
      event("info", "正在读取内置产品经理工作系统", 1),
      event("success", "准备包生成完成", 8)
    ],
    saveState: "",
    saveTone: "neutral",
    notice: "",
    validationMessage: ""
  },
  {
    id: "D-06",
    title: "日志详情态",
    surface: "workbench",
    description: "展示 info、success、warn、error 四类日志行，开发时直接复用样式。",
    status: "fallback",
    idea:
      "我想开发一个帮我做 Vibe Coding 前期准备的 AI Agent 桌面端，自动生成 PRD、设计规范和开发计划。",
    workspacePath: "/Users/yyt/Documents/New project 3",
    model: "环境默认",
    maxTurns: 8,
    artifacts: allArtifacts,
    activeTab: "logs",
    markdown: fallbackMarkdown,
    logs: [
      event("info", "正在读取内置产品经理工作系统", 1),
      event("success", "已加载 6 个产品经理技能", 2),
      event("warn", "Claude Agent SDK 不可用，切换到本地草稿", 3),
      event("error", "认证信息缺失，请配置环境变量后重试", 4)
    ],
    saveState: "",
    saveTone: "neutral",
    notice: "日志用于解释 Agent 当前处于哪一步，以及为什么进入兜底状态。",
    validationMessage: ""
  },
  {
    id: "D-07",
    title: "SDK 失败本地草稿态",
    surface: "workbench",
    description: "SDK 失败但返回本地草稿，状态、提示和结果区都要明确标识。",
    status: "fallback",
    idea:
      "我想开发一个帮我做 Vibe Coding 前期准备的 AI Agent 桌面端，自动生成 PRD、设计规范和开发计划。",
    workspacePath: "/Users/yyt/Documents/New project 3",
    model: "",
    maxTurns: 8,
    artifacts: allArtifacts,
    activeTab: "result",
    markdown: fallbackMarkdown,
    logs: [event("warn", "Claude Agent SDK 不可用，切换到本地草稿", 1)],
    saveState: "",
    saveTone: "neutral",
    notice: "Claude Agent SDK 暂不可用，已生成本地结构化草稿。",
    validationMessage: ""
  },
  {
    id: "D-08",
    title: "生成失败可重试态",
    surface: "workbench",
    description: "没有可用结果时展示错误摘要和重试入口，而不是留空白。",
    status: "error",
    idea:
      "我想开发一个帮我做 Vibe Coding 前期准备的 AI Agent 桌面端，自动生成 PRD、设计规范和开发计划。",
    workspacePath: "/Users/yyt/Documents/New project 3",
    model: "claude-sonnet-4-5",
    maxTurns: 8,
    artifacts: allArtifacts,
    activeTab: "logs",
    markdown: "",
    logs: [
      event("info", "正在读取内置产品经理工作系统", 1),
      event("error", "生成失败：Agent 没有返回可用内容", 2)
    ],
    saveState: "",
    saveTone: "neutral",
    notice: "生成失败，请检查认证、网络和模型配置后重试。",
    validationMessage: ""
  },
  {
    id: "D-09",
    title: "保存反馈态",
    surface: "components",
    description: "保存成功、保存失败、取消保存、空内容四类反馈要有明确文案。",
    status: "done",
    idea:
      "我想开发一个帮我做 Vibe Coding 前期准备的 AI Agent 桌面端，自动生成 PRD、设计规范和开发计划。",
    workspacePath: "/Users/yyt/Documents/New project 3",
    model: "",
    maxTurns: 8,
    artifacts: allArtifacts,
    activeTab: "result",
    markdown: successMarkdown,
    logs: [],
    saveState: "已保存：/Users/yyt/Documents/New project 3/vibeprep-preparation-2026-05-06.md",
    saveTone: "success",
    notice: "",
    validationMessage: ""
  },
  {
    id: "D-10",
    title: "工作区选择反馈态",
    surface: "components",
    description: "路径过长、未选择、取消选择、无权限都要在配置区可见。",
    status: "idle",
    idea:
      "我想开发一个帮我做 Vibe Coding 前期准备的 AI Agent 桌面端，自动生成 PRD、设计规范和开发计划。",
    workspacePath:
      "/Users/yyt/Documents/Very Long Project Name/Client Workspace/Product Experiments/VibePrep Agent Desktop App",
    model: "",
    maxTurns: 8,
    artifacts: allArtifacts,
    activeTab: "result",
    markdown: "",
    logs: [],
    saveState: "工作区路径较长，已在输入框中截断显示。",
    saveTone: "neutral",
    notice: "如果目录无权限，选择后会保留当前工作区并展示错误原因。",
    validationMessage: ""
  },
  {
    id: "D-14",
    title: "窄窗口响应式",
    surface: "responsive",
    description: "窄窗口下右侧配置区下移，极窄宽度改为单栏，仍要保持按钮和文案不重叠。",
    status: "done",
    idea: "窄窗口下检查布局是否仍能完成输入、生成、查看和保存。",
    workspacePath: "/Users/yyt/Documents/New project 3",
    model: "",
    maxTurns: 8,
    artifacts: allArtifacts,
    activeTab: "result",
    markdown: successMarkdown,
    logs: [],
    saveState: "",
    saveTone: "neutral",
    notice: "此状态用于开发响应式布局参考。",
    validationMessage: "",
    compact: true
  }
];

