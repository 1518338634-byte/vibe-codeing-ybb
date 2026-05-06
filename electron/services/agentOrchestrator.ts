import path from "node:path";
import { readFile, readdir } from "node:fs/promises";
import type {
  AgentEvent,
  PreparationArtifact,
  PreparationRequest,
  PreparationResult,
  SystemSnapshot
} from "../types";

type Emit = (event: AgentEvent) => void;

type ClaudeAgentSdk = {
  query: (input: {
    prompt: string;
    options?: Record<string, unknown>;
  }) => AsyncIterable<unknown>;
};

const artifactLabels: Record<PreparationArtifact, string> = {
  brief: "产品简报",
  prd: "PRD",
  designSpec: "设计规范",
  uiFlow: "页面与流程清单",
  developmentPlan: "开发计划",
  gapReview: "遗漏检查报告"
};

const systemFilePaths = [
  "CLAUDE.md",
  "pm-system/config/product-manager-system.yaml",
  "pm-system/rules/00-operating-rules.md",
  "pm-system/rules/01-requirements-rules.md",
  "pm-system/rules/02-design-rules.md",
  "pm-system/rules/03-development-plan-rules.md",
  "pm-system/skills/00-skill-index.md",
  "pm-system/skills/01-product-discovery.md",
  "pm-system/skills/02-prd-generator.md",
  "pm-system/skills/03-design-spec-generator.md",
  "pm-system/skills/04-ui-flow-generator.md",
  "pm-system/skills/05-development-plan-generator.md",
  "pm-system/skills/06-gap-reviewer.md",
  "pm-system/checklists/pre-dev-readiness-checklist.md"
];

function now(): string {
  return new Date().toISOString();
}

function createEvent(level: AgentEvent["level"], message: string): AgentEvent {
  return { level, message, timestamp: now() };
}

function pushEvent(events: AgentEvent[], emit: Emit, level: AgentEvent["level"], message: string): void {
  const event = createEvent(level, message);
  events.push(event);
  emit(event);
}

export function getProjectRoot(): string {
  return path.resolve(process.cwd());
}

async function readIfExists(filePath: string): Promise<string> {
  try {
    return await readFile(filePath, "utf8");
  } catch {
    return "";
  }
}

async function readSystemFiles(projectRoot: string): Promise<string> {
  const chunks = await Promise.all(
    systemFilePaths.map(async (relativePath) => {
      const content = await readIfExists(path.join(projectRoot, relativePath));
      if (!content.trim()) {
        return "";
      }

      return `\n\n--- ${relativePath} ---\n${content}`;
    })
  );

  return chunks.filter(Boolean).join("\n");
}

export async function getSystemSnapshot(): Promise<SystemSnapshot> {
  const projectRoot = getProjectRoot();
  const files = await collectFiles(projectRoot, 3);
  return { projectRoot, files };
}

async function collectFiles(root: string, maxDepth: number): Promise<string[]> {
  const output: string[] = [];

  async function walk(dir: string, depth: number): Promise<void> {
    if (depth > maxDepth) {
      return;
    }

    const entries = await readdir(dir, { withFileTypes: true });
    for (const entry of entries) {
      if (entry.name === "node_modules" || entry.name === ".git" || entry.name === "out") {
        continue;
      }

      const fullPath = path.join(dir, entry.name);
      const relativePath = path.relative(root, fullPath);

      if (entry.isDirectory()) {
        await walk(fullPath, depth + 1);
      } else {
        output.push(relativePath);
      }
    }
  }

  await walk(root, 0);
  return output.sort();
}

function buildPrompt(request: PreparationRequest, systemText: string): string {
  const artifacts = request.artifacts.map((artifact) => artifactLabels[artifact]).join("、");

  return `你是 VibePrep Agent 的产品经理前期准备编排器。请基于内置产品经理工作系统，为用户生成 Vibe Coding 开发前准备包。

用户产品想法：
${request.idea}

目标工作区：
${request.workspacePath || getProjectRoot()}

需要生成的产物：
${artifacts}

请遵循以下要求：
1. 先不要写代码。
2. 按产品经理工作系统的顺序生成文档。
3. 每个阶段都包含“已确定、待确认、风险与遗漏、下一步”。
4. 输出必须是一个完整 Markdown 文档。
5. 最后给出是否允许进入开发的判断。
6. 如果信息不足，请先列出合理假设，并标明必须确认的问题。

内置产品经理工作系统如下：
${systemText}
`;
}

