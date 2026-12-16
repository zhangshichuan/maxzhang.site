# batch-01 批次报告：AI 产品评测与治理

- 批次：batch-01
- 日期：2026-12-16
- 规范：docs/article-rewrite/spec.md（v1.1，验收建议全部须处理并复验）
- 范文：apps/web/articles/zh/ai-validation-debt.mdx
- 状态：已通过机器检查与独立验收（4/4）；变更保留在工作区，尚未提交 git

## 1. 完成清单

| slug                          | 标题                                        | 字数   | H2 / H3 | 参考资料 | 机器检查          | 独立验收（含复验） | 返工记录                                                |
| ----------------------------- | ------------------------------------------- | ------ | ------- | -------- | ----------------- | ------------------ | ------------------------------------------------------- |
| ai-product-evaluation         | AI 产品评测：评分量表、样本与归因           | 36,787 | 14 / 46 | 9        | PASS（0 错 0 警） | PASS（0 阻断）     | 首轮 PASS，5 条建议已修复并复验通过                     |
| ai-product-docs-and-prd       | AI 产品文档：PRD、失败态与评审承诺          | 35,984 | 14 / 48 | 9        | PASS（0 错 0 警） | PASS（0 阻断）     | 首轮 FAIL（2 阻断 + 6 建议），修复后复验 PASS           |
| ai-product-design-principles  | AI 产品设计：失败态、信任校准与接管         | 38,176 | 14 / 48 | 9        | PASS（0 错 0 警） | PASS（0 阻断）     | 首轮 PASS（7 建议含模板化收束），修复后复验 PASS        |
| ai-product-manager-role-guide | AI 产品经理岗位指南：职责、工作流与能力模型 | 33,996 | 12 / 27 | 9        | PASS（0 错 0 警） | PASS（0 阻断）     | 首轮 FAIL（2 阻断 + 6 建议），修复后复验 PASS（0 建议） |

## 2. 过程与门禁

- G0 建档：改写前已保存 62 篇原稿快照到 tmp/article-rewrite/originals/，并生成 docs/article-rewrite/baselines.json（H2、H3、组件、元数据）。四篇的章节、小节、组件全部按基线保留，第 0 章统一改为“## 0. 引言”，并在结语与附录之间新增“## 参考资料”。
- G1 起草：四篇分文件并行重写，未依赖作者自有数据；所有算例均标注假设参数，禁止编造团队故事与统计数据；文章内容与术语与范文《验证债》对齐。
- G2 机器检查：node scripts/check-articles.mjs --batch batch-01 --duplicates 全部 PASS（每篇 0 错误、0 警告）；未发现跨文章重复段落。Prettier 检查通过；pnpm lint:tsc 通过（63 篇 MDX 编译、TypeScript 无错）；pnpm lint:docs 通过。
- G3 独立验收：每篇由不带写作上下文的独立 verifier 逐篇审查，并在作者修订后复验。四篇参考资料均逐条通过 bsk CLI 实际打开核验（每篇 9 条）；公式与数字算例独立复算一致；结构、引用一一对应、无裸 URL、无禁用模板句与占位符。
- G4 批次收尾：更新 docs/article-rewrite/manifest.json 状态为 accepted；本报告入库；四条文章路由在本地开发服务均返回 200。

## 3. 主要验收发现与修复

- ai-product-evaluation：收紧 NIST 表述、修正 self-preference 相关措辞、改写 3 处段尾格言、精简 2.4 表格复述、统一“数千条”表述；复验通过。
- ai-product-docs-and-prd：修正 4.1 分层样本 120 场与 2.1 任务分布 60%/30%/10% 的比例矛盾（改为 72/36/12 场），消除 9.1“一页正文”与正文合计约 4.5 页的矛盾；同时处理样本单位与聚类、成本项映射、数据表列义、月预算用量、参数衔接与文风建议；复验通过。残留的录音可见范围措辞备注已按 v1.1 规则补修为“参会人可见（处理管线仅用于生成与核对）”。
- ai-product-design-principles：处理“下一节/下一章”收束模板化（由 45/48 处降至 10 处关键交棒）、表格引出固定句式、PAIR 引用转述、NIST 归属、经验表述标注、失败分层归类、图示说明、1 分钟阈值与路线图；复验通过。残留的“模型无法进入任务”措辞观察已按 v1.1 规则补修为具体的范围/能力边界表述。
- ai-product-manager-role-guide：补全 3.5 单位经济公式的失败返工成本参数并修复毛利率/每任务接管成本单位表述，重算盈亏平衡为 12.5%；改写引言与《验证债》雷同的场景列举，处理 P95 口径、样本与量表表述、Flow 阶段映射、frontmatter updated 日期与证据表引用位置；复验通过（0 建议）。

## 4. 产物位置

- 规范：docs/article-rewrite/spec.md
- 进度清单：docs/article-rewrite/manifest.json
- 章节基线：docs/article-rewrite/baselines.json
- 检查脚本：scripts/check-articles.mjs
- 每篇证据表与验收报告：tmp/article-rewrite/<slug>/evidence.md、tmp/article-rewrite/<slug>/verifier-report.md

## 5. 遗留事项

- 变更尚未提交 git（包含此前范文 ai-validation-debt.mdx 的工作区修改以及本批新增的 docs/article-rewrite/ 与 scripts/check-articles.mjs）；如需提交请告知提交信息口径。
- 本地开发服务仍在后台运行：Web http://localhost:3000，四篇文章路由均返回 200。
- 下一批建议按主题继续推进（例如 AI 产品合规与需求验证组，或模型/RAG/检索组）；开工前将本批文件加入 manifest 的下一批次并保存原稿快照。
