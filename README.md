# VibePrep Agent

VibePrep Agent is an Electron desktop app for preparing a project before Vibe Coding. It turns an early product idea into a structured preparation package: product brief, PRD, design spec, UI flow, development plan, and gap review.

The app uses a Product Manager 4.0 workflow built from configuration files, skill files, rules, and Claude Agent SDK orchestration.

## What It Does

- Captures a product idea before coding starts.
- Reads the built-in product manager system under `pm-system/`.
- Orchestrates product roles through `@anthropic-ai/claude-agent-sdk`.
- Produces Markdown preparation documents.
- Falls back to a local structured draft if Claude Agent SDK is unavailable.
- Provides a dark desktop UI and a design preview mode for all key states.

## Tech Stack

- Electron
- React
- TypeScript
- Vite / electron-vite
- Claude Agent SDK
- lucide-react

## Run Locally

```bash
npm install
npm run dev
```

If local Electron cache permissions fail on macOS, use temporary cache paths:

```bash
HOME=/private/tmp ELECTRON_CACHE=/private/tmp/electron-cache npm_config_cache=/private/tmp/npm-cache npm run dev
```

## Build

```bash
npm run lint:types
npm run build
```

## Design Preview

The top bar includes `工作台 / 设计预览`.

Use `设计预览` to inspect all key UI states:

- D-01 主工作台默认态
- D-02 首次启动空状态
- D-03 输入校验异常态
- D-04 生成中状态
- D-05 生成成功结果态
- D-06 日志详情态
- D-07 SDK 失败本地草稿态
- D-08 生成失败可重试态
- D-09 保存反馈态
- D-10 工作区选择反馈态
- D-14 窄窗口响应式

## Product Manager System

The product manager system lives in `pm-system/`:

- `config/`: workflow and gates
- `rules/`: operating rules
- `skills/`: reusable PM skills
- `templates/`: document templates
- `checklists/`: pre-development readiness checks
- `memory/`: decisions, feedback, and open questions

Claude reads `CLAUDE.md` as the project entry point.

## Stitch Reference

The Stitch project reference is:

https://stitch.withgoogle.com/projects/3958403105619665508

The static Stitch page does not expose the generated project content without the interactive Google app session, so the implemented UI follows the dark desktop design direction and full state matrix documented in:

- `product-docs/03-design-spec.md`
- `product-docs/04-ui-flow.md`
- `product-docs/stitch-prompt-dark-ui.md`

## Notes

- The app does not write user project files during generation. It only previews and saves Markdown through explicit user action.
- Real Claude Agent SDK generation requires a valid local Claude/Anthropic authentication environment.
- If SDK execution fails, the app returns a local draft instead of an empty result.