function buildSystemAppend(systemText: string): string {
  return `你正在桌面端 VibePrep Agent 中运行。你的任务是生成开发前准备包，不是编写代码。

必须遵守：
- 不创建、修改或删除用户项目文件。
- 只读取上下文并生成 Markdown 结果。
- 使用产品经理工作系统中的角色、规则和技能。
- 输出要具体、可验证、可交给后续 AI 编码工具使用。

产品经理工作系统摘要：
${systemText.slice(0, 12000)}
`;
}

function buildAgents() {
  return {
    product_lead: {
      description: "明确产品目标、用户、场景、范围、非目标和成功标准。",
      prompt: "你是产品负责人。把模糊产品想法转化成清晰产品定义，优先发现缺口和假设。"
    },
    prd_writer: {
      description: "生成结构化 PRD，补齐功能、流程、数据、权限、边界和验收标准。",
      prompt: "你是 PRD 写作者。每个核心功能都必须有触发条件、输入、输出、异常和验收标准。"
    },
    design_lead: {
      description: "生成设计规范、页面结构、组件和交互状态。",
      prompt: "你是设计负责人。关注信息架构、页面状态、组件、文案、响应式和可访问性。"
    },
    tech_planner: {
      description: "生成开发计划、任务拆解、依赖、测试和风险。",
      prompt: "你是技术计划负责人。把需求和设计拆成可执行开发任务，并标明依赖和验收方式。"
    },
    gap_reviewer: {
      description: "检查遗漏、冲突、边界和返工风险。",
      prompt: "你是开发前审查员。找出会导致返工的遗漏，并判断是否允许进入开发。"
    }
  };
}

function extractText(message: unknown): string {
  if (!message || typeof message !== "object") {
    return "";
  }

  const record = message as Record<string, unknown>;

  if (typeof record.result === "string") {
    return record.result;
  }

  const nestedMessage = record.message as Record<string, unknown> | undefined;
  const content = nestedMessage?.content ?? record.content;

  if (typeof content === "string") {
    return content;
  }

  if (Array.isArray(content)) {
    return content
      .map((block) => {
        if (!block || typeof block !== "object") {
          return "";
        }

        const blockRecord = block as Record<string, unknown>;
        return typeof blockRecord.text === "string" ? blockRecord.text : "";
      })
      .filter(Boolean)
      .join("\n");
  }

  return "";
}

async function runWithClaudeSdk(
  request: PreparationRequest,
  systemText: string,
  events: AgentEvent[],
  emit: Emit
): Promise<string> {
  pushEvent(events, emit, "info", "正在加载 Claude Agent SDK");

  const sdk = (await import("@anthropic-ai/claude-agent-sdk")) as ClaudeAgentSdk;
  const prompt = buildPrompt(request, systemText);
  const cwd = request.workspacePath || getProjectRoot();
  const chunks: string[] = [];

  pushEvent(events, emit, "info", "正在编排产品经理 Agent 队伍");

  const iterator = sdk.query({
    prompt,
    options: {
      cwd,
      maxTurns: request.maxTurns,
      model: request.model || undefined,
      permissionMode: "plan",
      systemPrompt: {
        type: "preset",
        preset: "claude_code",
        append: buildSystemAppend(systemText)
      },
      agents: buildAgents(),
      allowedTools: ["Agent", "Read", "Glob", "Grep"]
    }
  });

  pushEvent(events, emit, "info", "Claude Agent SDK 已启动");

  for await (const message of iterator) {
    const text = extractText(message);

    if (text.trim()) {
      chunks.push(text);
      pushEvent(events, emit, "info", "收到一段生成内容");
    }
  }

  const markdown = chunks.join("\n\n").trim();

  if (!markdown) {
    throw new Error("Claude Agent SDK 没有返回可用内容");
  }

  pushEvent(events, emit, "success", "准备包生成完成");
  return markdown;
}

