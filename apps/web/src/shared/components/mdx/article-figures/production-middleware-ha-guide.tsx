import { FigureFrame, tr, type FigureLang } from './frame'

/**
 * Article figures for production-middleware-ha-guide.
 *
 * 1. MiddlewareHaBudgetFigure — 30-day downtime budget per availability tier, with a 60-second zoom of the 99.9% budget.
 * 2. MiddlewareHaSwitchoverFigure — 13-second switchover inside a 60-second RTO, plus reachable vs partitioned isolation paths.
 */

export function MiddlewareHaBudgetFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '停机预算',
      title: '30 天允许多久不可用：四档目标与 99.9% 的 60 秒放大',
      label:
        '30 天 43,200 分钟下 99.5%、99.9%、99.95%、99.99% 四档可用性目标的停机预算条形图，以及 99.9% 月度预算 2,592 秒中 13 秒切换占 0.5%、60 秒停机占约 2.3% 的刻度',
      caption:
        '按 30 天 43,200 分钟线性换算，99.5%、99.9%、99.95%、99.99% 分别允许 216、43.2、21.6、4.32 分钟不可用，档位每升一级，允许停机时间就急剧收缩。放大到 99.9% 的 43.2 分钟（2,592 秒）：第 7 章的 13 秒切换占约 0.5%，一次 60 秒停机占约 2.3%，余下时间还要覆盖升级、扩容与演练。',
      headerTarget: '目标 / 典型拓扑',
      headerBudget: '30 天允许停机（线性刻度，满格 216 分钟）',
      tiers: [
        { target: '99.5%', topo: '单可用区、主从', budget: '216 分钟' },
        { target: '99.9%', topo: '多可用区、自动切换', budget: '43.2 分钟' },
        { target: '99.95%', topo: '多可用区、同步复制', budget: '21.6 分钟' },
        { target: '99.99%', topo: '多区域、持续验证', budget: '4.32 分钟' },
      ],
      zoomTitle: '99.9% 月度预算 = 43.2 分钟 = 2,592 秒：放大前 60 秒',
      sw13: '13 s 切换 · 0.5%',
      out60: '60 s 停机 ≈ 2.3%',
      tick0: '0 s',
      tick13: '13 s',
      tick60: '60 s',
      zoomNote: '13 ÷ 2,592 ≈ 0.5%　·　60 ÷ 2,592 ≈ 2.3%　·　余下 2,532 秒覆盖升级、扩容与演练',
    },
    {
      kicker: 'Downtime budget',
      title: 'How long 30 days can be down: four tiers and a 60-second zoom at 99.9%',
      label:
        'Bar chart of 30-day downtime budgets for 99.5%, 99.9%, 99.95% and 99.99% availability, plus a zoomed 60-second scale showing a 13-second switchover at 0.5% and a 60-second outage at about 2.3% of the 2,592-second 99.9% budget',
      caption:
        'Over 30 days (43,200 minutes), 99.5%, 99.9%, 99.95% and 99.99% allow 216, 43.2, 21.6 and 4.32 minutes of downtime respectively; each tier up shrinks the allowed downtime sharply. Zoomed into the 99.9% budget of 43.2 minutes (2,592 seconds): the 13-second switchover in Chapter 7 takes about 0.5%, a 60-second outage takes about 2.3%, and upgrades, scaling and drills must fit in the remainder.',
      headerTarget: 'Target / typical topology',
      headerBudget: 'Allowed downtime in 30 days (linear, full bar = 216 min)',
      tiers: [
        { target: '99.5%', topo: 'Single-AZ, primary-replica', budget: '216 min' },
        { target: '99.9%', topo: 'Multi-AZ, auto switchover', budget: '43.2 min' },
        { target: '99.95%', topo: 'Multi-AZ, sync replication', budget: '21.6 min' },
        { target: '99.99%', topo: 'Multi-region', budget: '4.32 min' },
      ],
      zoomTitle: 'The 99.9% monthly budget = 43.2 min = 2,592 s: zooming into the first 60 s',
      sw13: '13 s switchover · 0.5%',
      out60: '60 s outage ≈ 2.3%',
      tick0: '0 s',
      tick13: '13 s',
      tick60: '60 s',
      zoomNote: '13 ÷ 2,592 ≈ 0.5%  ·  60 ÷ 2,592 ≈ 2.3%  ·  the remaining 2,532 s covers upgrades, scaling and drills',
    },
  )

  const minutes = [216, 43.2, 21.6, 4.32]
  const tones = ['muted', 'mint', 'amber', 'muted'] as const
  const color = {
    muted: 'var(--ni-muted)',
    mint: 'var(--ni-mint)',
    amber: 'var(--ni-amber)',
  } as const
  const barMax = 386
  const barX = 236
  const zoomX = 48
  const zoomMax = 620
  const zoomY = 272
  const x13 = zoomX + (13 / 60) * zoomMax

  return (
    <FigureFrame fig="FIG. 1.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={376}>
      <text x={20} y={32} fontSize={9.8} fill="var(--ni-muted)" className="art-fig-mono">
        {L.headerTarget}
      </text>
      <text x={barX} y={32} fontSize={9.6} fill="var(--ni-muted)" className="art-fig-mono">
        {L.headerBudget}
      </text>

      {L.tiers.map((tier, index) => {
        const y = 50 + index * 44
        const w = (minutes[index] / 216) * barMax
        const tone = tones[index]
        const accent = color[tone]
        return (
          <g key={tier.target}>
            <text x={20} y={y + 9} fontSize={11.8} fontWeight={500} fill="var(--ni-ink)">
              {tier.target}
            </text>
            <text x={20} y={y + 24} fontSize={10} fill="var(--ni-muted)">
              {tier.topo}
            </text>
            <rect
              x={barX}
              y={y}
              width={barMax}
              height={20}
              fill="var(--ni-panel-2)"
              stroke="var(--ni-line)"
              strokeOpacity={0.6}
            />
            <rect
              x={barX}
              y={y}
              width={w}
              height={20}
              fill={accent}
              fillOpacity={tone === 'mint' ? 0.36 : 0.2}
              stroke={accent}
              strokeOpacity={0.6}
            />
            <text x={barX + barMax + 14} y={y + 14} fontSize={11} fill="var(--ni-ink)" className="art-fig-mono">
              {tier.budget}
            </text>
          </g>
        )
      })}

      <rect x={20} y={222} width={860} height={138} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <text x={34} y={242} fontSize={10.5} fontWeight={500} fill="var(--ni-ink)">
        {L.zoomTitle}
      </text>

      <text x={zoomX} y={263} fontSize={10} fill="var(--ni-mint)">
        {L.sw13}
      </text>
      <text x={zoomX + zoomMax} y={263} textAnchor="end" fontSize={10} fill="var(--ni-amber)">
        {L.out60}
      </text>

      <rect x={zoomX} y={zoomY} width={zoomMax} height={24} fill="var(--ni-bg)" stroke="var(--ni-line)" />
      <rect
        x={zoomX}
        y={zoomY}
        width={x13 - zoomX}
        height={24}
        fill="var(--ni-mint)"
        fillOpacity={0.28}
        stroke="var(--ni-mint)"
        strokeOpacity={0.6}
      />
      <rect
        x={x13}
        y={zoomY}
        width={zoomX + zoomMax - x13}
        height={24}
        fill="var(--ni-amber)"
        fillOpacity={0.12}
        stroke="var(--ni-amber)"
        strokeOpacity={0.45}
      />

      {[
        { x: zoomX, label: L.tick0, anchor: 'middle' as const },
        { x: x13, label: L.tick13, anchor: 'middle' as const },
        { x: zoomX + zoomMax, label: L.tick60, anchor: 'end' as const },
      ].map((tick) => (
        <g key={tick.label}>
          <line x1={tick.x} y1={zoomY + 24} x2={tick.x} y2={zoomY + 30} stroke="var(--ni-line)" />
          <text
            x={tick.x}
            y={zoomY + 43}
            textAnchor={tick.anchor}
            fontSize={9.6}
            fill="var(--ni-muted)"
            className="art-fig-mono"
          >
            {tick.label}
          </text>
        </g>
      ))}

      <text x={34} y={340} fontSize={9.8} fill="var(--ni-muted)">
        {L.zoomNote}
      </text>
    </FigureFrame>
  )
}

export function MiddlewareHaSwitchoverFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '切换时间线',
      title: '13 秒切换放进 60 秒 RTO，以及两条隔离路径',
      label:
        '60 秒 RTO 预算条中前 13 秒为切换推演，下方按 0 到 13 秒展开检测 5 秒、仲裁 2 秒、隔离与提升 1 秒、客户端重连 5 秒四段，并对比旧主可达与不可达时的隔离路径',
      caption:
        '沿用 3.1 节参数：检测 5 秒、仲裁与选主 2 秒、隔离与提升 1 秒、客户端发现与重连 5 秒，共 13 秒，距 60 秒预算还剩 47 秒。旧主可达时先隔离再提升；旧主处于网络分区时只能依靠 quorum、租约与副本写入限制自降级，待网络恢复后补隔离。复制重建与追赶不阻塞新主接受写入，但追赶完成前发生二次故障，RPO 会更差。',
      budgetLabel: 'RTO 预算 60 s',
      budgetSub: '切换推演 13 s',
      used: '13 s',
      left: '余量 47 s',
      axis0: '0 s',
      axis5: '5 s',
      axis7: '7 s',
      axis8: '8 s',
      axis13: '13 s',
      stages: [
        { label: '01 检测', inside: '5 s · 心跳超时与失败次数', note: '' },
        { label: '02 仲裁与选主', inside: '2 s', note: '多数派同意与选主' },
        { label: '03 隔离与提升', inside: '1 s', note: '先隔离旧主，再把合格副本提升为新主' },
        { label: '04 客户端重连', inside: '5 s · 查新主并重建连接池', note: '' },
      ],
      pathATitle: '旧主可达：先隔离，再提升',
      pathALine1: '停止写服务、摘除写路由或应用网络策略',
      pathALine2: '新主接受写入前，旧主必须已经不能写',
      pathBTitle: '旧主不可达：先自降级，网络恢复后补隔离',
      pathBLine1: 'quorum 检查 · 租约超时 · 副本写入限制',
      pathBLine2: 'fencing 令牌拒绝旧主的过期写入',
      footer: '复制关系重建与追赶不阻塞新主接受写入；追赶完成前发生二次故障，RPO 会更差。',
    },
    {
      kicker: 'Switchover timeline',
      title: 'A 13-second switchover inside a 60-second RTO, with two isolation paths',
      label:
        'A 60-second RTO budget bar with the first 13 seconds expanded into detection 5 s, arbitration 2 s, isolation and promotion 1 s, and client reconnect 5 s, plus the isolation path when the old primary is reachable versus partitioned',
      caption:
        'Using the parameters from Section 3.1: detection 5 s, arbitration and leader election 2 s, isolation and promotion 1 s, and client discovery and reconnection 5 s, totaling 13 s and leaving 47 s of the 60-second RTO. When the old primary is reachable, isolate before promoting; when it sits in a network partition it can only self-degrade through quorum, leases and replica write limits, with isolation applied after the network heals. Replica rebuild and catch-up do not block new writes, but a second failure before catch-up worsens RPO.',
      budgetLabel: 'RTO budget 60 s',
      budgetSub: 'switchover 13 s',
      used: '13 s',
      left: '47 s left',
      axis0: '0 s',
      axis5: '5 s',
      axis7: '7 s',
      axis8: '8 s',
      axis13: '13 s',
      stages: [
        { label: '01 Detection', inside: '5 s · heartbeat timeout + failure count', note: '' },
        { label: '02 Arbitration', inside: '2 s', note: 'majority vote and leader election' },
        {
          label: '03 Isolate → promote',
          inside: '1 s',
          note: 'isolate old primary, promote freshest replica',
        },
        {
          label: '04 Client reconnect',
          inside: '5 s · rediscover primary + rebuild pool',
          note: '',
        },
      ],
      pathATitle: 'Old primary reachable: isolate, then promote',
      pathALine1: 'Stop writes, remove the write route, or apply a network policy',
      pathALine2: 'The old primary must be unable to write before the new one starts',
      pathBTitle: 'Unreachable: self-degrade, isolate after heal',
      pathBLine1: 'quorum check · lease timeout · replica write limit',
      pathBLine2: 'fencing tokens reject stale writes from the old primary',
      footer:
        'Rebuilding and catching up replicas does not block new writes; a second failure before catch-up worsens RPO.',
    },
  )

  const axisX0 = 174
  const axisX1 = 860
  const budgetW = axisX1 - axisX0
  const usedW = (13 / 60) * budgetW
  const zoomW = axisX1 - axisX0
  const second = zoomW / 13
  const stageX = [axisX0, axisX0 + 5 * second, axisX0 + 7 * second, axisX0 + 8 * second]
  const stageW = [5 * second, 2 * second, 1 * second, 5 * second]
  const accents = ['mint', 'mint', 'amber', 'mint'] as const
  const accentColor = {
    mint: 'var(--ni-mint)',
    amber: 'var(--ni-amber)',
  } as const

  return (
    <FigureFrame fig="FIG. 4.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={488}>
      <text x={20} y={44} fontSize={11.5} fontWeight={500} fill="var(--ni-ink)">
        {L.budgetLabel}
      </text>
      <text x={20} y={61} fontSize={9.8} fill="var(--ni-muted)">
        {L.budgetSub}
      </text>

      <rect
        x={axisX0}
        y={30}
        width={usedW}
        height={26}
        fill="var(--ni-mint)"
        fillOpacity={0.28}
        stroke="var(--ni-mint)"
        strokeOpacity={0.6}
      />
      <text
        x={axisX0 + usedW / 2}
        y={47}
        textAnchor="middle"
        fontSize={10}
        fill="var(--ni-ink)"
        className="art-fig-mono"
      >
        {L.used}
      </text>
      <rect
        x={axisX0 + usedW}
        y={30}
        width={budgetW - usedW}
        height={26}
        fill="var(--ni-panel-2)"
        stroke="var(--ni-line)"
        strokeDasharray="4 4"
        strokeOpacity={0.6}
      />
      <text x={axisX0 + usedW + (budgetW - usedW) / 2} y={47} textAnchor="middle" fontSize={10} fill="var(--ni-ink)">
        {L.left}
      </text>
      {[
        { x: axisX0, label: L.axis0, anchor: 'middle' as const },
        { x: axisX0 + usedW, label: L.axis13, anchor: 'middle' as const },
        { x: axisX1, label: '60 s', anchor: 'end' as const },
      ].map((tick) => (
        <g key={tick.x}>
          <line x1={tick.x} y1={56} x2={tick.x} y2={62} stroke="var(--ni-line)" />
          <text
            x={tick.x}
            y={76}
            textAnchor={tick.anchor}
            fontSize={9.6}
            fill="var(--ni-muted)"
            className="art-fig-mono"
          >
            {tick.label}
          </text>
        </g>
      ))}

      <line x1={20} y1={92} x2={880} y2={92} stroke="var(--ni-line-2)" />

      {L.stages.map((stage, index) => {
        const y = 112 + index * 48
        const x = stageX[index]
        const w = stageW[index]
        const accent = accentColor[accents[index]]
        return (
          <g key={stage.label}>
            <text x={20} y={y + 24} fontSize={11.2} fontWeight={500} fill="var(--ni-ink)">
              {stage.label}
            </text>
            <rect x={x} y={y} width={w} height={38} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
            <rect x={x} y={y} width={3} height={38} fill={accent} />
            <text
              x={stage.note ? x + w / 2 : x + 14}
              y={y + 24}
              textAnchor={stage.note ? 'middle' : 'start'}
              fontSize={10}
              fill="var(--ni-ink)"
              className={stage.note ? 'art-fig-mono' : undefined}
            >
              {stage.inside}
            </text>
            {stage.note ? (
              <text x={x + w + 12} y={y + 24} fontSize={10} fill="var(--ni-muted)">
                {stage.note}
              </text>
            ) : null}
          </g>
        )
      })}

      <line x1={axisX0} y1={304} x2={axisX1} y2={304} stroke="var(--ni-line)" />
      {[
        { x: stageX[0], label: L.axis0 },
        { x: stageX[1], label: L.axis5 },
        { x: stageX[2], label: L.axis7 },
        { x: stageX[3], label: L.axis8 },
        { x: axisX1, label: L.axis13 },
      ].map((tick) => (
        <g key={tick.label}>
          <line x1={tick.x} y1={304} x2={tick.x} y2={310} stroke="var(--ni-line)" />
          <text x={tick.x} y={322} textAnchor="middle" fontSize={9.6} fill="var(--ni-muted)" className="art-fig-mono">
            {tick.label}
          </text>
        </g>
      ))}

      <line x1={20} y1={338} x2={880} y2={338} stroke="var(--ni-line-2)" />

      <g>
        <rect x={20} y={352} width={420} height={88} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
        <rect x={20} y={352} width={3} height={88} fill="var(--ni-mint)" />
        <text x={34} y={374} fontSize={11.3} fontWeight={500} fill="var(--ni-ink)">
          {L.pathATitle}
        </text>
        <text x={34} y={394} fontSize={9.8} fill="var(--ni-ink)">
          {L.pathALine1}
        </text>
        <text x={34} y={412} fontSize={9.8} fill="var(--ni-muted)">
          {L.pathALine2}
        </text>
      </g>
      <g>
        <rect x={460} y={352} width={420} height={88} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
        <rect x={460} y={352} width={3} height={88} fill="var(--ni-amber)" />
        <text x={474} y={374} fontSize={11.3} fontWeight={500} fill="var(--ni-ink)">
          {L.pathBTitle}
        </text>
        <text x={474} y={394} fontSize={9.8} fill="var(--ni-ink)">
          {L.pathBLine1}
        </text>
        <text x={474} y={412} fontSize={9.8} fill="var(--ni-muted)">
          {L.pathBLine2}
        </text>
      </g>

      <text x={20} y={468} fontSize={9.8} fill="var(--ni-muted)">
        {L.footer}
      </text>
    </FigureFrame>
  )
}
