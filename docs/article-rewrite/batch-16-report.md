# batch-16 批次报告：Tailwind 与 Vue 前端主题

- 批次：batch-16
- 日期：2026-12-18
- 规范：docs/article-rewrite/spec.md（v1.2：阻断与全部建议均须处理并复验）
- 状态：已通过机器检查与独立验收（2/2，阻断 0、未关闭建议 0）

## 1. 完成清单

| slug                             | 标题                                               | 字数   | H2 / H3 | 参考资料 | 机器检查          | 独立验收（含复验）      | 返工记录                                      |
| -------------------------------- | -------------------------------------------------- | ------ | ------- | -------- | ----------------- | ----------------------- | --------------------------------------------- |
| tailwind-css-dark-mode-deep-dive | Tailwind CSS v4 主题系统：暗色模式、变体与设计令牌 | 46,874 | 13 / 34 | 18       | PASS（0 错 0 警） | PASS（0 阻断 / 0 建议） | 首轮 PASS（3 建议）→ 修复后复验 PASS          |
| why-vue-doesnt-need-react-fiber  | Vue 响应式系统：与 React Fiber 的架构差异          | 36,218 | 13 / 35 | 15       | PASS（0 错 0 警） | PASS（0 阻断 / 0 建议） | 首轮 FAIL（1 阻断 + 3 建议）→ 修复后复验 PASS |

## 2. 过程与门禁

- G0/G1：两篇保留全部原 H2/H3、Layers / Matrix 与 Flow / Compare 组件及附录；第 0 章统一为“引言”，新增“参考资料”；保留原 frontmatter 日期；数字算例参数化并标注假设；示例代码与引用自洽。
- G2：node scripts/check-articles.mjs --batch batch-16 --duplicates 全部 PASS（0 错 0 警，无跨文章重复段落）；Prettier 通过；pnpm lint:docs 与 pnpm lint:tsc（63 篇 MDX 编译 + TypeScript）在入库前通过。
- G3：每篇独立 verifier 用 bsk CLI 逐条核验参考资料与官方文档、抽查关键论断、独立复算算例；所有阻断与全部建议（含轻微建议）处理并复验关闭。
- 主流程在运行 pnpm lint:tsc 时发现 Vue 篇第 454 行段落开头的字面量 `<Compare>` 未转义导致 MDX 编译失败，已改为反引号行内代码并重新通过 63 篇编译；Vue 复验已确认该修复。
- G4：manifest 更新为 accepted；生成本报告。

## 3. 主要验收发现与修复

- tailwind-css-dark-mode-deep-dive：处理 3 条建议（7.2 补回原始值色板层以符合第 3 章分层规则、8.1 改写 @theme 顶层要求的排查因果以匹配 4.3.3 实验、6.3 补 MDN Storage.setItem QuotaExceededError 来源 [18]）；复验通过。
- why-vue-doesnt-need-react-fiber：修复第 7 章成本模型失效条件写反（B1）及 3 条建议（收紧 Long Tasks API / FID / INP 表述至 [13][14] 原文范围、补回 markRaw 边界与优化点并新增参考 [15]、调整组件渲染副作用枚举的引用范围）；复验通过。

## 4. 遗留事项

- 63 篇文章（含范文 pilot）已全部写入并标为 accepted。
- 本批变更在 G4 后提交 git，随后推送 main 触发生产部署。
