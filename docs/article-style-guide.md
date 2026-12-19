# AI-Style Sentence Pattern Rules for Chinese Articles

This guide defines the sentence-pattern rules for Chinese articles under `apps/web/articles/zh/*.mdx`. It applies to Chinese articles only; English articles under `apps/web/articles/en/` are unchanged. A one-time cleanup on 2026-12-20 brought all 63 Chinese articles to zero hits; body text added or rewritten afterward must not reintroduce the patterns listed below.

## 1. Scope

- Applies to: the body text and headings of all Chinese articles under `apps/web/articles/zh/`.
- Does not apply to: frontmatter, code blocks (triple-backtick or `~~~` fences) and inline code, and English articles under `apps/web/articles/en/`.
- Headings are checked too: if a section heading itself matches a rule, rename it. A renamed heading should simply keep the article's heading structure consistent; no baseline file is used.
- Manual checks (not covered by the script): mechanical enumeration at the start of a sentence, such as `其一，……其二，……其三，……` or `第一，……第二，……第三，……`. Rewrite it as `一是` / `二是` / `三是`, or use a natural transition. Ordinal narration such as `位列第一` is not affected.

## 2. Target Sentence Patterns (Must Be Cleared)

| ID  | Pattern                                                                                     | Typical phrasing                | Rewrite direction                                                                       |
| --- | ------------------------------------------------------------------------------------------- | ------------------------------- | --------------------------------------------------------------------------------------- |
| R01 | `而是`                                                                                      | `不是 A，而是 B`                | State B directly; if needed, add that A does not ... (`A 并不……`)                       |
| R02 | `而非`                                                                                      | `用 A，而非 B`                  | Say “use A, replacing or not using B”, or split into two sentences                      |
| R03 | `而不是`                                                                                    | `A，而不是 B`                   | State directly what should be done, then add a sentence noting that B is not suitable   |
| R04 | `不在…而在` / `不在于…而在于`                                                               | `难点不在 A，而在 B`            | The difficulty is B; A itself is not difficult                                          |
| R05 | `与其…不如`                                                                                 | `与其写 A，不如写 B`            | Ask directly for B and point out the problem with A                                     |
| R06 | `不只是` / `不仅仅是` / `不仅是` / `不光` … `而是` / `更是` / `还是` / `也是` / `更` / `也` | `不只是 A，更是 B`              | Replace with a parallel or progressive statement of fact                                |
| R07 | `不仅…还` / `也` / `更` / `而且` / `并且`                                                   | `不仅 A，还 B`                  | State the two facts directly                                                            |
| R08 | `真正的`                                                                                    | `真正的价值` / `真正的竞争对手` | Remove `真正的`, or replace it with `实际` (“actual”) or `主要` (“main”)                |
| R09 | `真正…的是` / `真正是`                                                                      | `真正决定结论的是 A`            | What mainly decides the conclusion is A; state A directly                               |
| R10 | `这才是` / `这正是` / `恰恰是` / `恰恰相反`                                                 | `这正是…的前提`                 | Use direct wording such as `这为…提供了前提` (“this provides the precondition for ...”) |
| R11 | `核心` / `关键` / `问题` / `答案` / `要点在于`                                              | `关键在于 A`                    | Rewrite as `A 需要……` (“A needs ...”) or `难点是 A` (“the difficulty is A”)             |
| R12 | `这意味着` / `这说明` / `这解释了` / `这表明`                                               | `这意味着 A`                    | Use “therefore” / “so”, or state the result directly                                    |
| R13 | `也就是说` / `换句话说` / `简单来说` / `简而言之`                                           | `也就是说，A`                   | Remove the lead-in and state A directly                                                 |
| R14 | `值得注意的是` / `值得一提的是` / `需要指出的是` / `需要注意的是` / `不难看出` / `由此可见` | `值得注意的是 A`                | Remove the lead-in and go straight to the content                                       |
| R15 | `更重要的是` / `更关键的是` / `更值得关注的是`                                              | `更重要的是 A`                  | Coordinate A directly or add it as a supplement                                         |
| R16 | `所谓` / `所谓的`                                                                           | `出现所谓 A`                    | Rewrite as `被称为 A 的……` (“what is called A ...”) or `这条 A` (“this A”)              |
| R17 | `本质上`                                                                                    | `A 本质上是 B`                  | Rewrite as `A 的实质是 B` (“the substance of A is B”) or `A 就是 B` (“A is B”)          |
| R18 | Em dash `——`                                                                                | `A——例子——B`                    | Split the sentence, or use commas, colons, or parentheses                               |
| R19 | `原因在于`                                                                                  | `原因在于 A`                    | Rewrite as `这是因为 A` (“this is because A”) or explain the mechanism directly         |
| R20 | `更是`                                                                                      | `A 更是如此`                    | Rewrite as `A 也一样` / `同样如此` (“A is the same” / “likewise”)                       |

