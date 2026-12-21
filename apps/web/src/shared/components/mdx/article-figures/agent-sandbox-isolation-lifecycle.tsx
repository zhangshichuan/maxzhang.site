import { ArrowDefs, FigureFrame, SvgArrow, SvgBox, tr, type FigureLang } from './frame'

/**
 * Article figures for agent-sandbox-isolation-lifecycle.
 *
 * 1. SandboxIsolationEdgesFigure — the four parallel isolation edges around the container,
 *    each with constraint, minimum implementation, failure mode and kernel mechanism (FIG. 1.1).
 * 2. SandboxDestroyLeakFigure — TTL/keep-alive timeline, three destroy triggers converging on one
 *    idempotent destroy call, reclaimed resources, leak sources and reconciliation (FIG. 3.1).
 */

export function SandboxIsolationEdgesFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '隔离边界',
      title: '四道边界围住同一容器，缺一即失效',
      label: '文件、网络、进程与凭证四个并列的隔离边界围住沙箱容器，每张卡片列出约束、最小实现、失守方式与底层机制',
      caption:
        '四道边界并列生效，没有先后顺序：文件边界用只读根文件系统、独立任务目录与 224 MiB 的 tmpfs 上限；网络边界默认拒绝出站并按任务放行，显式阻断云元数据端点；进程边界用非 root、cap_drop ALL、no-new-privileges 与 cgroups 限制；凭证边界由 API 按任务签发短期令牌并经出站代理注入。任一边界失守，其余三道都可能被绕过。',
      fileTitle: '文件边界',
      file1: '约束路径、容量与文件类型；宿主源码、密钥文件与数据库文件不进入容器',
      file2: '最小实现：独立任务目录 · 根文件系统只读 · 仅 workspace 卷与 tmpfs 可写（64 + 128 + 32 = 224 MiB）',
      file3: '失守：挂载宿主目录、无限写盘写满磁盘、符号链接与 .. 归一化绕过路径校验',
      file4: '机制：挂载命名空间、卷与 tmpfs 限额',
      procTitle: '进程边界',
      proc1: '约束特权与资源：非 root（1000:1000），显式丢弃全部能力，关闭特权模式',
      proc2: '最小实现：cap_drop ALL · no-new-privileges · 禁挂 Docker 套接字 · cgroups 限 0.5 核 / 1,536 MiB',
      proc3: '失守：特权容器、以 root 运行、挂载宿主 Docker 套接字；fork 炸弹或内存泄漏拖垮同节点',
      proc4: '机制：能力集、cgroups、seccomp/AppArmor；用户命名空间是否开启取决于运行时支持',
      credTitle: '凭证边界',
      cred: [
        '约束沙箱能代表谁行动',
        '以及权限范围',
        '最小实现：短期令牌按任务签发，',
        '绑定任务 ID、权限范围与有效期；',
        '外呼经出站代理注入请求头；',
        '离线任务尽量不注入凭证。',
        '失守：长期密钥写入环境变量，',
        '一次读取或日志输出就泄露整账号',
        '机制：API 侧签发与吊销',
      ],
      netTitle: '网络边界',
      net: [
        '约束出站域名、端口与协议',
        '以及入站端口',
        '最小实现：默认拒绝全部出站，按任务',
        '补白名单（对象存储、包管理镜像）；',
        '入站只留 API 与调试通道，经代理暴露；',
        '云实例元数据端点显式阻断。',
        '失守：默认放行、暴露调试端口、',
        '元数据端点换到宿主身份',
        '机制：网络命名空间与网络策略',
      ],
      centerTitle: '沙箱容器',
      centerSub: '任务生成的不可信代码',
      centerLead: '四边并列，不分先后',
      center1: '缺任一层，其余三层可被绕过',
      center2: '共享宿主内核；逃逸面来自特权配置、',
      center3: '危险挂载与能力滥用',
      centerMech: '底层机制：namespaces · cgroups · capabilities',
    },
    {
      kicker: 'Isolation boundaries',
      title: 'Four boundaries around one container, none optional',
      label:
        'Four parallel isolation boundaries — file, network, process and credential — around the sandbox container, each card listing constraint, minimum implementation, failure mode and underlying mechanism',
      caption:
        'All four boundaries act in parallel, in no particular order: file uses a read-only root, an independent task directory and a 224 MiB tmpfs cap; network denies outbound by default, allows per task and explicitly blocks cloud metadata endpoints; process runs non-root with cap_drop ALL, no-new-privileges and cgroups limits; credential has the API issue short-lived per-task tokens and inject them through an egress proxy. If any single boundary fails, the other three can be bypassed.',
      fileTitle: 'File boundary',
      file1: 'Constrains paths, capacity, file types; host source, keys and databases stay out',
      file2: 'Min: own task dir · read-only root · writable workspace + tmpfs (64+128+32 = 224 MiB)',
      file3: 'Fails via host mounts, unbounded disk writes, symlink and .. path escapes',
      file4: 'Mechanism: mount namespaces, volume and tmpfs limits',
      procTitle: 'Process boundary',
      proc1: 'Constrains privileges: non-root 1000:1000, all capabilities dropped, no privileged mode',
      proc2: 'Min: cap_drop ALL · no-new-privileges · no Docker socket · cgroups 0.5 CPU / 1,536 MiB',
      proc3: 'Fails via privileged containers, root, a mounted Docker socket; fork bombs or leaks starve neighbours',
      proc4: 'Mechanism: capabilities, cgroups, seccomp/AppArmor; user namespaces depend on runtime support',
      credTitle: 'Credential boundary',
      cred: [
        'Constrains whom the sandbox can act for,',
        'and the scope of that identity',
        'Min: short-lived tokens issued per task,',
        'bound to task ID, scope and expiry;',
        'egress calls carry headers via a proxy;',
        'offline tasks get no credentials at all.',
        'Fails via long-lived keys in env vars:',
        'one log line leaks the whole account.',
        'Mechanism: API issues and revokes them',
      ],
      netTitle: 'Network boundary',
      net: [
        'Constrains outbound domains, ports and',
        'protocols, plus inbound ports',
        'Min: deny all outbound by default, then',
        'allow per task (storage, mirrors);',
        'inbound: only API + debug via a proxy;',
        'block cloud metadata endpoints explicitly.',
        'Fails via allow-by-default, exposed debug',
        'ports; metadata trades for host identity.',
        'Mechanism: network namespaces + policy',
      ],
      centerTitle: 'Sandbox container',
      centerSub: 'untrusted code from the task',
      centerLead: 'Four parallel edges, no order',
      center1: 'drop one: the other three can be bypassed',
      center2: 'Shared kernel; escapes come from privileged',
      center3: 'config, dangerous mounts, capability abuse',
      centerMech: 'mechanisms: namespaces · cgroups · capabilities',
    },
  )

  const lineColor = (index: number) => {
    if (index < 2) return 'var(--ni-ink)'
    if (index < 6) return 'var(--ni-muted)'
    if (index < 8) return 'var(--ni-amber)'
    return 'var(--ni-muted)'
  }

  const sideCard = (x: number, width: number, title: string, lines: string[], key: string) => (
    <g key={key}>
      <rect x={x} y={132} width={width} height={202} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <text x={x + 14} y={154} fontSize={11.8} fontWeight={500} fill="var(--ni-ink)">
        {title}
      </text>
      {lines.map((line, index) => (
        <text key={line} x={x + 14} y={176 + index * 17} fontSize={9.6} fill={lineColor(index)}>
          {line}
        </text>
      ))}
    </g>
  )

  return (
    <FigureFrame fig="FIG. 1.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={478}>
      <ArrowDefs id="sandbox-isolation" />

      <rect x={150} y={20} width={600} height={100} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <text x={164} y={42} fontSize={11.8} fontWeight={500} fill="var(--ni-ink)">
        {L.fileTitle}
      </text>
      {[L.file1, L.file2, L.file3, L.file4].map((line, index) => (
        <text
          key={line}
          x={164}
          y={60 + index * 15}
          fontSize={9.6}
          fill={index === 0 ? 'var(--ni-ink)' : index === 2 ? 'var(--ni-amber)' : 'var(--ni-muted)'}
        >
          {line}
        </text>
      ))}

      <rect x={150} y={358} width={600} height={100} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <text x={164} y={380} fontSize={11.8} fontWeight={500} fill="var(--ni-ink)">
        {L.procTitle}
      </text>
      {[L.proc1, L.proc2, L.proc3, L.proc4].map((line, index) => (
        <text
          key={line}
          x={164}
          y={398 + index * 15}
          fontSize={9.6}
          fill={index === 0 ? 'var(--ni-ink)' : index === 2 ? 'var(--ni-amber)' : 'var(--ni-muted)'}
        >
          {line}
        </text>
      ))}

      {sideCard(20, 256, L.credTitle, L.cred, 'cred')}
      {sideCard(624, 258, L.netTitle, L.net, 'net')}

      <rect
        x={296}
        y={144}
        width={308}
        height={190}
        fill="var(--ni-panel-2)"
        stroke="var(--ni-mint)"
        strokeOpacity={0.6}
        strokeWidth={1.1}
      />
      <text x={450} y={174} textAnchor="middle" fontSize={13} fontWeight={600} fill="var(--ni-ink)">
        {L.centerTitle}
      </text>
      <text x={450} y={192} textAnchor="middle" fontSize={10} fill="var(--ni-muted)">
        {L.centerSub}
      </text>
      <line x1={324} y1={206} x2={576} y2={206} stroke="var(--ni-line-2)" />
      <text x={450} y={230} textAnchor="middle" fontSize={10.5} fontWeight={500} fill="var(--ni-mint)">
        {L.centerLead}
      </text>
      <text x={450} y={250} textAnchor="middle" fontSize={9.7} fill="var(--ni-muted)">
        {L.center1}
      </text>
      <text x={450} y={270} textAnchor="middle" fontSize={9.6} fill="var(--ni-muted)">
        {L.center2}
      </text>
      <text x={450} y={285} textAnchor="middle" fontSize={9.6} fill="var(--ni-muted)">
        {L.center3}
      </text>
      <text x={450} y={310} textAnchor="middle" fontSize={9.5} fill="var(--ni-muted)">
        {L.centerMech}
      </text>

      <SvgArrow id="sandbox-isolation" d="M 370 120 L 370 142" tone="muted" />
      <SvgArrow id="sandbox-isolation" d="M 530 120 L 530 142" tone="muted" />
      <SvgArrow id="sandbox-isolation" d="M 370 358 L 370 336" tone="muted" />
      <SvgArrow id="sandbox-isolation" d="M 530 358 L 530 336" tone="muted" />
      <SvgArrow id="sandbox-isolation" d="M 276 196 L 294 196" tone="muted" />
      <SvgArrow id="sandbox-isolation" d="M 276 280 L 294 280" tone="muted" />
      <SvgArrow id="sandbox-isolation" d="M 624 196 L 606 196" tone="muted" />
      <SvgArrow id="sandbox-isolation" d="M 624 280 L 606 280" tone="muted" />
    </FigureFrame>
  )
}

