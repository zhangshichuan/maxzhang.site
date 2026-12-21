import { ArrowDefs, FIGURE_COLOR, FigureFrame, SvgArrow, tr, type FigureLang, type FigureTone } from './frame'

/**
 * Article figures for nodejs-security-guide.
 *
 * 1. NodeSecurityRequestBoundaryFigure — a refund request crossing five boundaries,
 *    with the trust level, checkpoints and blind spot of each layer.
 * 2. NodeSecurityTriageBoardFigure — three ordering tests and three disposal tiers
 *    with concrete findings and controls from Section 1.3.
 */

export function NodeSecurityRequestBoundaryFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '请求边界',
      title: '一个退款请求穿过的五道边界',
      label:
        '一个退款请求从公网到进程依次穿过网络、网关、应用、数据、进程五道边界，标出每层的信任级别、检查点与判断不了的盲区，以及越靠近数据与进程失守影响越大的方向',
      caption:
        '五道边界各自回答不同的问题：网络与网关做粗粒度限制，网关无法判断“当前用户能否退这笔订单”；应用层用严格 schema 与业务规则校验字段；数据层用参数化查询、user_id 归属过滤与行锁再挡一次；进程层决定应用被攻破后还能读什么、连哪里、启动什么。越靠近数据与进程，失守后的影响通常越大。',
      legendLeft: '越靠近数据与进程，失守后的影响通常越大',
      legendRight: '检查放在最懂业务语义的一层',
      checkLabel: '检查点',
      blindLabel: '判断不了的',
      cols: [
        {
          name: '网络',
          trust: '公网输入 · 完全不可信',
          checks: ['TLS 终止与防火墙', '只开放必要端口', '丢弃空闲与过慢连接', '限制主机与总连接数'],
          blind: ['请求内容是否恶意', '取决于后续各层'],
        },
        {
          name: '网关',
          trust: '代理后 · 只信一层',
          checks: ['限流、请求大小与超时', '鉴权初筛', 'trust proxy = 1', '多实例共享计数'],
          blind: ['无法判断“当前用户', '能否退这笔订单”'],
        },
        {
          name: '应用',
          trust: '已认证 · 业务语义',
          checks: ['路由 + Zod 校验', '拒绝未声明字段 isAdmin', '金额 ≤ 剩余可退金额', '输出编码与 DTO 映射'],
          blind: ['遗漏的归属过滤', '由数据层再挡一次'],
        },
        {
          name: '数据',
          trust: '数据行 · 按归属过滤',
          checks: ['参数化查询绑定动态值', 'WHERE 带 user_id 过滤', 'FOR UPDATE 锁订单行', '唯一约束兜底幂等键'],
          blind: ['历史数据同样可能', '含用户可控内容'],
        },
        {
          name: '进程',
          trust: '已失守 · 最小权限',
          checks: ['非 root 与最小权限', '只读根文件系统', '裁剪 Linux 能力', '出站目的地允许列表'],
          blind: ['不负责阻止入口被突破', '只回答突破后的范围'],
        },
      ],
    },
    {
      kicker: 'Request boundaries',
      title: 'Five boundaries a refund request crosses',
      label:
        'A refund request crossing five boundaries from the public network to the process layer — network, gateway, application, data, process — marking each layer’s trust level, checkpoints and blind spots, and the rising impact toward data and process',
      caption:
        'Each boundary answers a different question: network and gateway apply coarse limits, and the gateway cannot tell whether this user may refund the order; the application layer checks fields with a strict schema and business rules; the data layer blocks a second time with parameterized queries, a user_id ownership filter and a row lock; the process layer decides what a compromised process can still read, connect to and spawn. Impact after compromise usually grows toward the data and process side.',
      legendLeft: 'Impact after compromise grows toward data and process',
      legendRight: 'Put each check where business semantics live',
      checkLabel: 'CHECKPOINTS',
      blindLabel: 'BLIND SPOT',
      cols: [
        {
          name: 'Network',
          trust: 'Public input · untrusted',
          checks: [
            'TLS + firewall rules',
            'Open only needed ports',
            'Drop slow connections',
            'Limit total connections',
          ],
          blind: ['Payload intent unknown;', 'depends on later layers'],
        },
        {
          name: 'Gateway',
          trust: 'Behind one proxy hop',
          checks: ['Rate limit & timeouts', 'Initial auth screening', 'trust proxy = 1', 'Shared counter in prod'],
          blind: ['Cannot tell if this user', 'may refund the order'],
        },
        {
          name: 'Application',
          trust: 'Authenticated · business',
          checks: ['Routing + Zod checks', 'Strict schema: no extras', 'Refund ≤ remaining', 'Output encoding + DTO'],
          blind: ['A missed ownership filter', 'is blocked again at data'],
        },
        {
          name: 'Data',
          trust: 'Rows · ownership filter',
          checks: [
            'Parameterized SQL values',
            'WHERE includes user_id',
            'FOR UPDATE on order row',
            'Unique key + idempotency',
          ],
          blind: ['Stored rows may hold', 'user-controlled data'],
        },
        {
          name: 'Process',
          trust: 'Breach · least privilege',
          checks: ['Non-root, least rights', 'Read-only root fs', 'Trimmed capabilities', 'Outbound allowlist'],
          blind: ['Does not stop a breach;', 'limits reach after it'],
        },
      ],
    },
  )

  const accents: FigureTone[] = ['muted', 'mint', 'mint', 'amber', 'ink']
  const W = 164

  return (
    <FigureFrame fig="FIG. 1.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={412}>
      <ArrowDefs id="node-security-boundary" />

      {L.cols.map((col, index) => {
        const x = 16 + index * 176
        const cx = x + W / 2
        return (
          <g key={col.name}>
            <rect x={x} y={44} width={W} height={44} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
            <line x1={x} y1={44} x2={x + W} y2={44} stroke={FIGURE_COLOR[accents[index]]} strokeWidth={2} />
            <text x={x + W - 14} y={64} textAnchor="end" fontSize={9.5} fill="var(--ni-muted)" className="art-fig-mono">
              {String(index + 1).padStart(2, '0')}
            </text>
            <text x={x + 14} y={79} fontSize={13} fontWeight={500} fill="var(--ni-ink)">
              {col.name}
            </text>

            <rect x={x} y={96} width={W} height={32} fill="var(--ni-panel-2)" stroke="var(--ni-line-2)" />
            <text x={cx} y={116.5} textAnchor="middle" fontSize={10} fill="var(--ni-ink)">
              {col.trust}
            </text>

            <rect x={x} y={136} width={W} height={124} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
            <text x={x + 14} y={155} fontSize={9.5} fill="var(--ni-muted)">
              {L.checkLabel}
            </text>
            {col.checks.map((line, lineIndex) => (
              <text key={line} x={x + 14} y={175 + lineIndex * 19} fontSize={10} fill="var(--ni-ink)">
                {line}
              </text>
            ))}

            <rect
              x={x}
              y={268}
              width={W}
              height={76}
              fill="var(--ni-panel-2)"
              stroke="var(--ni-line-2)"
              strokeDasharray="3 4"
            />
            <text x={x + 14} y={287} fontSize={9.5} fill="var(--ni-muted)">
              {L.blindLabel}
            </text>
            {col.blind.map((line, lineIndex) => (
              <text key={line} x={x + 14} y={306 + lineIndex * 16} fontSize={10} fill="var(--ni-ink)">
                {line}
              </text>
            ))}
          </g>
        )
      })}

      <text x={16} y={372} fontSize={9.8} fill="var(--ni-muted)">
        {L.legendLeft}
      </text>
      <text x={884} y={372} textAnchor="end" fontSize={9.8} fill="var(--ni-muted)">
        {L.legendRight}
      </text>
      <SvgArrow id="node-security-boundary" d="M 16 388 L 880 388" tone="mint" width={1.2} />
    </FigureFrame>
  )
}

export function NodeSecurityTriageBoardFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '投入排序',
      title: '先修哪里：三道判据与三档处置',
      label:
        '安全投入排序图：先按暴露面、失守损失、利用成本三道判据排序，再列出公网可达、引入第三方代码、按已被攻破假设三档问题及处置控制项与检查信号',
      caption:
        '排序先看暴露面，再看失守后的损失，最后看利用成本：自动化扫描能发现的问题适合作为上线前清零项，需要组合条件的问题登记并设期限。公网可达的问题排在内网加固之前；第三方代码先让依赖可复现，再补安装脚本与出站限制；运行时加固放在入口控制达标之后，以已被攻破为前提限定失守后的范围。',
      gates: [
        { title: '① 暴露面', line1: '公网可达优先于内网后台', line2: '不必先进入内网即可尝试' },
        { title: '② 失守损失', line1: '读数据、动资金、换构建产物', line2: '排在对可用性影响有限之前' },
        { title: '③ 利用成本', line1: '自动扫描可发现 → 上线前清零', line2: '需组合条件 → 登记并设期限' },
      ],
      lanes: [
        {
          rank: '01 / 先修',
          name: '公网可达',
          summary: ['不必先进入内网', '优先于内网加固'],
          cards: [
            {
              title: ['输入未校验', '或类型失控'],
              control: ['先补 schema、大小限制', '与统一错误响应'],
            },
            {
              title: ['只做了登录，', '缺对象级授权'],
              control: ['查询条件加归属过滤', '与资源策略'],
            },
            {
              title: ['出站目的地', '不受控'],
              control: ['协议与主机允许列表', '逐跳检查重定向'],
            },
          ],
          note: ['先于内网加固', '越权与未校验用例', '扫描命中 → 上线前清零'],
        },
        {
          rank: '02 / 其次',
          name: '第三方代码',
          summary: ['先固定依赖树', '再补脚本与出站'],
          cards: [
            {
              title: ['锁文件缺失', '或安装会漂移'],
              control: ['固定依赖树', '改用 npm ci'],
            },
            {
              title: ['安装脚本', '默认可执行'],
              control: ['生产安装关闭脚本', '编译型依赖走允许列表'],
            },
            {
              title: ['依赖更新无审查', '也没有时限'],
              control: ['按可达性分级修复', '保留锁文件 diff'],
            },
          ],
          note: ['前置：依赖先可复现', '检查：npm ci 干净安装', '锁文件 diff 可审查'],
        },
        {
          rank: '03 / 达标后',
          name: '已被攻破假设',
          summary: ['入口控制达标后', '按数据敏感度推进'],
          cards: [
            {
              title: ['进程高权限运行', '根文件系统可写'],
              control: ['切换非 root', '只读根文件系统与裁剪能力'],
            },
            {
              title: ['密钥进入镜像', '仓库或日志'],
              control: ['迁到密钥管理或', '短期凭据 + 撤销流程'],
            },
          ],
          note: ['时机：入口控制达标后', '检查：非 root 启动', '只读根 · 出站白名单'],
        },
      ],
      footer1: '修掉其他漏洞会改变攻击链的可达性：需要组合条件才能利用的问题仍要登记并设期限。',
      footer2: '权限模型、只读文件系统、能力裁剪与出站白名单放在入口控制之后，符合投入产出顺序。',
    },
    {
      kicker: 'Triage order',
      title: 'What to fix first: three tests, three tiers',
      label:
        'Security investment ordering figure: three tests — exposure, loss after compromise, cost to exploit — followed by three tiers of findings with controls and check signals',
      caption:
        'Ordering looks at exposure first, then loss after compromise, then cost to exploit: issues an automated scanner can find are good pre-launch clear-outs, while issues that need combined conditions get logged with a deadline. Publicly reachable problems rank ahead of internal hardening; third-party code becomes reproducible before install scripts and egress rules; runtime hardening follows entry-point controls and assumes a breach to limit its scope.',
      gates: [
        { title: '1 · Exposure', line1: 'Public reach comes first', line2: 'No internal foothold needed' },
        {
          title: '2 · Loss after compromise',
          line1: 'Read data, move funds, swap builds',
          line2: 'rank ahead of uptime-only issues',
        },
        {
          title: '3 · Cost to exploit',
          line1: 'Auto-scannable → clear at launch',
          line2: 'Combined conditions → log + deadline',
        },
      ],
      lanes: [
        {
          rank: '01 / FIRST',
          name: 'Public reach',
          summary: ['No internal foothold', 'ahead of internal fixes'],
          cards: [
            {
              title: ['Unvalidated', 'input'],
              control: ['Add schemas, size limits,', 'unified error responses'],
            },
            {
              title: ['Login, no object', 'level auth'],
              control: ['Add ownership filters', 'to query conditions'],
            },
            {
              title: ['Outbound', 'uncontrolled'],
              control: ['Protocol + host allowlist,', 'check redirects hop by hop'],
            },
          ],
          note: ['Before internal fixes', 'Authz + input test cases', 'Scanner hits → pre-launch'],
        },
        {
          rank: '02 / NEXT',
          name: 'Third-party code',
          summary: ['Pin deps first', 'then scripts, egress'],
          cards: [
            {
              title: ['Lockfile missing', 'or installs drift'],
              control: ['Pin the dependency tree', 'switch to npm ci'],
            },
            {
              title: ['Install scripts run', 'by default'],
              control: ['Disable scripts in prod', 'allowlist compiled deps'],
            },
            {
              title: ['Updates unreviewed', 'and no deadlines'],
              control: ['Fix by reachability tier', 'keep lockfile diffs'],
            },
          ],
          note: ['First: reproducible deps', 'Check: clean npm ci run', 'Review lockfile diffs'],
        },
        {
          rank: '03 / AFTER',
          name: 'Assume breach',
          summary: ['After entry controls', 'by data sensitivity'],
          cards: [
            {
              title: ['High-privilege process', 'writable root fs'],
              control: ['Switch to non-root,', 'read-only root, trim caps'],
            },
            {
              title: ['Secrets in images,', 'repos or logs'],
              control: ['Move to a secret manager,', 'short-lived creds + revoke'],
            },
          ],
          note: ['After entry controls', 'Check: non-root start', 'Read-only root + egress'],
        },
      ],
      footer1:
        'Fixing other holes changes what an attack chain can reach: combined-condition issues still get logged with a deadline.',
      footer2:
        'Permission models, read-only filesystems, capability trimming and egress allowlists come after entry-point controls.',
    },
  )

  const tones: FigureTone[] = ['mint', 'amber', 'muted']
  const cardX = [172, 352, 532]
  const laneY = [106, 212, 318]

  return (
    <FigureFrame fig="FIG. 1.2" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={478}>
      <ArrowDefs id="node-security-triage" />

      {L.gates.map((gate, index) => {
        const x = 16 + index * 298
        return (
          <g key={gate.title}>
            <rect x={x} y={20} width={272} height={68} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
            <text x={x + 14} y={43} fontSize={11.5} fontWeight={500} fill="var(--ni-ink)">
              {gate.title}
            </text>
            <text x={x + 14} y={61} fontSize={9.8} fill="var(--ni-muted)">
              {gate.line1}
            </text>
            <text x={x + 14} y={77} fontSize={9.8} fill="var(--ni-muted)">
              {gate.line2}
            </text>
          </g>
        )
      })}
      <SvgArrow id="node-security-triage" d="M 292 54 L 308 54" tone="mint" width={1.2} />
      <SvgArrow id="node-security-triage" d="M 590 54 L 606 54" tone="mint" width={1.2} />

      {L.lanes.map((lane, laneIndex) => {
        const y = laneY[laneIndex]
        const accent = FIGURE_COLOR[tones[laneIndex]]
        const controlFill = tones[laneIndex] === 'muted' ? 'var(--ni-muted)' : accent
        return (
          <g key={lane.name}>
            <rect x={16} y={y} width={148} height={96} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
            <text x={30} y={y + 21} fontSize={9.5} fill={accent} className="art-fig-mono">
              {lane.rank}
            </text>
            <text x={30} y={y + 44} fontSize={13} fontWeight={500} fill="var(--ni-ink)">
              {lane.name}
            </text>
            {lane.summary.map((line, lineIndex) => (
              <text key={line} x={30} y={y + 64 + lineIndex * 16} fontSize={9.5} fill="var(--ni-muted)">
                {line}
              </text>
            ))}

            {lane.cards.map((card, cardIndex) => {
              const x = cardX[cardIndex]
              const cardY = y + 4
              return (
                <g key={card.control[0]}>
                  <rect x={x} y={cardY} width={172} height={88} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
                  {card.title.map((line, lineIndex) => (
                    <text
                      key={line}
                      x={x + 14}
                      y={cardY + 24 + lineIndex * 14}
                      fontSize={10.5}
                      fontWeight={500}
                      fill="var(--ni-ink)"
                    >
                      {line}
                    </text>
                  ))}
                  <line x1={x + 14} y1={cardY + 45} x2={x + 158} y2={cardY + 45} stroke="var(--ni-line-2)" />
                  {card.control.map((line, lineIndex) => (
                    <text key={line} x={x + 14} y={cardY + 62 + lineIndex * 15} fontSize={9.5} fill={controlFill}>
                      {line}
                    </text>
                  ))}
                </g>
              )
            })}

            <rect x={712} y={y} width={172} height={96} fill="var(--ni-panel-2)" stroke="var(--ni-line-2)" />
            {lane.note.map((line, lineIndex) => (
              <text
                key={line}
                x={726}
                y={y + 28 + lineIndex * 22}
                fontSize={9.5}
                fill={lineIndex === 0 ? 'var(--ni-ink)' : 'var(--ni-muted)'}
              >
                {line}
              </text>
            ))}
          </g>
        )
      })}

      <text x={16} y={438} fontSize={9.7} fill="var(--ni-muted)">
        {L.footer1}
      </text>
      <text x={16} y={456} fontSize={9.7} fill="var(--ni-muted)">
        {L.footer2}
      </text>
    </FigureFrame>
  )
}
