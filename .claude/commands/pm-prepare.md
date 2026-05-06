# pm-prepare

读取 `CLAUDE.md`、`pm-system/config/product-manager-system.yaml` 和 `pm-system/prompts/00-master-prompt.md`。

基于用户给出的产品想法，执行完整开发前准备流程：

1. 产品发现
2. PRD 生成
3. 设计规范生成
4. 页面流程生成
5. 开发计划生成
6. 遗漏检查

要求：

- 先不要写代码。
- 信息不足时先列假设和待确认问题。
- 每个阶段输出“已确定、待确认、风险与遗漏、下一步”。
- 最后明确判断是否允许进入开发。

