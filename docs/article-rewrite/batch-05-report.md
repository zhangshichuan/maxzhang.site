# batch-05 批次报告：LLM 工程化与工具协议

- 批次：batch-05
- 日期：2026-12-17
- 规范：docs/article-rewrite/spec.md（v1.1：阻断与全部建议均须处理并复验）
- 状态：已通过机器检查与独立验收（4/4，阻断 0、未关闭建议 0）

## 1. 完成清单

| slug                                 | 标题                                     | 字数   | H2 / H3 | 参考资料 | 机器检查          | 独立验收（含复验）      | 返工记录                                      |
| ------------------------------------ | ---------------------------------------- | ------ | ------- | -------- | ----------------- | ----------------------- | --------------------------------------------- |
| llm-finetuning-compute-deployment    | 微调与算力：数据、方法与部署成本         | 45,624 | 13 / 43 | 9        | PASS（0 错 0 警） | PASS（0 阻断 / 0 建议） | 首轮 PASS（6 建议）→ 修复后复验 PASS          |
| llmops-getting-started-guide         | LLMOps 入门：模型接入、评测与运维        | 35,413 | 13 / 34 | 9        | PASS（0 错 0 警） | PASS（0 阻断 / 0 建议） | 首轮 PASS（14 建议）→ 修复后复验 PASS         |
| python-llmops-engineering-components | Python LLMOps 工程：VSCode、组件与流水线 | 43,497 | 13 / 34 | 9        | PASS（0 错 0 警） | PASS（0 阻断 / 0 建议） | 首轮 PASS（7 建议）→ 修复后复验 PASS          |
| function-call-and-mcp                | 工具调用与 MCP：失败、权限与审计         | 38,417 | 13 / 46 | 9        | PASS（0 错 0 警） | PASS（0 阻断 / 0 建议） | 首轮 FAIL（1 阻断 + 5 建议）→ 修复后复验 PASS |

## 2. 过程与门禁

- G0/G1：四篇保留全部原 H2/H3、Flow / Layers / Matrix 组件与附录；第 0 章统一为“引言”，新增“参考资料”；四篇并行重写，数字算例参数化、假设显式，不依赖自有数据。
- G2：node scripts/check-articles.mjs --batch batch-05 --duplicates 全部 PASS（0 错 0 警，无跨文章重复段落）；Prettier、pnpm lint:docs、pnpm lint:tsc（63 篇 MDX 编译 + TypeScript）通过。
- G3：每篇独立 verifier 用 bsk CLI 逐条核验参考资料、抽查关键论断、独立复算算例；所有阻断与全部建议（含轻微建议）处理并复验关闭。
- G4：manifest 更新为 accepted；生成本报告。

## 3. 主要验收发现与修复

- llm-finetuning-compute-deployment：处理 6 条建议（公式抄录同步、段落句式与文风等）；复验通过。
- llmops-getting-started-guide：处理 14 条建议（含 OpenAI 文档语言重定向 URL/标题说明、算例与引用细节等）；复验通过。
- python-llmops-engineering-components：处理 7 条建议（含 VSCode Dev Containers 不可达链接相关表述、来源与证据表同步等）；复验通过。
- function-call-and-mcp：修复公式排印阻断 B-1 并处理 5 条建议；复验通过，9 条参考（含 MCP 规范、JSON-RPC、OpenAI/Anthropic 文档、OWASP、NIST 等）均经 bsk 核验匹配。

## 4. 遗留事项

- 本批变更在 G4 后提交 git；尚未 push（按计划全部文章完成后再推送）。
- 下一批建议：MCP 技术细节、Skills/Subagent、A2A、LangChain 等工具与协议系列。
