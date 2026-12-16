# batch-02 批次报告：AI 产品合规、委托与需求研究

- 批次：batch-02
- 日期：2026-12-16
- 规范：docs/article-rewrite/spec.md（v1.1：阻断与全部建议均须处理并复验）
- 状态：已通过机器检查与独立验收（4/4，阻断 0、未关闭建议 0）；变更保留在工作区，尚未提交 git

## 1. 完成清单

| slug                              | 标题                                   | 字数   | H2 / H3 | 参考资料 | 机器检查          | 独立验收（含复验）      | 返工记录                                                                |
| --------------------------------- | -------------------------------------- | ------ | ------- | -------- | ----------------- | ----------------------- | ----------------------------------------------------------------------- |
| ai-product-compliance-guide       | AI 产品合规：数据流、披露与责任分配    | 34,959 | 13 / 45 | 7        | PASS（0 错 0 警） | PASS（0 阻断 / 0 建议） | 首轮 FAIL（1 阻断 + 6 建议）→ 修复后复验 PASS                           |
| ai-mvp-delegation-contract        | 可委托 MVP：任务边界、验证与交接       | 40,065 | 14 / 48 | 9        | PASS（0 错 0 警） | PASS（0 阻断 / 0 建议） | 首轮 FAIL（1 阻断 + 11 建议）→ 修复后复验 PASS                          |
| ai-user-interview-guide           | 用户访谈：行为证据、问题设计与偏差识别 | 35,069 | 13 / 49 | 9        | PASS（0 错 0 警） | PASS（0 阻断 / 0 建议） | 首轮 FAIL（2 阻断 + 9 建议）→ 修复后复验 PASS                           |
| ai-survey-and-competitor-research | 问卷与竞品：态度测量与决策             | 33,345 | 13 / 43 | 8        | PASS（0 错 0 警） | PASS（0 阻断 / 0 建议） | 首轮 PASS（15 建议）→ 修复 → 复验 FAIL（新增 1 建议）→ 修复 → 复验 PASS |

## 2. 过程与门禁

- G0 建档：四篇原稿快照保存于 tmp/article-rewrite/originals/；章节、小节与组件与 docs/article-rewrite/baselines.json 一致（第 0 章统一为“引言”，新增“参考资料”，保留 Flow / Layers / Matrix / Tree 组件）。
- G1 起草：四篇并行重写；合规篇对法规、发布机构、日期与条款号只用 bsk CLI 打开官方来源核验，无法核实的备案程序等降级为原则性说明，并保留“不构成法律意见/需专业顾问复核”；其余文章所有数字算例均为标注假设的参数模型，无编造故事或自有数据。
- G2 机器检查：node scripts/check-articles.mjs --batch batch-02 --duplicates 全部 PASS（每篇 0 错误 0 警告，未发现跨文章重复段落）；Prettier、pnpm lint:docs、pnpm lint:tsc（63 篇 MDX 编译 + TypeScript）通过。
- G3 独立验收（v1.1 全建议关闭）：每篇由不带写作上下文的独立 verifier 验收并在作者修订后复验；每篇所有阻断与全部建议（含轻微建议）均已关闭并写入验收报告的复验记录。参考资料均由 verifier 通过 bsk CLI 逐条打开核对；公式算例均由 verifier 独立重算。
- G4 批次收尾：更新 docs/article-rewrite/manifest.json 为 accepted；生成本报告。

## 3. 主要验收发现与修复

- ai-product-compliance-guide：首轮 1 项阻断与 6 条建议（涉及法规归属/条款表述、公式单位与引用范围等）全部修复；复验重新用 bsk 核对欧盟 AI Act 页面、中国生成式 AI 与算法推荐相关规定条款；未引入新的法规或引用问题。
- ai-mvp-delegation-contract：首轮 1 项阻断与 11 条建议（公式变量口径、引用转述、经验表述标注、表格引出/文风等）全部修复；复验独立重算 1.5、5.3、6.3、7.1、7.3、7.4 等数字算例，无新增问题。
- ai-user-interview-guide：首轮 2 项阻断（段尾格言/对仗句式与跨节重复铺陈）与 9 条建议（抽样陈述来源、引用范围、标签数量经验属性、五层框架归属等）全部修复；复验通过，无新增问题。
- ai-survey-and-competitor-research：首轮 PASS 的 15 条建议全部修复；复验发现新增 1 条设计效应表述不准确（分层/整群/实验设计对设计效应的方向），修复后第二轮复验确认 15 条初始建议与新增建议全部关闭。

## 4. 产物位置

- 规范：docs/article-rewrite/spec.md（v1.1）
- 进度清单：docs/article-rewrite/manifest.json
- 章节基线：docs/article-rewrite/baselines.json
- 检查脚本：scripts/check-articles.mjs
- 每篇证据表与验收报告：tmp/article-rewrite/<slug>/evidence.md、tmp/article-rewrite/<slug>/verifier-report.md

## 5. 遗留事项

- 本批变更将在验收后按约定提交 git；尚未 push（按计划全部文章完成后再推送）。
- 下一批按主题继续：模型 / RAG / 检索系列或剩余 AI 产品主题；开工前将下一批加入 manifest 并核对原稿快照。
