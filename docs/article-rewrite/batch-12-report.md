# batch-12 批次报告：Node.js 工程实践

- 批次：batch-12
- 日期：2026-12-17
- 规范：docs/article-rewrite/spec.md（v1.2：阻断与全部建议均须处理并复验）
- 状态：已通过机器检查与独立验收（4/4，阻断 0、未关闭建议 0）

## 1. 完成清单

| slug                                  | 标题                                         | 字数   | H2 / H3 | 参考资料 | 机器检查          | 独立验收（含复验）      | 返工记录                                                                     |
| ------------------------------------- | -------------------------------------------- | ------ | ------- | -------- | ----------------- | ----------------------- | ---------------------------------------------------------------------------- |
| nodejs-logging-monitoring-guide       | Node.js 日志体系：结构化、采集与可视化       | 39,460 | 13 / 33 | 9        | PASS（0 错 0 警） | PASS（0 阻断 / 0 建议） | 首轮 FAIL（阻断 + 建议）→ 修复 → 修正 MDX 花括号解析错误 → 复验 PASS         |
| nodejs-memory-leak-mastery            | Node.js 内存管理：泄漏定位、堆快照与生命周期 | 38,979 | 13 / 35 | 11       | PASS（0 错 0 警） | PASS（0 阻断 / 0 建议） | 首轮 FAIL（2 阻断 + 14 建议）→ 修复后复验 PASS                               |
| nodejs-security-guide                 | Node.js 应用安全：输入、依赖与运行时防护     | 46,993 | 13 / 33 | 16       | PASS（0 错 0 警） | PASS（0 阻断 / 0 建议） | 首轮 FAIL（4 阻断 + 10 建议）→ 修复 → 复验新增 B4-R1 阻断 → 修复 → 终验 PASS |
| nodejs-unit-performance-testing-guide | Node.js 测试体系：单元测试、性能测试与 CI    | 36,242 | 13 / 33 | 9        | PASS（0 错 0 警） | PASS（0 阻断 / 0 建议） | 首轮 FAIL（1 阻断 + 8 建议）→ 修复后复验 PASS                                |

## 2. 过程与门禁

- G0/G1：四篇保留全部原 H2/H3、Flow / Layers / Tree / Matrix 组件与附录；第 0 章统一为“引言”，新增“参考资料”；保留原 frontmatter 日期；数字算例参数化并标注假设；安全篇保留条件与边界、无未核实漏洞/版本断言。
- G2：node scripts/check-articles.mjs --batch batch-12 --duplicates 全部 PASS（0 错 0 警，无跨文章重复段落）；Prettier、pnpm lint:docs、pnpm lint:tsc（63 篇 MDX 编译 + TypeScript）通过；期间发现并修复日志篇花括号导致的 MDX 解析错误。
- G3：独立 verifier 用 bsk CLI 逐条核验参考资料、抽查关键论断、独立复算算例；所有阻断与全部建议（含轻微建议）处理并复验关闭。
- G4：manifest 更新为 accepted；生成本报告。

## 3. 主要验收发现与修复

- nodejs-logging-monitoring-guide：修复阻断与建议（pino/fast-redact 表述、显示式、附录术语一致性等），随后修复字面花括号导致的 MDX 解析错误并获验收人确认；复验通过。
- nodejs-memory-leak-mastery：修复 TTL 上界/回归判据与最小实现矛盾等 2 项阻断，处理 14 条建议，重算模型数字；复验通过。
- nodejs-security-guide：修复 4 项阻断与 10 条建议（OWASP/Node.js 文档、权限模型、供应链表、引用等），复验新增 B4-R1 阻断并修复；终验通过。
- nodejs-unit-performance-testing-guide：修复 1 项阻断与 8 条建议（测试/性能工具来源与算例等）；复验通过。

## 4. 遗留事项

- 本批变更在 G4 后提交 git；尚未 push（按计划全部文章完成后再推送）。
- 剩余 14 篇：Next/Prisma/NestJS 与中间件（4 篇）、架构与高并发/APM/Docker（4 篇）、前端/Go/Python（4 篇）、Tailwind/Vue（2 篇）。
