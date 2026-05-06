import type {
  AgentEvent,
  PreparationRequest,
  PreparationResult,
  SaveMarkdownRequest,
  SystemSnapshot
} from "./types";

function createEvent(level: AgentEvent["level"], message: string): AgentEvent {
  return {
    level,
    message,
    timestamp: new Date().toISOString()
  };
}

function buildDraft(request: PreparationRequest): string {
  return `# VibePrep Agent 浏览器预览草稿

## 已确定

### 产品想法

${request.idea}

### 工作区

${request.workspacePath || "浏览器预览模式"}

### 生成产物

${request.artifacts.map((artifact) => `- ${artifact}`).join("\n")}

## 产品简报

VibePrep Agent 是一款用于 Vibe Coding 前期准备的桌面端 AI Agent。它把配置文件、技能文件和规则文件编排成产品经理工作系统，帮助用户在编码前补齐 PRD、设计规范、页面流程、开发计划和遗漏检查。

## PRD 草稿

| 模块 | 功能 | 优先级 | 验收标准 |
| --- | --- | --- | --- |
| 输入 | 产品想法输入 | P0 | 用户能输入并提交产品想法 |
| 编排 | Agent 准备流程 | P0 | 能按产品经理工作系统生成准备包 |
| 输出 | Markdown 预览 | P0 | 生成内容可阅读 |
| 保存 | 保存准备包 | P0 | Electron 模式下可保存本地文件 |

## 设计规范草稿

- 使用三栏工作台布局。
- 左侧展示流程和产物选择。
- 中间展示产品想法和 Markdown 结果。
- 右侧展示工作区、模型、准备度和保存操作。

## 页面流程草稿

1. 打开应用。
2. 输入产品想法。
3. 选择输出产物。
4. 生成准备包。
5. 查看结果。
6. 保存 Markdown。

## 风险与遗漏

- 当前是浏览器预览模式，不能调用 Electron 文件保存能力。
- 真实 Claude Agent SDK 调用需要在 Electron 主进程中运行。

## 下一步

在可打开桌面窗口的环境中运行 Electron，或继续用浏览器预览检查界面。`;
}

export function installDevFallbackApi(): void {
  if (window.vibeprep) {
    return;
  }

  let eventCallback: ((event: AgentEvent) => void) | null = null;

  window.vibeprep = {
    async prepare(request: PreparationRequest): Promise<PreparationResult> {
      const events = [
        createEvent("info", "浏览器预览模式已启动"),
        createEvent("warn", "当前未连接 Electron 主进程，返回本地预览草稿"),
        createEvent("success", "预览草稿已生成")
      ];

      for (const event of events) {
        eventCallback?.(event);
      }

      return {
        ok: true,
        status: "fallback",
        markdown: buildDraft(request),
        events,
        source: "local-draft",
        error: "浏览器预览模式未连接 Claude Agent SDK"
      };
    },
    async selectWorkspace(): Promise<string | null> {
      return "浏览器预览模式";
    },
    async saveMarkdown(_request: SaveMarkdownRequest): Promise<{ ok: boolean; error?: string }> {
      return {
        ok: false,
        error: "浏览器预览模式不能直接保存文件"
      };
    },
    async getSystemSnapshot(): Promise<SystemSnapshot> {
      return {
        projectRoot: "浏览器预览模式",
        files: []
      };
    },
    onAgentEvent(callback: (event: AgentEvent) => void) {
      eventCallback = callback;
      return () => {
        eventCallback = null;
      };
    }
  };
}

