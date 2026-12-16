# batch-03 批次报告：模型基础、能力边界、推理预算与提示词框架

- 批次：batch-03
- 日期：2026-12-16
- 规范：docs/article-rewrite/spec.md（v1.1：阻断与全部建议均须处理并复验）
- 状态：已通过机器检查与独立验收（4/4，阻断 0、未关闭建议 0）

## 1. 完成清单

| slug                              | 标题                                        | 字数   | H2 / H3 | 参考资料 | 机器检查          | 独立验收（含复验）      | 返工记录                                       |
| --------------------------------- | ------------------------------------------- | ------ | ------- | -------- | ----------------- | ----------------------- | ---------------------------------------------- |
| ai-large-model-fundamentals-guide | AI 与大模型基础：发展史、训练范式与能力边界 | 44,689 | 13 / 45 | 11       | PASS（0 错 0 警） | PASS（0 阻断 / 0 建议） | 首轮 FAIL（2 阻断 + 12 建议）→ 修复后复验 PASS |
| model-capability-boundaries       | 模型能力边界：场景匹配、验证与成本          | 34,077 | 13 / 47 | 7        | PASS（0 错 0 警） | PASS（0 阻断 / 0 建议） | 首轮 PASS（7 建议）→ 修复后复验 PASS           |
| reasoning-budget                  | 推理预算：思维链、自洽与成本曲线            | 36,775 | 13 / 39 | 10       | PASS（0 错 0 警） | PASS（0 阻断 / 0 建议） | 首轮 PASS（4 建议）→ 修复后复验 PASS           |
| prompt-frameworks                 | 提示词框架：任务契约、结构与适用边界        | 38,013 | 14 / 43 | 9        | PASS（0 错 0 警） | PASS（0 阻断 / 0 建议） | 首轮 PASS（3 建议）→ 修复后复验 PASS           |

## 2. 过程与门禁

- G0/G1：四篇保留全部原 H2/H3、图示组件（Flow / Matrix / TokenBudget / Layers / Curve / CurvePoint）与附录；第 0 章统一为“引言”，新增“参考资料”；四篇并行重写，不依赖作者自有数据，数字算例全部参数化并标注假设。
- G2：node scripts/check-articles.mjs --batch batch-03 --duplicates 全部 PASS（每篇 0 错误 0 警告，无跨文章重复段落）；Prettier、pnpm lint:docs、pnpm lint:tsc（63 篇 MDX 编译 + TypeScript）通过。
- G3：每篇由独立 verifier 逐条用 bsk CLI 打开参考资料核对，抽查关键论断并独立重算数字算例；所有阻断与全部建议（含轻微建议）处理并复验后关闭。
- G4：更新 docs/article-rewrite/manifest.json 为 accepted；生成本报告。

## 3. 主要验收发现与修复

- ai-large-model-fundamentals-guide：修复 5.6 与 5.3 节算例参数口径不一致、量化/经验表述未标注来源；处理 12 条建议（历史背景来源、术语首次出现、补充来源后为 11 条参考资料等）；复验通过。
- model-capability-boundaries：处理 7 条建议（摘要未覆盖细句收紧、对仗/起句文风、术语中文/全称统一等）；复验通过。
- reasoning-budget：处理 4 条建议（7.4 节数值与 evidence 同步、语句连贯、标注归类等）；复验通过。
- prompt-frameworks：处理 3 条建议（API 字段/OWASP 措辞按可核验页面收紧、证据表同步等）；复验通过。

## 4. 产物位置

- 规范：docs/article-rewrite/spec.md（v1.1）
- 进度清单：docs/article-rewrite/manifest.json
- 检查脚本：scripts/check-articles.mjs
- 每篇证据表与验收报告：tmp/article-rewrite/<slug>/evidence.md、tmp/article-rewrite/<slug>/verifier-report.md

## 5. 遗留事项

- 本批变更在 G4 后提交 git；尚未 push（按计划全部文章完成后再推送）。
- 下一批建议：RAG 与检索系列（幻觉与 RAG、知识库、检索优化、向量/BM25）。
