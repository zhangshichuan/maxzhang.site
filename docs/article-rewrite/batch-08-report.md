# batch-08 批次报告：Agent 沙箱、平台与界面

- 批次：batch-08
- 日期：2026-12-17
- 规范：docs/article-rewrite/spec.md（v1.1：阻断与全部建议均须处理并复验）
- 状态：已通过机器检查与独立验收（4/4，阻断 0、未关闭建议 0）

## 1. 完成清单

| slug                                  | 标题                                    | 字数   | H2 / H3 | 参考资料 | 机器检查          | 独立验收（含复验）      | 返工记录                                                                |
| ------------------------------------- | --------------------------------------- | ------ | ------- | -------- | ----------------- | ----------------------- | ----------------------------------------------------------------------- |
| agent-sandbox-isolation-lifecycle     | Agent 沙箱：隔离、进程与生命周期        | 42,336 | 13 / 35 | 9        | PASS（0 错 0 警） | PASS（0 阻断 / 0 建议） | 首轮 FAIL（3 阻断 + 8 建议）→ 修复后复验 PASS                           |
| agent-platform-deploy-compose-gateway | Agent 平台部署：Compose、网关与故障排查 | 41,611 | 13 / 36 | 9        | PASS（0 错 0 警） | PASS（0 阻断 / 0 建议） | 首轮 FAIL（2 阻断 + 13 建议）→ 修复 → 复验新增 R1/R2 → 修复 → 终验 PASS |
| agent-tool-runtime-registry-mcp       | Agent 工具层：注册、执行与 MCP 接入     | 52,892 | 13 / 36 | 11       | PASS（0 错 0 警） | PASS（0 阻断 / 0 建议） | 首轮 FAIL（4 阻断 + 10 建议）→ 修复 → 复验新增 N1–N3 → 修复 → 终验 PASS |
| agent-ui-event-timeline-vnc           | Agent 前端：事件时间线、工具预览与 VNC  | 45,023 | 13 / 36 | 9        | PASS（0 错 0 警） | PASS（0 阻断 / 0 建议） | 初稿缺章退回补全 → 首轮 FAIL（2 阻断 + 12 建议）→ 修复后复验 PASS       |

## 2. 过程与门禁

- G0/G1：四篇保留全部原 H2/H3、Flow / Layers 组件与附录；第 0 章统一为“引言”，新增“参考资料”；日期等 frontmatter 保持原值；数字算例参数化并标注假设。
- G2：node scripts/check-articles.mjs --batch batch-08 --duplicates 全部 PASS（0 错 0 警，无跨文章重复段落）；Prettier、pnpm lint:docs、pnpm lint:tsc（63 篇 MDX 编译 + TypeScript）通过。
- G3：独立 verifier 逐条用 bsk CLI 核验参考资料、抽查事实与协议陈述、独立复算算例；所有阻断与全部建议（含轻微建议）处理并复验关闭。
- G4：manifest 更新为 accepted；生成本报告。

## 3. 主要验收发现与修复

- agent-sandbox-isolation-lifecycle：修复完整示例可执行性与数值模型可复算性等 3 项阻断，处理 8 条建议；复验通过。
- agent-platform-deploy-compose-gateway：修复 2 项阻断与 13 条建议；复验又发现调试端口模型 2 条建议 R1/R2，修复后终验通过。
- agent-tool-runtime-registry-mcp：修复 4 项阻断与 10 条建议；复验新增 3 条建议 N1–N3，修复后终验通过。
- agent-ui-event-timeline-vnc：先补全缺失的第 8–10 章、附录与参考资料；再修复 7.4 快照/回放阈值、8 处“下一章……”模板收束等 2 项阻断与 12 条建议；复验通过。

## 4. 遗留事项

- 本批变更在 G4 后提交 git；尚未 push（按计划全部文章完成后再推送）。
- 剩余文章：batch-09（4 篇改写/验收中）及 AI 产品应用、后端、前端/DevOps 主题；完成后统一推送。