The sole implementation of the patterns and regular expressions is `scripts/check-ai-style.mjs`; when you change the list, update that script and this table together.

## 3. Rewrite Principles

1. **Minimal edits:** change only the sentence or clause that matches a pattern; leave all other text unchanged.
2. **Preserve facts:** technical meaning, numbers, units, citation numbers `[n]`, Markdown links, table structure, MDX components and props, and frontmatter must not change.
3. **Do not introduce new boilerplate:** after removing one banned pattern, do not replace it with another banned pattern (for example, replacing `而是` with `而非` or `真正的`).
4. **Prefer direct statements:** say what to do or what the conclusion is first, then add the conditions and boundaries; avoid slogans, punchlines, and closing aphorisms.
5. **Control density:** density limits for expressions such as `不要` and `不等于` are covered by editorial review and the article checks. Rewrite them while cleaning up sentence patterns to avoid local clustering.
6. **Chinese and English need not stay in sync:** these edits affect Chinese expression style only and do not change facts, so English articles under `apps/web/articles/en/` can remain unchanged.

## 4. Normal Expressions to Keep

The following expressions are not AI-style sentence patterns; do not delete them by mistake:

- Standalone ordinary negation: `不是`, `并非`, `并不` (when not part of the `不是 A 而是 B` or `并非 A 而是 B` construction).
- Natural Chinese connectives: `前者/后者`, `越…越`, `无论…都/还是`, `本章/下一章/下一节`.
- Technical terms: `闭环` (e.g., closed-loop stress-test models and feedback loops), `协调遗漏` (coordinated omission), and similar domain terms.
- Text inside code blocks, inline code, and frontmatter.

## 5. Examples

- **R01**
  - Before: `这张表不是要求把所有字段写进同一条日志，而是要求不同存储之间能通过任务 ID 与追踪号关联。`
  - After: `这张表的要求是不同存储之间能通过任务 ID 与追踪号关联，并不要求把所有字段写进同一条日志。`
- **R03**
  - Before: `脱敏在写入日志前完成，而不是在展示层补救。`
  - After: `脱敏要在写入日志前完成，不能留到展示层补救。`
- **R04**
  - Before: `难点不在读取新值，而在让注册表、本地连接对象、缓存与任务视图在同一版本上切换。`
  - After: `难点是让注册表、本地连接对象、缓存与任务视图在同一版本上切换；读取新值本身并不困难。`
- **R06**
  - Before: `schema 不只是给模型看的说明，也是运行时校验的依据。`
  - After: `同一份 schema 既给模型看，也作为运行时校验的依据。`
- **R11**
  - Before: `关键在于调用树、错误标记与 trace_id 能支持这条核对路径。`
  - After: `调用树、错误标记与 trace_id 需要能支持这条核对路径。`
- **R18**
  - Before: `需要单独设置暴露上限——例如允许暴露多少天——超过上限就触发处理。`
  - After: `需要单独设置暴露上限，例如允许暴露多少天，超过上限就触发处理。`

## 6. Checking Workflow

```bash
# Full check (exit code 0 when there are zero hits)
node scripts/check-ai-style.mjs

# Check specific articles only
node scripts/check-ai-style.mjs ai-validation-debt why-vue-doesnt-need-react-fiber
```

After editing an article, run the following in order:

1. `node scripts/check-ai-style.mjs` (the primary check for these rules; must report 0 hits)
2. `pnpm --filter web exec prettier --write apps/web/articles/zh/<slug>.mdx` (format the edited article)
3. `pnpm lint` (run lint)
