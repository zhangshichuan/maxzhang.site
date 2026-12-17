# batch-11 批次报告：AI 产品角色、市场与办公工具

- 批次：batch-11
- 日期：2026-12-17
- 规范：docs/article-rewrite/spec.md（v1.2：阻断与全部建议均须处理并复验）
- 状态：已通过机器检查与独立验收（4/4，阻断 0、未关闭建议 0）

## 1. 完成清单

| slug                         | 标题                                             | 字数   | H2 / H3 | 参考资料 | 机器检查          | 独立验收（含复验）      | 返工记录                                       |
| ---------------------------- | ------------------------------------------------ | ------ | ------- | -------- | ----------------- | ----------------------- | ---------------------------------------------- |
| ai-market-segmentation-guide | AI 产品市场选择：任务频率、错误代价与切口        | 31,733 | 14 / 48 | 7        | PASS（0 错 0 警） | PASS（0 阻断 / 0 建议） | 首轮 FAIL（3 阻断 + 6 建议）→ 修复后复验 PASS  |
| ai-office-and-coding-tools   | 办公与编程：生成、代理与审查                     | 41,456 | 13 / 49 | 9        | PASS（0 错 0 警） | PASS（0 阻断 / 0 建议） | 首轮 FAIL（1 阻断 + 11 建议）→ 修复后复验 PASS |
| ai-pm-career-interview-guide | AI 产品经理求职指南：作品集与证据链              | 38,491 | 12 / 45 | 9        | PASS（0 错 0 警） | PASS（0 阻断 / 0 建议） | 首轮 PASS（5 建议）→ 修复后复验 PASS           |
| ai-travel-itinerary-planning | 旅游行程规划：约束求解、局部重规划与交通幻觉修复 | 39,195 | 13 / 47 | 9        | PASS（0 错 0 警） | PASS（0 阻断 / 0 建议） | 首轮 PASS（13 建议）→ 修复后复验 PASS          |

## 2. 过程与门禁

- G0/G1：四篇保留全部原 H2/H3、Flow / Layers / Matrix / Tree 组件与附录；第 0 章统一为“引言”，新增“参考资料”；保留原 frontmatter 日期；数字算例参数化并标注假设；市场/商业与求职判断明确作者判断，不伪造规模、薪资、招聘或实时票价数据。
- G2：node scripts/check-articles.mjs --batch batch-11 --duplicates 全部 PASS（0 错 0 警，无跨文章重复段落）；Prettier、pnpm lint:docs、pnpm lint:tsc（63 篇 MDX 编译 + TypeScript）通过。
- G3：独立 verifier 用 bsk CLI 逐条核验参考资料与官方文档、抽查关键论断、独立复算算例；所有阻断与全部建议（含轻微建议）处理并复验关闭。
- G4：manifest 更新为 accepted；生成本报告。

## 3. 主要验收发现与修复

- ai-market-segmentation-guide：修复 1.2、10.6、11 结语 3 处段尾格言/对仗金句阻断，处理 6 条建议；复验通过。
- ai-office-and-coding-tools：修复 1 项阻断与 11 条建议（含章末“下一章/结语……”同款模板收束、研究数字与来源表述等）；复验通过。
- ai-pm-career-interview-guide：处理 5 条建议；复验通过。
- ai-travel-itinerary-planning：处理 13 条建议；复验通过。

## 4. 遗留事项

- 本批变更在 G4 后提交 git；尚未 push（按计划全部文章完成后再推送）。
- 剩余 18 篇：后端/架构（Node、Next/Prisma/NestJS、高并发与中间件、架构）、前端与 DevOps/语言。