export function SandboxDestroyLeakFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '销毁与泄漏',
      title: '保活有上限，销毁要幂等，泄漏靠对账兜底',
      label:
        'TTL 与保活时间线、三种销毁触发汇聚到同一个幂等销毁接口并回收七类资源，以及两类泄漏来源与按标签和任务 ID 的定期对账',
      caption:
        '上半部分把保活规则画在时间轴上：闲置沙箱在基础 TTL 10 分钟后回收；活跃沙箱每次调用把到期时间设为最近活跃加 5 分钟与原到期的较大值，且不超过创建后 60 分钟。下半部分给出三种销毁触发（任务完成先同步产物、任务取消先终止进程组、TTL 到期先查活跃与保活）汇聚到同一个幂等销毁接口，回收容器、网络端点、临时卷、任务目录、浏览器进程、VNC 端口、会话记录与等待中的请求；漏掉的容器由对账任务按标签与任务 ID 找出并清理。',
      s1: '01 TTL 与保活（分钟）',
      idle: '闲置沙箱',
      idleNote: '10 分钟到期 → 空置环境直接回收',
      active: '活跃沙箱',
      activeNote: '调用续期',
      capText: '创建后 60 分钟总寿命上限',
      formula: '每次调用：到期 = max(最近活跃 + 5 分钟, 原到期)，不超过创建后 60 分钟',
      base10: '基础 10',
      worked:
        '算例：100 任务/日 × 12 分钟，立即销毁 1,200 沙箱分钟/日（均值 0.83 个并发）；统一保留 60 分钟为 6,000（5 倍，均值 4.17 个）。',
      s2: '02 销毁触发与回收',
      t1: '任务完成',
      t1a: '先同步 output 到对象存储，',
      t1b: '校验数量与大小',
      t2: '任务取消',
      t2a: '先终止运行中的进程组，',
      t2b: '关闭长连接，再销毁',
      t3: 'TTL 到期',
      t3a: '先查活跃任务与保活记录；',
      t3b: '空置环境直接回收',
      destroyTitle: '幂等销毁接口',
      destroySig: 'destroy(sandboxId)',
      destroy1: '重复调用返回成功',
      destroy2: '容器已被手动删除时',
      destroy3: '只清数据库记录与残留资源',
      resTitle: '同一次销毁要回收的关联资源',
      res1: '容器 · 网络端点 · 临时卷与任务目录',
      res2: '浏览器进程 · VNC 端口 · 会话记录',
      res3: '等待中的请求',
      s3: '03 泄漏与对账',
      leakTitle: '泄漏从哪里来',
      leak1: '① 创建成功但记录丢失：容器在跑，数据库没有 ID，任务结束无人销毁',
      leak2: '② 销毁部分失败，状态却已写成「已销毁」，容器保留下来',
      leak3: '两种泄漏都表现为运行时与数据库记录对不上。',
      recTitle: '定期对账：运行时 ↔ 数据库（标签 + 任务 ID）',
      rec1: '孤儿容器（有容器无记录）→ 清理；缺失容器（有记录无容器）→ 修正记录',
      rec2: '状态不一致项 → 修正记录；端口与租约表同样对账',
      rec3: '对账补齐差异，清理不依赖人是否记得。',
    },
    {
      kicker: 'Destroy & leaks',
      title: 'Capped keep-alive, idempotent destroy, leaks caught by reconciliation',
      label:
        'TTL and keep-alive timeline, three destroy triggers converging on one idempotent destroy call that reclaims seven resource classes, and two leak sources caught by label and task-ID reconciliation',
      caption:
        'The timeline at the top draws the keep-alive rule: an idle sandbox is reclaimed 10 minutes after creation; an active sandbox sets expiry on every call to the later of last activity + 5 minutes and the current expiry, never past 60 minutes from creation. Below, three destroy triggers (completion syncs artifacts first, cancellation kills the process group first, TTL checks active tasks and keep-alive first) converge on one idempotent destroy interface that reclaims the container, network endpoint, temp volume, task directory, browser process, VNC port, session record and pending requests; containers that escape are found by the reconciliation task using labels and task IDs.',
      s1: '01 TTL & KEEP-ALIVE (MIN)',
      idle: 'Idle sandbox',
      idleNote: 'expires at base TTL 10 min → idle reclaimed',
      active: 'Active sandbox',
      activeNote: 'renewed by calls',
      capText: '60 min total lifetime cap from creation',
      formula: 'each call: expiry = max(last active + 5 min, current expiry), capped at 60 min',
      base10: 'base 10',
      worked:
        'Worked example: 100 tasks/day × 12 min; destroy on completion = 1,200 sandbox-min/day (0.83 avg); 60-min retention = 6,000 (5×, 4.17 avg).',
      s2: '02 DESTROY TRIGGERS & RECLAIM',
      t1: 'Task completes',
      t1a: 'sync output to object store,',
      t1b: 'verify count and size',
      t2: 'Task canceled',
      t2a: 'kill the running process group,',
      t2b: 'close long connections first',
      t3: 'TTL expires',
      t3a: 'check active task + keep-alive first;',
      t3b: 'reclaim idle sandboxes',
      destroyTitle: 'Idempotent destroy API',
      destroySig: 'destroy(sandboxId)',
      destroy1: 'repeated calls return success',
      destroy2: 'container already gone:',
      destroy3: 'clean DB rows + leftover state',
      resTitle: 'Resources one destroy call must reclaim',
      res1: 'container · network endpoint · temp volume · task dir',
      res2: 'browser process · VNC port · session record',
      res3: 'pending requests',
      s3: '03 LEAKS & RECONCILIATION',
      leakTitle: 'Where leaks come from',
      leak1: '1. Created but record lost: box runs, no DB id, nobody destroys it',
      leak2: '2. Destroy partly fails but state is written as destroyed',
      leak3: 'Both show up as runtime containers that disagree with DB rows.',
      recTitle: 'Reconciliation: runtime ↔ DB (label + task ID)',
      rec1: 'Orphan (runtime only) → clean up; missing (DB only) → fix record',
      rec2: 'Status mismatch → fix record; port and lease tables are reconciled too',
      rec3: 'Reconciliation closes the gap; cleanup never relies on memory.',
    },
  )

  const triggers = [
    { y: 240, title: L.t1, a: L.t1a, b: L.t1b, arrow: 'M 252 270 L 274 270 L 274 314 L 296 314' },
    { y: 308, title: L.t2, a: L.t2a, b: L.t2b, arrow: 'M 252 338 L 296 338' },
    { y: 376, title: L.t3, a: L.t3a, b: L.t3b, arrow: 'M 252 406 L 274 406 L 274 360 L 296 360' },
  ]

  return (
    <FigureFrame fig="FIG. 3.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={570}>
      <ArrowDefs id="sandbox-destroy" />

      <text x={20} y={32} fontSize={9.6} fill="var(--ni-mint)" className="art-fig-mono">
        {L.s1}
      </text>
      <line x1={120} y1={52} x2={856} y2={52} stroke="var(--ni-line-2)" />
      {[0, 1, 2, 3, 4, 5, 6].map((index) => (
        <g key={index}>
          <line x1={120 + index * 120} y1={48} x2={120 + index * 120} y2={56} stroke="var(--ni-line-2)" />
          <text
            x={120 + index * 120}
            y={66}
            textAnchor="middle"
            fontSize={9.5}
            fill="var(--ni-muted)"
            className="art-fig-mono"
          >
            {index * 10}
          </text>
        </g>
      ))}

      <text x={20} y={93} fontSize={10.2} fill="var(--ni-ink)">
        {L.idle}
      </text>
      <rect
        x={120}
        y={78}
        width={120}
        height={22}
        fill="var(--ni-mint)"
        fillOpacity={0.16}
        stroke="var(--ni-mint)"
        strokeOpacity={0.6}
      />
      <text x={250} y={93} fontSize={9.6} fill="var(--ni-muted)">
        {L.idleNote}
      </text>

      <text x={20} y={144} fontSize={10.2} fill="var(--ni-ink)">
        {L.active}
      </text>
      <text x={20} y={158} fontSize={9.4} fill="var(--ni-muted)">
        {L.activeNote}
      </text>

      {[6, 11, 16].map((minute) => {
        const x = 120 + minute * 12
        return (
          <g key={minute}>
            <line x1={x} y1={136} x2={x} y2={128} stroke="var(--ni-mint)" strokeOpacity={0.6} />
            <circle cx={x} cy={136} r={2.4} fill="var(--ni-mint)" />
            <text x={x} y={121} textAnchor="middle" fontSize={9.5} fill="var(--ni-muted)" className="art-fig-mono">
              {`t=${minute}`}
            </text>
          </g>
        )
      })}

      <rect
        x={120}
        y={136}
        width={720}
        height={22}
        fill="var(--ni-amber)"
        fillOpacity={0.12}
        stroke="var(--ni-amber)"
        strokeOpacity={0.6}
      />
      <text x={132} y={151} fontSize={9.6} fill="var(--ni-ink)">
        {L.capText}
      </text>
      <text x={336} y={121} fontSize={9.5} fill="var(--ni-muted)">
        {L.formula}
      </text>
      <line x1={240} y1={158} x2={240} y2={166} stroke="var(--ni-line)" />
      <text x={240} y={179} textAnchor="middle" fontSize={9.5} fill="var(--ni-muted)">
        {L.base10}
      </text>

      <text x={20} y={200} fontSize={9.5} fill="var(--ni-muted)">
        {L.worked}
      </text>

      <text x={20} y={228} fontSize={9.6} fill="var(--ni-mint)" className="art-fig-mono">
        {L.s2}
      </text>

      {triggers.map((trigger) => (
        <g key={trigger.title}>
          <SvgBox
            x={20}
            y={trigger.y}
            w={232}
            h={60}
            fill="var(--ni-panel-2)"
            lines={[
              { text: trigger.title, size: 10.8 },
              { text: trigger.a, size: 9.4, fill: 'var(--ni-muted)' },
              { text: trigger.b, size: 9.4, fill: 'var(--ni-muted)' },
            ]}
          />
          <SvgArrow id="sandbox-destroy" d={trigger.arrow} tone="muted" />
        </g>
      ))}

      <SvgBox
        x={300}
        y={290}
        w={210}
        h={96}
        fill="var(--ni-panel-2)"
        stroke="var(--ni-mint)"
        lines={[
          { text: L.destroyTitle, size: 11.5, fill: 'var(--ni-ink)' },
          { text: L.destroySig, size: 9.5, mono: true, fill: 'var(--ni-mint)' },
          { text: L.destroy1, size: 9.4, fill: 'var(--ni-muted)' },
          { text: L.destroy2, size: 9.4, fill: 'var(--ni-muted)' },
          { text: L.destroy3, size: 9.4, fill: 'var(--ni-muted)' },
        ]}
      />
      <SvgArrow id="sandbox-destroy" d="M 510 338 L 552 338" tone="mint" />
      <SvgBox
        x={556}
        y={294}
        w={326}
        h={86}
        fill="var(--ni-panel-2)"
        lines={[
          { text: L.resTitle, size: 11.2 },
          { text: L.res1, size: 9.4, fill: 'var(--ni-muted)' },
          { text: L.res2, size: 9.4, fill: 'var(--ni-muted)' },
          { text: L.res3, size: 9.4, fill: 'var(--ni-muted)' },
        ]}
      />

      <text x={20} y={458} fontSize={9.6} fill="var(--ni-mint)" className="art-fig-mono">
        {L.s3}
      </text>

      <rect x={20} y={470} width={410} height={80} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <text x={34} y={490} fontSize={10.8} fontWeight={500} fill="var(--ni-ink)">
        {L.leakTitle}
      </text>
      {[L.leak1, L.leak2, L.leak3].map((line, index) => (
        <text key={line} x={34} y={508 + index * 14} fontSize={9.4} fill="var(--ni-muted)">
          {line}
        </text>
      ))}

      <rect x={454} y={470} width={428} height={80} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <text x={468} y={490} fontSize={10.8} fontWeight={500} fill="var(--ni-ink)">
        {L.recTitle}
      </text>
      {[L.rec1, L.rec2, L.rec3].map((line, index) => (
        <text key={line} x={468} y={508 + index * 14} fontSize={9.4} fill="var(--ni-muted)">
          {line}
        </text>
      ))}
    </FigureFrame>
  )
}
