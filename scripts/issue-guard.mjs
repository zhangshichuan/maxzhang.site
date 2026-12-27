#!/usr/bin/env node
/**
 * MiniMax Code hook handler for the issue-first multi-agent workflow.
 *
 * Reads ONE JSON object from stdin and dispatches on `hook_event_name`:
 *   SessionStart, UserPromptSubmit, SubagentStart, PreToolUse, PostToolUse, Stop
 *
 * Exit 0 allows. Exit 2 blocks and stderr becomes the reason (PreToolUse denies
 * the call, Stop continues the agent once with the message). Malformed input
 * fails open. SessionStart/UserPromptSubmit print plain text to stdout;
 * SubagentStart prints `hookSpecificOutput.additionalContext` JSON.
 */
import { execFileSync } from 'node:child_process'
import { appendFileSync, mkdirSync, readFileSync, realpathSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

import { ROOT, classifyToolInput, findOwnedClaim, readState, sameClaimIdentity, writeState } from './issue-workflow.mjs'

export const WORKFLOW_DOC = `${ROOT}/docs/issue-workflow.md`

const GUARDED_TOOLS = new Set(['write', 'edit', 'bash', 'run_code'])
const FREE_AGENTS = new Set(['explore', 'verifier'])

function allow() {
  return { exitCode: 0, stdout: '', stderr: '' }
}

function block(stderr) {
  const text = String(stderr ?? '')
  return { exitCode: 2, stdout: '', stderr: text.endsWith('\n') ? text : `${text}\n` }
}

/** One-line summary of the active claim used in hook messages. */
export function claimSummary(claim) {
  const children =
    Array.isArray(claim.children) && claim.children.length > 0 ? claim.children.map((n) => `#${n}`).join(', ') : '无'
  return `#${claim.issue}「${claim.title ?? ''}」mode=${claim.mode} session=${claim.ownerSession} children=${children}`
}

function activeClaims(state) {
  if (!state || typeof state !== 'object') return []
  if (Array.isArray(state.claims)) return state.claims.filter((claim) => claim && typeof claim === 'object')
  if (state.claim && typeof state.claim === 'object') return [state.claim]
  return []
}

/** One-line summary of every active claim. */
export function claimsSummary(claims) {
  const list = Array.isArray(claims) ? claims.filter((claim) => claim && typeof claim === 'object') : []
  return list.map((claim) => claimSummary(claim)).join('；')
}

/** `SessionStart`: short workflow reminder plus the active claim when present. */
export function evaluateSessionStart(event = {}, options = {}) {
  const state = options.state ?? readState(options.statePath)
  const claims = activeClaims(state)
  const lines = [
    `maxzhang.site（${ROOT}）工作流提醒：任何修改都必须按 ${WORKFLOW_DOC} 执行——先建父 issue 和关联子 issue（gh issue create --parent <N>），再运行 \`node scripts/issue.mjs claim <N>\`；多子 issue 用 task 工具委派 worker。`,
    '未 claim 的仓库修改会被 issue-guard 拦截；tmp/ 和会话 workspace 里的临时文件不受限。',
  ]
  for (const claim of claims) {
    lines.push(
      `当前生效 claim：${claimSummary(claim)}；先运行 gh issue view ${claim.issue} 读需求；完成后 node scripts/issue.mjs release ${claim.issue}。`,
    )
  }
  return { exitCode: 0, stdout: `${lines.join('\n')}\n`, stderr: '' }
}

/** `UserPromptSubmit`: inject the active claim summary, or stay quiet. */
export function evaluateUserPromptSubmit(event = {}, options = {}) {
  const state = options.state ?? readState(options.statePath)
  const claims = activeClaims(state)
  if (claims.length === 0) return allow()
  const reads = claims.map((claim) => `gh issue view ${claim.issue}`).join('；')
  const releases = claims.map((claim) => `node scripts/issue.mjs release ${claim.issue}`).join('；')
  const text = [
    `当前生效 issue claim：${claimsSummary(claims)}。`,
    `先 ${reads} 读需求；完成后 release：${releases}`,
  ].join('\n')
  return { exitCode: 0, stdout: `${text}\n`, stderr: '' }
}

/** `SubagentStart`: add the worker contract when a claim is active. */
export function evaluateSubagentStart(event = {}, options = {}) {
  const state = options.state ?? readState(options.statePath)
  const claims = activeClaims(state)
  if (claims.length === 0) return allow()
  const primary = findOwnedClaim(claims, { sessionId: event.session_id, cwd: event.cwd }) ?? claims[0]
  const children =
    Array.isArray(primary.children) && primary.children.length > 0
      ? primary.children.map((n) => `#${n}`).join(', ')
      : '#<child>'
  const exampleChild =
    Array.isArray(primary.children) && primary.children.length > 0 ? primary.children[0] : primary.issue
  const agent = event.agent_type ?? event.agent_id ?? 'worker'
  const context = [
    `当前生效 claim：${claimsSummary(claims)}。`,
    `你是本 claim 下的 worker 子代理（agent=${agent}）：`,
    `1. 先运行 \`gh issue view <child>\` 和 \`gh issue view ${primary.issue}\`，子 issue 正文是唯一契约（候选子 issue：${children}，例如 gh issue view ${exampleChild}）。`,
    '2. 只修改子 issue "Write set" 列出的文件；需要越界就停下并在报告里说明，不要改其他 worker 的文件。',
    '3. 完成前运行子 issue "Verification" 里的全部命令，并记录真实输出。',
    '4. 完成后用 `gh issue comment <child> --body "..."` 留下证据（改动文件、验证命令与结果、假设、阻塞）。',
    '5. 绝对不要 git add / git commit / git push，不要 gh issue close 或 reopen，不要委派其他子代理。',
    `工作流文档：${WORKFLOW_DOC}`,
  ].join('\n')
  const payload = { hookSpecificOutput: { hookEventName: 'SubagentStart', additionalContext: context } }
  return { exitCode: 0, stdout: `${JSON.stringify(payload)}\n`, stderr: '' }
}

function noClaimMessage({ sessionId, toolName, classification }) {
  return [
    `当前没有生效中的 issue claim，已拦截对 ${ROOT} 的修改（${toolName}: ${classification.reason}）。`,
    '请按 docs/issue-workflow.md 操作：',
    '1. 先创建/确认父 issue 和关联子 issue（gh issue view <N> / gh issue create --parent <N>）；',
    `2. 运行：node scripts/issue.mjs claim <N> --session ${sessionId}`,
    '3. 再重试当前操作。',
    `提示：只写 ${ROOT}/tmp/ 或会话 workspace 的临时文件不受限。文档：${WORKFLOW_DOC}`,
  ].join('\n')
}

function orchestratedMessage({ claim, toolName, claims = [claim] }) {
  const children =
    Array.isArray(claim.children) && claim.children.length > 0
      ? claim.children.map((n) => `#${n}`).join(', ')
      : '子 issue'
  const example = Array.isArray(claim.children) && claim.children.length > 0 ? claim.children[0] : claim.issue
  return [
    `当前 claim 的父 issue #${claim.issue} 是 orchestrated 模式（${(claim.children ?? []).length} 个未关闭子 issue：${children}），orchestrator 不能直接改仓库源码（${toolName}）。`,
    `当前活跃 claim：${claimsSummary(claims)}。`,
    '请用 task 工具把每个子 issue 委派给 worker：agent_name 设为 "worker"，prompt 写明子 issue 编号并包含 `gh issue view <child>`，例如：',
    `  处理 #${example}：先运行 gh issue view ${example} 读需求，只改 Write set，跑 Verification，评论证据后返回报告。`,
    'orchestrator 只负责整合（git add / git commit / git push）、验证、关闭 issue 和 release；临时文件写到 tmp/。',
    `参考 ${WORKFLOW_DOC}`,
  ].join('\n')
}

function evaluateTaskGate({ claims, ownedClaim, sessionId, toolInput }) {
  const agent = String(toolInput.agent_name ?? toolInput.agent_type ?? toolInput.subagent_type ?? '')
    .trim()
    .toLowerCase()
  if (FREE_AGENTS.has(agent)) return allow()
  const prompt = typeof toolInput.prompt === 'string' ? toolInput.prompt : ''

  if (!claims || claims.length === 0) {
    return block(
      [
        `当前没有生效中的 issue claim，不能发起 task(${agent || 'worker'}) 委派。`,
        '请先运行 gh issue view <N> 确认子 issue，然后 claim：',
        `  node scripts/issue.mjs claim <N> --session ${sessionId}`,
        `参考 ${WORKFLOW_DOC}`,
      ].join('\n'),
    )
  }

  const allowed = new Set()
  if (ownedClaim) {
    allowed.add(Number(ownedClaim.issue))
    for (const child of ownedClaim.children ?? []) allowed.add(Number(child))
  } else {
    for (const claim of claims) {
      allowed.add(Number(claim.issue))
      for (const child of claim.children ?? []) allowed.add(Number(child))
    }
  }
  const primary = ownedClaim ?? claims[0]
  const example = Array.isArray(primary.children) && primary.children.length > 0 ? primary.children[0] : primary.issue
  const referenced = [...prompt.matchAll(/#(\d+)/g)].map((match) => Number(match[1]))

  if (referenced.length === 0) {
    return block(
      [
        `task(agent_name: ${agent || 'worker'}) 的 prompt 必须写明子 issue 编号（例如 #${example}）。`,
        `请先运行 gh issue view ${example} 确认子 issue，并在 prompt 里要求 worker 先 \`gh issue view ${example}\` 读需求。`,
        `当前活跃 claim：${claimsSummary(claims)}。`,
        `参考 ${WORKFLOW_DOC}`,
      ].join('\n'),
    )
  }

  const disallowed = [...new Set(referenced.filter((value) => !allowed.has(value)))]
  if (disallowed.length > 0) {
    const allowedList = [...allowed].map((value) => `#${value}`).join('、')
    const badList = disallowed.map((value) => `#${value}`).join('、')
    const scope = ownedClaim ? '当前 claim 的 issue 或其子 issue' : '当前活跃 claim 的 issue 或其子 issue'
    return block(
      [
        `task(agent_name: ${agent || 'worker'}) 的 prompt 只能引用${scope}（允许：${allowedList}），不能引用 ${badList}。`,
        `请改写 prompt，只委派允许的 issue（例如 #${example}），并要求 worker 先 \`gh issue view <child>\` 读需求。`,
        `当前活跃 claim：${claimsSummary(claims)}。`,
        `参考 ${WORKFLOW_DOC}`,
      ].join('\n'),
    )
  }
  return allow()
}

/** `PreToolUse`: gate task delegation and repository-mutating tool calls. */
export function evaluatePreToolUse(event = {}, options = {}) {
  const state = options.state ?? readState(options.statePath)
  const claims = activeClaims(state)
  const sessionId = String(event.session_id ?? 'unknown')
  const cwd = event.cwd ?? process.cwd()
  const toolName = String(event.tool_name ?? '')
    .trim()
    .toLowerCase()
  const toolInput = event.tool_input && typeof event.tool_input === 'object' ? event.tool_input : {}
  const ownedClaim = findOwnedClaim(claims, {
    sessionId,
    cwd,
    agentId: event.agent_id,
    agentType: event.agent_type,
  })

  if (toolName === 'task') return evaluateTaskGate({ claims, ownedClaim, sessionId, toolInput })
  if (!GUARDED_TOOLS.has(toolName)) return allow()

  const classification = classifyToolInput(toolName, toolInput, cwd)
  if (!classification.related || classification.mutation === 'none') return allow()

  if (claims.length === 0) {
    // Verification commands (lint/test/build/check scripts) are read-only checks and stay allowed.
    if (classification.mutation === 'verify') return allow()
    // Workflow control (node scripts/issue.mjs ...) and GitHub operations are allowed before a claim.
    if (classification.mutation === 'integration' && classification.allowPreClaim === true) return allow()
    return block(noClaimMessage({ sessionId, toolName, classification }))
  }

  if (ownedClaim && ownedClaim.mode === 'orchestrated' && classification.mutation === 'source') {
    return block(orchestratedMessage({ claim: ownedClaim, toolName, claims }))
  }
  return allow()
}

/** `PostToolUse`: record allowed repository mutations per session so Stop can nudge. */
export function evaluatePostToolUse(event = {}, options = {}) {
  try {
    const state = options.state ?? readState(options.statePath)
    const claims = activeClaims(state)
    if (claims.length === 0) return allow()
    const toolName = String(event.tool_name ?? '')
      .trim()
      .toLowerCase()
    if (!GUARDED_TOOLS.has(toolName)) return allow()
    const toolInput = event.tool_input && typeof event.tool_input === 'object' ? event.tool_input : {}
    const classification = classifyToolInput(toolName, toolInput, event.cwd ?? process.cwd())
    if (!classification.related || classification.mutation === 'none') return allow()

    const gate = evaluatePreToolUse(event, { ...options, state })
    if (gate.exitCode !== 0) return allow()

    const sessionId = String(event.session_id ?? 'unknown')
    const fresh = readState(options.statePath)
    const freshClaims = activeClaims(fresh)
    if (freshClaims.length === 0) return allow()
    const stillActive = claims.every((claim) => freshClaims.some((current) => sameClaimIdentity(current, claim)))
    if (!stillActive) return allow()
    writeState(
      {
        claims: freshClaims,
        mutations: { ...(fresh.mutations ?? {}), [sessionId]: new Date().toISOString() },
      },
      options.statePath,
    )
  } catch {
    // Fail open: a broken state file must never break the turn.
  }
  return allow()
}

function defaultGitStatus() {
  return execFileSync('git', ['-C', ROOT, 'status', '--porcelain'], {
    encoding: 'utf8',
    timeout: 1500,
    stdio: ['ignore', 'pipe', 'ignore'],
  })
}

/** `Stop`: nudge once when this session mutated the repo under an unfinished claim. */
export function evaluateStop(event = {}, options = {}) {
  if (event.stop_hook_active === true) return allow()
  let state
  try {
    state = options.state ?? readState(options.statePath)
  } catch {
    return allow()
  }
  const claims = activeClaims(state)
  if (claims.length === 0) return allow()

  const sessionId = String(event.session_id ?? 'unknown')
  const cwd = event.cwd ?? process.cwd()
  const claim = findOwnedClaim(claims, {
    sessionId,
    cwd,
    agentId: event.agent_id,
    agentType: event.agent_type,
  })
  if (!claim) return allow()

  const mutations = state.mutations ?? {}
  // Nudge only when this session recorded its own repository mutation under its claim.
  if (!mutations[sessionId]) return allow()

  let status = ''
  try {
    const provider = options.statusProvider ?? defaultGitStatus
    status = String(provider() ?? '')
  } catch {
    status = ''
  }
  const dirty = status
    .split('\n')
    .map((line) => line.trimEnd())
    .filter(Boolean)

  const lines = [
    `issue #${claim.issue}「${claim.title ?? ''}」仍处于 claim 中（mode=${claim.mode}，session=${claim.ownerSession}），本轮对仓库的修改还没有收尾。`,
  ]
  if (claims.length > 1) lines.push(`当前活跃 claim：${claimsSummary(claims)}。`)
  if (dirty.length > 0) {
    lines.push('工作区有未提交改动：')
    for (const line of dirty.slice(0, 8)) lines.push(`  ${line}`)
    if (dirty.length > 8) lines.push(`  … 还有 ${dirty.length - 8} 个文件`)
  }
  lines.push('请按以下步骤收尾：')
  lines.push('1. 核对验收标准并运行 Verification 命令；')
  lines.push(`2. git add/commit（提交信息带 "Closes #${claim.issue}" 或 "Refs #${claim.issue}"）；`)
  lines.push('3. git push；')
  lines.push(`4. gh issue close ${claim.issue} --comment "证据：..."；`)
  lines.push(`5. node scripts/issue.mjs release ${claim.issue}`)
  lines.push(`工作流文档：${WORKFLOW_DOC}`)
  return block(lines.join('\n'))
}

function normalizeEvent(event) {
  return event && typeof event === 'object' && !Array.isArray(event) ? event : {}
}

/** Dispatch a hook payload to the matching evaluator. Unknown events allow. */
export function evaluateHookEvent(rawEvent, options = {}) {
  const event = normalizeEvent(rawEvent)
  const name = String(event.hook_event_name ?? '')
  switch (name) {
    case 'SessionStart':
      return evaluateSessionStart(event, options)
    case 'UserPromptSubmit':
      return evaluateUserPromptSubmit(event, options)
    case 'SubagentStart':
      return evaluateSubagentStart(event, options)
    case 'PreToolUse':
      return evaluatePreToolUse(event, options)
    case 'PostToolUse':
      return evaluatePostToolUse(event, options)
    case 'Stop':
      return evaluateStop(event, options)
    default:
      return allow()
  }
}

function auditEnabled() {
  const value = String(process.env.ISSUE_GUARD_AUDIT ?? '')
    .trim()
    .toLowerCase()
  return value !== '' && !['0', 'false', 'off', 'no'].includes(value)
}

function firstLine(text) {
  return String(text ?? '').split(/\r?\n/)[0] ?? ''
}

function recordAudit(event, result) {
  if (!auditEnabled()) return
  try {
    const dir = (process.env.MINIMAX_HOOKS_DATA ?? '').trim() || tmpdir()
    mkdirSync(dir, { recursive: true })
    const row = {
      ts: new Date().toISOString(),
      event: String(event?.hook_event_name ?? ''),
      session_id: String(event?.session_id ?? ''),
      tool_name: String(event?.tool_name ?? ''),
      decision: result.exitCode === 2 ? 'block' : 'allow',
      reason: firstLine(result.stderr).trimEnd(),
    }
    appendFileSync(path.join(dir, 'issue-guard-audit.jsonl'), JSON.stringify(row) + '\n')
  } catch {
    // Best-effort audit logging must never break the hook.
  }
}

function main() {
  let event = null
  let parsed = false
  try {
    if (process.stdin.isTTY) return
    const raw = readFileSync(0, 'utf8')
    if (!raw.trim()) return
    event = JSON.parse(raw)
    parsed = Boolean(event && typeof event === 'object' && !Array.isArray(event))
  } catch {
    parsed = false
  }
  if (!parsed) {
    recordAudit({}, allow())
    return
  }
  let result
  try {
    result = evaluateHookEvent(event)
  } catch {
    result = allow()
  }
  recordAudit(event, result)
  if (result.stdout) process.stdout.write(result.stdout)
  if (result.stderr) process.stderr.write(result.stderr)
  process.exitCode = result.exitCode ?? 0
}

function resolveEntryUrl(argv1) {
  if (!argv1) return ''
  let resolved = path.resolve(argv1)
  try {
    resolved = realpathSync(resolved)
  } catch {
    // Fall back to the lexical path when the entry path cannot be resolved.
  }
  return pathToFileURL(resolved).href
}

const entry = resolveEntryUrl(process.argv[1])
if (import.meta.url === entry) main()
