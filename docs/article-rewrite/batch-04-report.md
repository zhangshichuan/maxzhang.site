# batch-04 批次报告：RAG、知识库与检索

- 批次：batch-04
- 日期：2026-12-17
- 规范：docs/article-rewrite/spec.md（v1.1：阻断与全部建议均须处理并复验）
- 状态：已通过机器检查与独立验收（4/4，阻断 0、未关闭建议 0）

## 1. 完成清单

| slug                            | 标题                                     | 字数   | H2 / H3 | 参考资料 | 机器检查          | 独立验收（含复验）      | 返工记录                                            |
| ------------------------------- | ---------------------------------------- | ------ | ------- | -------- | ----------------- | ----------------------- | --------------------------------------------------- |
| llm-hallucination-rag-guide     | 大模型幻觉与 RAG：事实性错误的定位与缓解 | 36,199 | 13 / 33 | 9        | PASS（0 错 0 警） | PASS（0 阻断 / 0 建议） | 首轮 FAIL（1 阻断 + 12 建议）→ 修复后复验 PASS      |
| rag-knowledge-base-guide        | RAG 知识库：入库、切分与治理             | 40,318 | 13 / 46 | 10       | PASS（0 错 0 警） | PASS（0 阻断 / 0 建议） | 首轮 PASS（7 建议）→ 修复后复验 PASS                |
| rag-retrieval-optimization      | 检索失败：分层定位与调参顺序             | 46,294 | 14 / 46 | 9        | PASS（0 错 0 警） | PASS（0 阻断 / 0 建议） | 首轮 FAIL（2 阻断 + 10 建议）→ 修复后复验 PASS      |
| search-engine-vector-bm25-guide | 混合检索：向量召回与 BM25 的搜索引擎设计 | 32,069 | 13 / 34 | 9        | PASS（0 错 0 警） | PASS（0 阻断 / 0 建议） | 首轮 FAIL（MDX 解析阻断 + 7 建议）→ 修复后复验 PASS |

## 2. 过程与门禁

- G0/G1：四篇保留全部原 H2/H3、Flow / Matrix / Tree / Callout / Layers 组件与附录；第 0 章统一为“引言”，新增“参考资料”；四篇并行重写，数字算例参数化并标注假设。
- G2：node scripts/check-articles.mjs --batch batch-04 --duplicates 全部 PASS（0 错 0 警，无跨文章重复段落）；Prettier、pnpm lint:docs、pnpm lint:tsc（63 篇 MDX 编译 + TypeScript）通过。
- G3：每篇独立 verifier 逐条以 bsk CLI 核验参考资料、抽查关键论断、独立复算公式算例；所有阻断与全部建议（含轻微建议）处理并复验关闭。
- G4：更新 docs/article-rewrite/manifest.json 为 accepted；生成本报告。

## 3. 主要验收发现与修复

- llm-hallucination-rag-guide：修复正文对 CoVe 机制的表述与来源不符的阻断，处理 12 条建议（含 §8.2/§8.4 算例与 Token 口径、证据表标题等）；复验通过。
- rag-knowledge-base-guide：处理 7 条建议（文档处理超时条件等来源表述、证据表同步等）；复验通过。
- rag-retrieval-optimization：修复 B1（L410）与 B2（L335）数字/分解一致性阻断并重算 5.2、6.2 算例；处理 10 条建议；复验通过。
- search-engine-vector-bm25-guide：修复 MDX 解析阻断并用同配置 MDX 编译器验证解析与渲染；处理 7 条建议；复验通过。

## 4. 遗留事项

- 本批变更在 G4 后提交 git；尚未 push（按计划全部文章完成后再推送）。
- 下一批建议：LLM 工程化与工具协议（微调与部署、LLMOps 入门、Python LLMOps 组件、Function Call 与 MCP 等）。
