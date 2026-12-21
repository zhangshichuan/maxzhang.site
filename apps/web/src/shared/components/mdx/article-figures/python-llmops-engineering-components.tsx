import { ArrowDefs, FigureFrame, SvgArrow, tr, type FigureLang } from './frame'

/**
 * Article figures for python-llmops-engineering-components.
 *
 * 1. PyLlmopsRepoBoundaryFigure — repository directory map with import, data, and test boundaries.
 * 2. PyLlmopsCheckpointPipelineFigure — six-step batch evaluation pipeline with on-disk artifacts and resume points.
 */

export function PyLlmopsRepoBoundaryFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '目录边界',
      title: '仓库布局与导入边界：tasks/ 可以导入 src/，反过来不行',
      label:
        'Python LLM 仓库布局图：tasks/ 入口导入 src/ 应用层，src/ 不反向导入 tasks/，包含配置模型、客户端封装与判定函数；configs/ 放各环境配置，data/ 只放清单与说明，tests/ 导入 src/ 且不连数据库；右侧列出依赖方向、数据边界、测试边界与一分钟定位路径',
      caption:
        '目录结构反映运行边界：tasks/ 存放入口、调度与断点恢复，src/ 承载配置模型、客户端封装与评测逻辑，configs/ 按环境分文件，data/ 只保留清单与说明，数据文件放在对象存储或 gitignore 路径。任务入口导入应用层，应用层不反向导入任务层，导入不读取环境变量或建立连接；tests/ 直接导入应用层逻辑，不连数据库，也不解析命令行参数。',
      rootTitle: '仓库根目录',
      tasksTitle: 'tasks/',
      tasksNote: '可执行入口 · 调度 · 断点恢复',
      allow: '允许导入',
      forbid: '✕ 不反向导入',
      srcTitle: 'src/',
      srcNote: '应用层：配置模型 · 客户端封装 · 评测逻辑',
      chips: ['配置模型', '客户端封装', '判定函数'],
      configsTitle: 'configs/',
      configsNote: '各环境配置',
      dataTitle: 'data/',
      dataNote: '只放清单与说明',
      testsTitle: 'tests/',
      testsNote: '导入 src/，不连数据库、不访问网络',
      cards: [
        {
          title: '依赖方向',
          lines: [
            'tasks/ → src/ 允许；应用层不反向导入',
            '导入模块不读取环境变量、不建立连接',
            '配置对象与客户端由任务入口注入',
          ],
          tone: 'mint' as const,
        },
        {
          title: '数据边界',
          lines: ['data/ 只放清单与说明', '数据文件放对象存储或 gitignore 路径'],
          tone: 'amber' as const,
        },
        {
          title: '测试边界',
          lines: ['tests/ 直接导入配置模型、客户端封装', '与判定函数，不连数据库，也不解析', '命令行参数'],
          tone: 'mint' as const,
        },
        {
          title: '一分钟定位',
          lines: ['解释器 → 依赖 → 配置 → 客户端 → 任务入口', '故障时一分钟内定位到每一层的负责文件'],
          tone: 'muted' as const,
        },
      ],
    },
    {
      kicker: 'Directory boundaries',
      title: 'Repo layout and import boundary: tasks/ may import src/, not the reverse',
      label:
        'Python LLM repository layout: tasks/ entry points import the src/ application layer, which never imports tasks/ and holds config models, the client wrapper and scoring functions; configs/ stores per-environment config, data/ holds manifests only, and tests/ imports src/ without a database; the right panel lists dependency, data and test boundaries plus the one-minute locate path',
      caption:
        'The directory structure reflects runtime boundaries: tasks/ holds entry points, scheduling and checkpoint recovery; src/ carries config models, the client wrapper and evaluation logic; configs/ splits per-environment config; data/ keeps manifests and notes only, with data files in object storage or a gitignored path. Task entry points import the application layer, which never imports back, and imports neither read environment variables nor open connections; tests/ imports application-layer logic directly without a database or CLI parsing.',
      rootTitle: 'Repository root',
      tasksTitle: 'tasks/',
      tasksNote: 'entry points · scheduling · checkpoints',
      allow: 'imports allowed',
      forbid: '✕ no reverse import',
      srcTitle: 'src/',
      srcNote: 'application: config models · client wrapper · scoring',
      chips: ['Config models', 'Client wrapper', 'Scoring functions'],
      configsTitle: 'configs/',
      configsNote: 'per-env config',
      dataTitle: 'data/',
      dataNote: 'manifests only',
      testsTitle: 'tests/',
      testsNote: 'imports src/ · no DB · no network',
      cards: [
        {
          title: 'Import direction',
          lines: [
            'tasks/ → src/ allowed; never src/ → tasks/',
            'imports neither read env vars nor open sockets',
            'entry injects the config object and client',
          ],
          tone: 'mint' as const,
        },
        {
          title: 'Data boundary',
          lines: ['data/ keeps manifests and notes only', 'data files live in object storage or gitignored paths'],
          tone: 'amber' as const,
        },
        {
          title: 'Test boundary',
          lines: [
            'tests/ imports config models, client wrapper',
            'and scoring functions with no database',
            'and no CLI argument parsing',
          ],
          tone: 'mint' as const,
        },
        {
          title: 'One-minute locate',
          lines: [
            'interpreter → deps → config → client → task entry',
            'locate each layer’s owning file within a minute',
          ],
          tone: 'muted' as const,
        },
      ],
    },
  )

  const cardTone = {
    mint: 'var(--ni-mint)',
    amber: 'var(--ni-amber)',
    muted: 'var(--ni-muted)',
  } as const
  const cardY = [44, 144, 234, 338]
  const cardH = [90, 80, 94, 82]
  const chipX = [50, 187, 324]

  return (
    <FigureFrame fig="FIG. 1.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={444}>
      <ArrowDefs id="pyl-repo" />

      <rect x={20} y={44} width={470} height={384} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <text x={36} y={68} fontSize={10.2} fill="var(--ni-muted)" className="art-fig-mono">
        {L.rootTitle}
      </text>

      <rect x={36} y={82} width={438} height={58} fill="var(--ni-bg)" stroke="var(--ni-line)" />
      <rect x={36} y={82} width={3} height={58} fill="var(--ni-amber)" />
      <text x={48} y={104} fontSize={12} fontWeight={500} fill="var(--ni-ink)" className="art-fig-mono">
        {L.tasksTitle}
      </text>
      <text x={48} y={124} fontSize={9.8} fill="var(--ni-muted)">
        {L.tasksNote}
      </text>

      <SvgArrow id="pyl-repo" d="M 380 142 L 380 170" tone="mint" width={1.2} />
      <text x={370} y={161} textAnchor="end" fontSize={9.8} fill="var(--ni-mint)">
        {L.allow}
      </text>
      <SvgArrow id="pyl-repo" d="M 92 172 L 92 144" tone="red" width={1.2} dashed />
      <text x={104} y={161} fontSize={9.8} fill="var(--ni-red)">
        {L.forbid}
      </text>

      <rect x={36} y={174} width={438} height={110} fill="var(--ni-bg)" stroke="var(--ni-line)" />
      <rect x={36} y={174} width={3} height={110} fill="var(--ni-mint)" />
      <text x={48} y={196} fontSize={12} fontWeight={500} fill="var(--ni-ink)" className="art-fig-mono">
        {L.srcTitle}
      </text>
      <text x={48} y={214} fontSize={9.6} fill="var(--ni-muted)">
        {L.srcNote}
      </text>
      {L.chips.map((chip, index) => (
        <g key={chip}>
          <rect x={chipX[index]} y={228} width={128} height={40} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
          <text x={chipX[index] + 64} y={253} textAnchor="middle" fontSize={10} fill="var(--ni-ink)">
            {chip}
          </text>
        </g>
      ))}

      <rect x={36} y={298} width={212} height={56} fill="var(--ni-bg)" stroke="var(--ni-line)" />
      <text x={48} y={320} fontSize={11.5} fontWeight={500} fill="var(--ni-ink)" className="art-fig-mono">
        {L.configsTitle}
      </text>
      <text x={48} y={340} fontSize={9.8} fill="var(--ni-muted)">
        {L.configsNote}
      </text>

      <rect x={262} y={298} width={212} height={56} fill="var(--ni-bg)" stroke="var(--ni-line)" />
      <text x={274} y={320} fontSize={11.5} fontWeight={500} fill="var(--ni-ink)" className="art-fig-mono">
        {L.dataTitle}
      </text>
      <text x={274} y={340} fontSize={9.8} fill="var(--ni-muted)">
        {L.dataNote}
      </text>

      <rect x={36} y={366} width={438} height={44} fill="var(--ni-bg)" stroke="var(--ni-line)" />
      <text x={48} y={393} fontSize={11.5} fontWeight={500} fill="var(--ni-ink)" className="art-fig-mono">
        {L.testsTitle}
      </text>
      <text x={132} y={393} fontSize={9.8} fill="var(--ni-muted)">
        {L.testsNote}
      </text>

      {L.cards.map((card, index) => {
        const y = cardY[index]
        const accent = cardTone[card.tone]
        return (
          <g key={card.title}>
            <rect x={508} y={y} width={372} height={cardH[index]} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
            <rect x={508} y={y} width={3} height={cardH[index]} fill={accent} />
            <text x={524} y={y + 22} fontSize={11.2} fontWeight={500} fill="var(--ni-ink)">
              {card.title}
            </text>
            {card.lines.map((line, lineIndex) => (
              <text key={line} x={524} y={y + 42 + lineIndex * 15} fontSize={9.8} fill="var(--ni-muted)">
                {line}
              </text>
            ))}
          </g>
        )
      })}
    </FigureFrame>
  )
}

export function PyLlmopsCheckpointPipelineFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '单脚本流水线',
      title: '六步批量评测：每一步靠落盘产物衔接，失败从检查点续跑',
      label:
        '六步批量评测流水线：加载、校验、调用、判定、聚合、发布，每一步下方标出落盘产物，并标出调用、判定、发布失败后从哪个产物续跑；下方对比单脚本足够与引入任务图的四个信号',
      caption:
        '六个步骤写在一个脚本里，靠落盘产物衔接，不把阶段输出塞进全局变量：校验产出带哈希的记录，调用写逐样本原始输出，判定写带理由的判定结果，聚合生成指标 JSON，发布从同一份结果生成 JSON 与 Markdown 报告。调用失败只补未完成样本，判定失败不必重新调用模型，发布失败不必重新判定；检查点携带数据集哈希、提示版本、模型快照与评判版本，任一变化都不复用旧结果。出现共享中间产物的多条流水线、跨团队调度或人工恢复不可靠时，再换任务图。',
      stages: [
        { no: '01', title: '加载', note: '读取 JSONL 与清单' },
        { no: '02', title: '校验', note: '行数 / 哈希 / schema' },
        { no: '03', title: '调用', note: '并发 / 重试 / 幂等' },
        { no: '04', title: '判定', note: '规则先行，语义判定' },
        { no: '05', title: '聚合', note: '总分与分层统计' },
        { no: '06', title: '发布', note: 'JSON 与 Markdown 报告' },
      ],
      artifacts: [
        '输入：JSONL + manifest',
        '校验记录 + 哈希',
        '逐样本原始输出',
        '判定结果 + 理由',
        '指标 JSON',
        '报告 JSON + Markdown',
      ],
      diskLabel: '→ 落盘',
      resumeTitle: '失败后从哪里续跑',
      resumes: [
        {
          at: '调用失败',
          lines: ['保留已成功样本结果，', '重启只补未完成样本'],
        },
        {
          at: '判定失败',
          lines: ['重读逐样本原始输出，', '不再调用模型'],
        },
        {
          at: '发布失败',
          lines: ['重读指标 JSON 与判定结果，', '不再重新判定'],
        },
      ],
      cpNote: '检查点携带数据集哈希、提示版本、模型快照与评判版本；任一版本变化，旧结果不可复用。',
      scriptTitle: '单脚本足够',
      scriptLines: [
        'tasks/eval.py + Makefile 或 shell 脚本；',
        '每步可单独重跑与小批量验证',
        '引擎的部署、升级与界面维护成本往往高于收益',
      ],
      graphTitle: '出现这些信号再上任务图',
      signals: ['超过两三条流水线共享中间产物', '需要跨团队定时调度', '需要可视化运行记录与审计', '人工恢复已不可靠'],
    },
    {
      kicker: 'Single-script pipeline',
      title: 'Six-step batch evaluation: on-disk artifacts between steps, resume from checkpoints',
      label:
        'Six-step batch evaluation pipeline—load, verify, call, judge, aggregate, publish—with the on-disk artifact under each step and where calling, judging and publishing resume after failure; below, when a single script suffices versus four signals to adopt a task graph',
      caption:
        'The six steps live in one script and connect through on-disk artifacts rather than global variables: verification produces a hashed record, calling writes per-sample raw output, judging writes results with rationale, aggregation builds metrics JSON, and publishing generates JSON and Markdown reports from the same results. A calling failure resumes only unfinished samples, a judging failure never calls the model again, and a publishing failure never re-judges; checkpoints carry the dataset hash, prompt version, model snapshot and judge version, and any change prevents reuse. Move to a task graph when several pipelines share artifacts, cross-team schedules appear, or manual recovery stops being reliable.',
      stages: [
        { no: '01', title: 'Load', note: 'read JSONL and manifest' },
        { no: '02', title: 'Verify', note: 'line count / hash / schema' },
        { no: '03', title: 'Call', note: 'concurrency / retry / idempotency' },
        { no: '04', title: 'Judge', note: 'rules first, then semantic judging' },
        { no: '05', title: 'Aggregate', note: 'overall and stratified statistics' },
        { no: '06', title: 'Publish', note: 'JSON and Markdown reports' },
      ],
      artifacts: [
        'input: JSONL + manifest',
        'verification record + hash',
        'per-sample raw output',
        'judging result + rationale',
        'metrics JSON',
        'report JSON + Markdown',
      ],
      diskLabel: '→ disk',
      resumeTitle: 'Where a retry resumes after failure',
      resumes: [
        {
          at: 'Call fails',
          lines: ['keep finished sample results;', 'restart only unfinished samples'],
        },
        {
          at: 'Judge fails',
          lines: ['re-read raw outputs from calling;', 'no model call again'],
        },
        {
          at: 'Publish fails',
          lines: ['re-read metrics JSON + judgments;', 'no re-judging'],
        },
      ],
      cpNote:
        'Checkpoints carry the dataset hash, prompt version, model snapshot and judge version; any change blocks reuse.',
      scriptTitle: 'A single script is enough',
      scriptLines: [
        'tasks/eval.py + Makefile or shell;',
        'rerun and smoke-test any step alone',
        'engine overhead often outweighs the gain',
      ],
      graphTitle: 'Signals to adopt a task graph',
      signals: [
        '2–3+ pipelines sharing artifacts',
        'Cross-team scheduled runs',
        'Visual run records and auditing',
        'Manual recovery no longer reliable',
      ],
    },
  )

  const stageX = [20, 315, 610]
  const stageY = [40, 146]
  const resumeX = [20, 313, 606]

  return (
    <FigureFrame fig="FIG. 6.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={510}>
      <ArrowDefs id="pyl-ckpt" />

      {L.stages.map((stage, index) => {
        const x = stageX[index % 3]
        const y = stageY[Math.floor(index / 3)]
        const accent = index === 3 || index === 5 ? 'var(--ni-amber)' : 'var(--ni-mint)'
        return (
          <g key={stage.no}>
            <rect x={x} y={y} width={270} height={76} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
            <rect x={x} y={y} width={3} height={76} fill={accent} />
            <text x={x + 14} y={y + 22} fontSize={9.5} fill="var(--ni-muted)" className="art-fig-mono">
              {stage.no}
            </text>
            <text x={x + 38} y={y + 23} fontSize={12} fontWeight={500} fill="var(--ni-ink)">
              {stage.title}
            </text>
            <text x={x + 14} y={y + 42} fontSize={9.7} fill="var(--ni-muted)">
              {stage.note}
            </text>
            <line x1={x + 12} y1={y + 52} x2={x + 258} y2={y + 52} stroke="var(--ni-line-2)" />
            <text x={x + 14} y={y + 68} fontSize={9.5} fill="var(--ni-ink)" className="art-fig-mono">
              {L.artifacts[index]}
            </text>
            <text x={x + 256} y={y + 68} textAnchor="end" fontSize={9.2} fill="var(--ni-muted)">
              {L.diskLabel}
            </text>
          </g>
        )
      })}

      <SvgArrow id="pyl-ckpt" d="M 292 78 L 311 78" tone="mint" width={1.2} />
      <SvgArrow id="pyl-ckpt" d="M 587 78 L 606 78" tone="mint" width={1.2} />
      <SvgArrow id="pyl-ckpt" d="M 745 116 L 745 132 L 155 132 L 155 144" tone="mint" width={1.2} />
      <SvgArrow id="pyl-ckpt" d="M 292 184 L 311 184" tone="mint" width={1.2} />
      <SvgArrow id="pyl-ckpt" d="M 587 184 L 606 184" tone="mint" width={1.2} />

      <line x1={20} y1={238} x2={880} y2={238} stroke="var(--ni-line-2)" />

      <text x={20} y={260} fontSize={10.8} fontWeight={500} fill="var(--ni-mint)">
        {L.resumeTitle}
      </text>

      {L.resumes.map((resume, index) => (
        <g key={resume.at}>
          <rect x={resumeX[index]} y={272} width={274} height={70} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
          <rect x={resumeX[index]} y={272} width={3} height={70} fill="var(--ni-amber)" />
          <text x={resumeX[index] + 16} y={295} fontSize={11.4} fontWeight={500} fill="var(--ni-ink)">
            {resume.at}
          </text>
          {resume.lines.map((line, lineIndex) => (
            <text key={line} x={resumeX[index] + 16} y={314 + lineIndex * 15} fontSize={9.6} fill="var(--ni-muted)">
              {line}
            </text>
          ))}
        </g>
      ))}

      <text x={20} y={366} fontSize={9.6} fill="var(--ni-muted)">
        {L.cpNote}
      </text>

      <line x1={20} y1={386} x2={880} y2={386} stroke="var(--ni-line-2)" />

      <rect x={20} y={396} width={330} height={98} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <rect x={20} y={396} width={3} height={98} fill="var(--ni-mint)" />
      <text x={34} y={420} fontSize={11.2} fontWeight={500} fill="var(--ni-ink)">
        {L.scriptTitle}
      </text>
      {L.scriptLines.map((line, index) => (
        <text key={line} x={34} y={441 + index * 15} fontSize={9.6} fill="var(--ni-muted)">
          {line}
        </text>
      ))}

      <rect x={366} y={396} width={514} height={98} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <rect x={366} y={396} width={3} height={98} fill="var(--ni-amber)" />
      <text x={380} y={420} fontSize={11.2} fontWeight={500} fill="var(--ni-ink)">
        {L.graphTitle}
      </text>
      {L.signals.map((signal, index) => {
        const x = index % 2 === 0 ? 380 : 628
        const y = index < 2 ? 430 : 458
        return (
          <g key={signal}>
            <rect x={x} y={y} width={238} height={24} fill="var(--ni-bg)" stroke="var(--ni-line)" />
            <text x={x + 12} y={y + 16} fontSize={9.4} fill="var(--ni-ink)">
              {signal}
            </text>
          </g>
        )
      })}
    </FigureFrame>
  )
}
