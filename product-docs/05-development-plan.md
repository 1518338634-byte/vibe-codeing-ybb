# VibePrep Agent 开发计划

## 已确定

## 1. 开发目标

实现一个 Electron 桌面端 MVP，能通过 Claude Agent SDK 或本地兜底模式生成 Vibe Coding 开发前准备包。

## 2. 技术假设

- 桌面框架：Electron。
- 前端：React + TypeScript。
- 构建：electron-vite。
- Agent SDK：`@anthropic-ai/claude-agent-sdk` TypeScript SDK。
- 输出格式：Markdown。
- 保存方式：Electron 主进程写文件。

## 3. 里程碑

1. 项目脚手架。
2. 主进程和预加载 IPC。
3. Claude Agent SDK 编排服务。
4. React 工作台 UI。
5. 保存和错误兜底。
6. 本地检查。

## 4. 任务拆解

| 任务 | 目标 | 影响范围 | 依赖 | 验收标准 |
| --- | --- | --- | --- | --- |
| 创建 Electron 项目文件 | 形成可安装工程 | 根目录 | 无 | `package.json`、配置文件完整 |
| 实现主进程 | 创建窗口和 IPC | `electron/main.ts` | Electron | 窗口能加载 renderer |
| 实现 preload | 暴露安全 API | `electron/preload.ts` | 主进程 | renderer 不能直接使用 Node |
| 实现 Agent 编排 | 调用 SDK 或本地兜底 | `electron/services` | PM 系统文件 | 返回 Markdown |
| 实现前端工作台 | 输入、配置、结果、日志 | `src` | preload API | 用户可完成核心流程 |
| 实现保存 | 保存 Markdown | 主进程 IPC | 生成结果 | 文件能写入用户选择位置 |

## 5. 数据模型

见 PRD 中 `PreparationRequest` 和 `PreparationArtifact`。

## 6. 状态管理

前端本地 React state：

- `idea`
- `workspacePath`
- `model`
- `maxTurns`
- `artifacts`
- `status`
- `result`
- `logs`
- `error`

## 7. 接口或存储方案

IPC 接口：

- `agent:prepare`
- `agent:event`
- `dialog:selectWorkspace`
- `file:saveMarkdown`
- `system:getSnapshot`

## 8. 测试计划

- 空输入不能生成。
- SDK 不可用时返回本地草稿。
- 保存空内容被阻止。
- 保存非空内容成功。
- UI 在生成中禁用重复提交。

## 9. 发布和回滚

MVP 不打包发布；先提供开发运行方式。若 SDK 集成失败，可回退到本地模板草稿模式。

## 风险与遗漏

- 未安装依赖时无法启动 Electron。
- 真实 SDK 调用需要用户完成 Claude 认证或环境变量配置。

## 下一步

创建 Electron + React + TypeScript 应用文件。
