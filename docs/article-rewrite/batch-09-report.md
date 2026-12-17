# batch-09 批次报告：Agent 形态与 AI 前沿

- 批次：batch-09
- 日期：2026-12-17
- 规范：docs/article-rewrite/spec.md（v1.2：阻断与全部建议均须处理并复验；原文章节标题即使含“六个问题”等字样也须保留）
- 状态：已通过机器检查与独立验收（4/4，阻断 0、未关闭建议 0）

## 1. 完成清单

| slug                              | 标题                                                    | 字数   | H2 / H3 | 参考资料 | 机器检查          | 独立验收（含复验）      | 返工记录                                                                          |
| --------------------------------- | ------------------------------------------------------- | ------ | ------- | -------- | ----------------- | ----------------------- | --------------------------------------------------------------------------------- |
| from-coding-agent-to-living-agent | 长期运行 Agent：Coding Agent 与 Living Agent 的架构差异 | 33,156 | 13 / 36 | 9        | PASS（0 错 0 警） | PASS（0 阻断 / 0 建议） | 首轮 FAIL（2 阻断 + 8 建议）→ 修复 → 复验新增去重/事务边界阻断 → 修复 → 终验 PASS |
| browser-agent-cdp-element-index   | 浏览器代理：CDP、元素索引与操作回放                     | 47,220 | 13 / 36 | 10       | PASS（0 错 0 警） | PASS（0 阻断 / 0 建议） | 首轮 FAIL（1 阻断 + 4 建议）→ 修复后复验 PASS                                     |
| convention-vs-explicit-ai-era     | 前端框架选型：约定、显式与 AI 时代的工程约束            | 39,839 | 13 / 36 | 10       | PASS（0 错 0 警） | PASS（0 阻断 / 0 建议） | 首轮 FAIL（3 阻断 + 6 建议）→ 修复后复验 PASS                                     |
| ai-frontier-capabilities-2026     | 前沿能力与验收权：2026 年的产品判断                     | 34,319 | 13 / 45 | 10       | PASS（0 错 0 警） | PASS（0 阻断 / 0 建议） | 首轮 FAIL（3 阻断 + 6 建议）→ 修复 → 复验新增证据表 S5 → 修复 → 终验 PASS         |

## 2. 过程与门禁

- G0/G1：四篇保留全部原 H2/H3、图示组件（Layers / Loop / Flow / Tree / Compare / CompareItem / Matrix）与附录；第 0 章统一为“引言”，新增“参考资料”；保留原 frontmatter 日期；数字算例参数化并标注假设；前沿能力篇强时效陈述仅引用可核验官方一手来源，无法核实处降级为作者判断。
- G2：node scripts/check-articles.mjs --batch batch-09 --duplicates 全部 PASS（0 错 0 警，无跨文章重复段落）；Prettier、pnpm lint:docs、pnpm lint:tsc（63 篇 MDX 编译 + TypeScript）通过。
- 规范更新：v1.2 明确“原文章节标题必须保留，即使含‘六个问题’等字样”，并修正检查脚本对原 H3 标题的误报；同时清理 baselines 中误把行内代码形式出现的 Outlet 当作组件的条目。
- G3/G4：每篇独立 verifier 用 bsk CLI 核验来源、抽查事实与代码/数值、独立复算；所有阻断与全部建议（含轻微建议）处理并复验关闭；manifest 更新为 accepted。

## 3. 主要验收发现与修复

- from-coding-agent-to-living-agent：修复 7.3 节伪代码预算/墙钟上限与指纹去重逻辑阻断，并处理 cursor/水位分工等 8 条建议；复验新增去重/事务边界阻断，修复后终验通过。
- browser-agent-cdp-element-index：修复 4.1 索引脚本敏感值回填 name 阻断，处理 editable 误判、引用精度、可操作性清单与章末模板化等 4 条建议；复验通过。
- convention-vs-explicit-ai-era：修复 3 项阻断与 6 条建议（框架版本/官方文档事实与代码示例等）；复验通过。
- ai-frontier-capabilities-2026：修复 NIST 引用、欧盟高风险期限表述与 2026 前沿能力/OSWorld 过度外推等 3 项阻断及 6 条建议；复验关闭后又修正证据表列数 S5；终验通过。

## 4. 遗留事项

- 本批变更在 G4 后提交 git；尚未 push（按计划全部文章完成后再推送）。
- 剩余 22 篇：AI 产品应用与角色系列、后端/架构系列、前端与 DevOps 系列。
