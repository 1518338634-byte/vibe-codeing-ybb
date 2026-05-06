# 产品经理工作系统

这套系统用于在正式开发前，把 AI 配置成一个可复用的“产品经理团队”。它会先帮你澄清产品目标、生成 PRD、准备设计规范、拆开发计划、做遗漏检查，再进入编码阶段。

## 目录说明

- `config/`：系统总控配置，定义流程、产物、质量门禁和输出格式。
- `rules/`：AI 必须遵守的工作规则。
- `skills/`：可单独调用的产品经理技能卡。
- `templates/`：开发前文档模板。
- `checklists/`：进入开发前的检查清单。
- `memory/`：项目过程中的决策、反馈和遗漏索引。

## 推荐使用方式

1. 把你的产品想法写入 `pm-system/templates/01-product-brief.md`。
2. 让 AI 读取 `CLAUDE.md` 和 `pm-system/config/product-manager-system.yaml`。
3. 让 AI 使用 `01-product-discovery` 技能补齐产品定义。
4. 使用 `02-prd-generator` 生成 PRD。
5. 使用 `03-design-spec-generator` 和 `04-ui-flow-generator` 生成设计准备材料。
6. 使用 `05-development-plan-generator` 拆开发计划。
7. 使用 `06-gap-reviewer` 检查是否还有遗漏。
8. 检查通过后，再进入编码。

## 一句话启动提示词

```text
请读取 CLAUDE.md 和 pm-system/config/product-manager-system.yaml，使用产品经理工作系统帮我把这个产品想法补齐到可开发状态。先不要写代码，先输出产品简报、PRD、设计规范、页面流程、开发计划和遗漏检查。
```