function buildLocalDraft(request: PreparationRequest, reason: string): string {
  const artifactText = request.artifacts.map((artifact) => `- ${artifactLabels[artifact]}`).join("\n");

  return `# VibePrep Agent 开发前准备包

> 当前为本地草稿模式。原因：${reason}

## 已确定

### 产品想法

${request.idea}

### 目标工作区

${request.workspacePath || getProjectRoot()}

### 需要生成的产物

${artifactText}

## 产品简报

### 一句话产品定义

这是一款用于在 Vibe Coding 前完成产品经理准备工作的桌面端 AI Agent。

### 目标用户

- 使用 AI 编码工具的独立开发者
- 产品经理
- 小团队创始人
- 需要降低返工率的产品创作者

### 核心场景

用户准备开发新产品或功能时，先输入产品想法，由 Agent 生成 PRD、设计规范、页面流程、开发计划和遗漏检查，再交给后续编码工具。

## PRD 草稿

### 功能清单

| 模块 | 功能 | 优先级 | 验收标准 |
| --- | --- | --- | --- |
| 输入 | 产品想法输入 | P0 | 用户能提交非空产品想法 |
| 配置 | 工作区选择 | P0 | 用户能选择本地项目目录 |
| 编排 | Claude Agent SDK 调用 | P0 | 能返回 Markdown 准备包 |
| 兜底 | 本地草稿生成 | P0 | SDK 失败时仍有结果 |
| 输出 | Markdown 预览 | P0 | 结果可阅读、可保存 |
| 保存 | 保存 Markdown | P0 | 用户能选择路径写入文件 |

## 设计规范草稿

- 布局：三栏工作台。
- 左栏：流程和产物选择。
- 中栏：产品想法和生成结果。
- 右栏：工作区、模型、日志和准备度。
- 状态：默认、运行中、完成、失败、本地草稿。

## 页面与流程草稿

1. 打开应用。
2. 选择工作区。
3. 输入产品想法。
4. 选择输出产物。
5. 生成准备包。
6. 查看 Markdown。
7. 保存文件。

## 开发计划草稿

| 任务 | 目标 | 验收标准 |
| --- | --- | --- |
| Electron 主进程 | 窗口、IPC、文件保存 | 应用能启动并保存文件 |
| Agent 编排服务 | SDK 调用和本地兜底 | 成功返回 Markdown |
| React 工作台 | 输入、配置、日志、输出 | 用户能完成主流程 |
| 样式和状态 | 工作型桌面界面 | 不出现空白和重叠 |

## 待确认

- 是否需要用户在界面中输入 API Key。
- 是否需要把结果拆成多个 Markdown 文件。
- 是否需要支持自定义技能目录。

## 风险与遗漏

- Claude Agent SDK 需要正确安装和认证。
- 产品想法过短时，输出会依赖默认假设。
- 自动写入项目目录需要覆盖策略，本期先使用保存对话框。

## 下一步

配置 Claude Agent SDK 环境后重新运行，生成正式准备包。

## 是否允许进入开发

允许进入 MVP 开发，但正式使用前需要完成 SDK 认证。
`;
}

export async function runPreparation(request: PreparationRequest, emit: Emit): Promise<PreparationResult> {
  const events: AgentEvent[] = [];

  try {
    if (!request.idea.trim()) {
      throw new Error("产品想法不能为空");
    }

    const projectRoot = getProjectRoot();
    pushEvent(events, emit, "info", "正在读取内置产品经理工作系统");
    const systemText = await readSystemFiles(projectRoot);

    try {
      const markdown = await runWithClaudeSdk(request, systemText, events, emit);

      return {
        ok: true,
        status: "done",
        markdown,
        events,
        source: "claude-agent-sdk"
      };
    } catch (error) {
      const reason = error instanceof Error ? error.message : "SDK 调用失败";
      pushEvent(events, emit, "warn", `Claude Agent SDK 不可用，切换到本地草稿：${reason}`);

      return {
        ok: true,
        status: "fallback",
        markdown: buildLocalDraft(request, reason),
        events,
        source: "local-draft",
        error: reason
      };
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : "生成失败";
    pushEvent(events, emit, "error", message);

    return {
      ok: false,
      status: "error",
      markdown: "",
      events,
      source: "local-draft",
      error: message
    };
  }
}
