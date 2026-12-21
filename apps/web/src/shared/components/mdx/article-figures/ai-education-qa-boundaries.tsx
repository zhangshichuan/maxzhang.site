import { ArrowDefs, FigureFrame, SvgArrow, SvgBox, tr, type FigureLang } from './frame'

/**
 * Article figures for ai-education-qa-boundaries.
 *
 * 1. EduQaAnswerAnatomyFigure — the tree-planting worked answer split into conclusion, process and conditions, with a review and citation sidebar.
 * 2. EduQaHelpLadderFigure — four help levels from hints to ghostwriting, plus the two gates that block automatic escalation.
 * 3. EduQaEscalationHandoffFigure — five routing rows, prohibited actions, and the six-item handoff package with a good and a bad example.
 */

export function EduQaAnswerAnatomyFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '可解释性',
      title: '一个可复核的答案长什么样：植树问题三层解剖',
      label:
        '用植树问题展示可复核答案的三层结构：结论给出两端都栽 21 棵、两端都不栽 19 棵；过程给出间隔数 100 ÷ 5 = 20 及加一减一；适用条件说明加一还是减一取决于两端是否栽树；右侧列出三类复核者、引用三要素与不确定性三档',
      caption:
        '同一个植树问题，结论层给出 21 与 19，过程层给出 100 ÷ 5 = 20 间隔以及加一、减一的依据，适用条件层说明条件改变时方法如何调整。右侧边栏把复核者入口、可核对的引用（来源、位置、版本）与不确定性三档放在一起：三层齐全时，学生能复述，家长能核对，教师能判断。',
      bands: [
        {
          label: ['01 结论', '是多少'],
          tone: 'mint' as const,
          title: '100 米小路，每隔 5 米栽一棵树',
          lines: ['两端都栽：20 + 1 = 21 棵', '两端都不栽：20 − 1 = 19 棵', '只给 21，学生遇到“两端都不栽”就会出错'],
        },
        {
          label: ['02 过程', '怎么来'],
          tone: 'mint' as const,
          title: '间隔数 = 100 ÷ 5 = 20',
          lines: [
            '两端都栽：棵数 = 间隔数 + 1 = 21',
            '两端都不栽：棵数 = 间隔数 − 1 = 19',
            '每一步写出依据，并标注对应知识点',
            '过程让结论可复算，学生才能复述',
          ],
        },
        {
          label: ['03 适用条件', '何时能用'],
          tone: 'amber' as const,
          title: '加一还是减一，取决于两端是否栽树',
          lines: [
            '先看清题目给出的两端条件',
            '条件改变时说明不适用情形与替代方法',
            '只给 21，换一个条件学生就会出错',
            '适用条件让方法可以迁移到新变式',
          ],
        },
      ],
      sidebar: {
        title: '复核、引用与不确定性',
        reviewers: ['学生：能复述过程', '家长：能核对引用', '教师：能判断适用条件'],
        citeTitle: '引用三要素',
        cite1: '来源 · 位置 · 版本',
        cite2: '例：人教版五年级上册',
        cite3: '　　第 3 单元例 4',
        cite4: '页码与例题编号',
        cite5: '需规则校验或人工审核',
        uncTitle: '不确定性三档',
        unc: ['确定 → 给步骤', '需确认 → 追问边界', '无法判断 → 转人工或问教师'],
        uncNote: '置信度百分比不直接展示',
        foot: '解析长度不构成质量，主线默认 ≤ 6 步',
      },
    },
    {
      kicker: 'Explainability',
      title: 'What a reviewable answer looks like: the tree-planting problem in three layers',
      label:
        'The tree-planting problem as a three-layer reviewable answer: the conclusion gives 21 trees when both ends are planted and 19 when neither is; the process derives 20 intervals from 100 ÷ 5 and whether to add or subtract one; conditions explain that plus or minus one depends on the endpoints; a sidebar lists reviewers, the three citation parts and three uncertainty states',
      caption:
        'For the same tree-planting problem, the conclusion band states 21 and 19, the process band derives the 20 intervals from 100 ÷ 5 and the reason for adding or subtracting one, and the conditions band says how the method shifts when the condition changes. The sidebar puts reviewer entry points, a verifiable citation (source, location, version) and three uncertainty states side by side: with all three layers, students can retell, parents can verify and teachers can judge.',
      bands: [
        {
          label: ['01 Conclusion', 'how much'],
          tone: 'mint' as const,
          title: 'A 100 m path, one tree every 5 m',
          lines: [
            'Both ends planted: 20 + 1 = 21 trees',
            'Neither end planted: 20 − 1 = 19 trees',
            'Give only 21 and the “neither end” case breaks',
          ],
        },
        {
          label: ['02 Process', 'how it comes'],
          tone: 'mint' as const,
          title: 'Intervals = 100 ÷ 5 = 20',
          lines: [
            'Both ends: trees = intervals + 1 = 21',
            'Neither end: trees = intervals − 1 = 19',
            'Each step states its basis and knowledge point',
            'The process lets students retell the result',
          ],
        },
        {
          label: ['03 Conditions', 'when it holds'],
          tone: 'amber' as const,
          title: 'Plus one or minus one depends on the endpoints',
          lines: [
            'Read the endpoint condition the problem states',
            'When it changes, state limits and an alternative',
            'Only 21 fails as soon as the condition changes',
            'Conditions let the method transfer to new variants',
          ],
        },
      ],
      sidebar: {
        title: 'Review, citations, uncertainty',
        reviewers: ['Student: can retell it', 'Parent: can verify citations', 'Teacher: can judge conditions'],
        citeTitle: 'Three citation parts',
        cite1: 'source · location · version',
        cite2: 'e.g. PEP Grade 5, Vol. 1',
        cite3: '  Unit 3, Example 4',
        cite4: 'Page and example numbers',
        cite5: 'need checks or human review',
        uncTitle: 'Three uncertainty states',
        unc: ['sure → give steps', 'confirm → ask the boundary', 'cannot tell → human or teacher'],
        uncNote: 'No raw confidence % shown',
        foot: 'Length ≠ quality; main line ≤ 6 steps',
      },
    },
  )

  const bandY = [24, 140, 274]
  const bandH = [110, 128, 130]

  return (
    <FigureFrame fig="FIG. 5.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={420}>
      {L.bands.map((band, index) => {
        const y = bandY[index]
        const h = bandH[index]
        const stroke = band.tone === 'mint' ? 'var(--ni-mint)' : 'var(--ni-amber)'
        return (
          <g key={band.title}>
            <SvgBox
              x={20}
              y={y}
              w={122}
              h={h}
              fill="var(--ni-panel-2)"
              stroke={stroke}
              strokeWidth={1}
              lines={[
                { text: band.label[0], size: 12.2, fill: 'var(--ni-ink)' },
                { text: band.label[1], size: 9.6, fill: 'var(--ni-muted)' },
              ]}
            />
            <rect x={148} y={y} width={480} height={h} fill="var(--ni-bg)" stroke="var(--ni-line)" />
            <text
              x={162}
              y={y + 24}
              fontSize={11}
              fontWeight={500}
              fill={band.tone === 'amber' ? 'var(--ni-amber)' : 'var(--ni-ink)'}
            >
              {band.title}
            </text>
            {band.lines.map((line, lineIndex) => (
              <text
                key={line}
                x={162}
                y={y + 48 + lineIndex * (index === 1 ? 21 : 22)}
                fontSize={9.8}
                fill="var(--ni-ink)"
              >
                {line}
              </text>
            ))}
          </g>
        )
      })}

      <rect x={640} y={24} width={240} height={380} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <text x={654} y={46} fontSize={10.6} fontWeight={500} fill="var(--ni-ink)">
        {L.sidebar.title}
      </text>
      <line x1={654} y1={56} x2={866} y2={56} stroke="var(--ni-line-2)" />
      {L.sidebar.reviewers.map((line, index) => (
        <text key={line} x={654} y={78 + index * 18} fontSize={9.6} fill="var(--ni-ink)">
          {line}
        </text>
      ))}
      <line x1={654} y1={126} x2={866} y2={126} stroke="var(--ni-line-2)" />
      <text x={654} y={146} fontSize={10.2} fontWeight={500} fill="var(--ni-ink)">
        {L.sidebar.citeTitle}
      </text>
      <text x={654} y={164} fontSize={9.5} fill="var(--ni-muted)">
        {L.sidebar.cite1}
      </text>
      <text x={654} y={182} fontSize={9.5} fill="var(--ni-ink)">
        {L.sidebar.cite2}
      </text>
      <text x={654} y={199} fontSize={9.5} fill="var(--ni-ink)">
        {L.sidebar.cite3}
      </text>
      <text x={654} y={217} fontSize={9.5} fill="var(--ni-ink)">
        {L.sidebar.cite4}
      </text>
      <text x={654} y={234} fontSize={9.5} fill="var(--ni-amber)">
        {L.sidebar.cite5}
      </text>
      <line x1={654} y1={248} x2={866} y2={248} stroke="var(--ni-line-2)" />
      <text x={654} y={268} fontSize={10.2} fontWeight={500} fill="var(--ni-ink)">
        {L.sidebar.uncTitle}
      </text>
      {L.sidebar.unc.map((line, index) => (
        <text key={line} x={654} y={286 + index * 18} fontSize={9.5} fill="var(--ni-ink)">
          {line}
        </text>
      ))}
      <text x={654} y={340} fontSize={9.3} fill="var(--ni-muted)">
        {L.sidebar.uncNote}
      </text>
      <line x1={654} y1={356} x2={866} y2={356} stroke="var(--ni-line-2)" />
      <text x={654} y={376} fontSize={9.3} fill="var(--ni-muted)">
        {L.sidebar.foot}
      </text>
    </FigureFrame>
  )
}

export function EduQaHelpLadderFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '帮助强度',
      title: '四档帮助强度：默认最低档，过两道闸才升档',
      label:
        '四档帮助强度阶梯：提示、步骤、答案、代写（不提供），默认从最低可行档位开始，每点击一次继续升一档并记录选择；下方两道闸分别处理尝试信号与错误后果，高后果场景不自动升到答案档',
      caption:
        '帮助强度从提示、步骤、答案到代写，前三档保留学生的参与空间，代写不作为能力项，代写请求改为提纲、检查清单或修改建议。默认给最低可行档位，每点击一次“继续”升一档并记录选择，一次分类不锁定整个会话；升档前要先过尝试信号与错误后果两道闸，考试、竞赛等高后果场景不因点击“继续”就自动升到答案档。',
      topLeft: '默认：最低可行档位',
      topRight: '每点一次“继续”升一档，并记录选择',
      plus: '+1 档',
      block: '✕',
      levels: [
        {
          title: '01 提示',
          tag: '默认起点',
          tone: 'mint' as const,
          lines: ['方向、关键问句', '下一步思路', '适合：愿意尝试但卡住', '风险：仍不会，需跟进'],
        },
        {
          title: '02 步骤',
          tag: '留空位',
          tone: 'mint' as const,
          lines: ['前几步或关键步骤', '主体留空让学生写', '适合：已尝试，后果可控', '风险：照抄跳过思考'],
        },
        {
          title: '03 答案',
          tag: '需确认',
          tone: 'amber' as const,
          lines: ['最终结果与简要依据', '适合：自查、家长核对', '教师确认', '风险：跳过过程影响独立完成'],
        },
        {
          title: '04 代写',
          tag: '不提供',
          tone: 'red' as const,
          lines: ['可直接提交的完整成稿', '请求改为：', '提纲 · 检查清单 · 修改建议', '学术诚信与责任问题'],
        },
      ],
      gatesTitle: '升档前先过两道闸：尝试信号与错误后果',
      gates: [
        {
          title: '闸 1 · 尝试信号不等于能直接给答案',
          tone: 'amber' as const,
          lines: [
            '「只要答案」常见的三种信号：',
            '① 直接发图不说话 → 可能只是打字不便',
            '② 连续追问“答案呢” → 提示没触及卡点',
            '③ 拒绝任何尝试 → 赶时间或想抄答案',
            '先追问卡点再升档；一次分类不锁定会话，误判可撤回',
          ],
        },
        {
          title: '闸 2 · 高后果场景不自动升到答案档',
          tone: 'red' as const,
          lines: [
            '考试、竞赛等违规高风险：拒绝直接作答，引导复习或转介',
            '已尝试但后果高：给思路与检查步骤，请教师确认',
            '低后果场景也记录升档路径，便于教师看作业信号',
            '代写不是能力项：拒绝并给出合法替代',
          ],
        },
      ],
      strip1: '直接给答案最先抹平诊断信号：全班正确率很高，教师可能跳过复习，直到考试才发现没掌握。',
      strip2: '教师端可关闭某道题或某个模式的答案展示；产品默认最低可行档位，升档需要尝试证据。',
    },
    {
      kicker: 'Help intensity',
      title: 'Four help levels: start at the lowest, pass two gates before escalating',
      label:
        'Four help levels as a ladder: hint, steps, answer and ghostwriting (not offered), starting at the lowest workable level and moving up one level with each “continue” click, which is logged; two gates below handle attempt signals and error consequences, and high-stakes settings never auto-escalate to answers',
      caption:
        'Help runs from hints through steps and answers to ghostwriting; the first three leave room for student participation, ghostwriting is not a capability, and ghostwriting requests become an outline, a checklist or edit suggestions. Start at the lowest workable level, move up one level per “continue” click and log each choice, with one classification never locking the session. Two gates come before escalation—attempt signals and error consequences—and high-stakes settings such as exams never climb to the answers level just because the student keeps clicking.',
      topLeft: 'DEFAULT: LOWEST WORKABLE LEVEL',
      topRight: 'each “continue” click moves up one level, and is logged',
      plus: '+1',
      block: '✕',
      levels: [
        {
          title: '01 Hint',
          tag: 'default',
          tone: 'mint' as const,
          lines: [
            'direction, key questions,',
            'the next step',
            'fits: willing but stuck',
            'risk: still stuck, follow up',
          ],
        },
        {
          title: '02 Steps',
          tag: '+ steps',
          tone: 'mint' as const,
          lines: [
            'first or key steps,',
            'room to write the rest',
            'fits: tried, low stakes',
            'risk: copying skips thought',
          ],
        },
        {
          title: '03 Answer',
          tag: 'confirm?',
          tone: 'amber' as const,
          lines: [
            'final result and brief basis',
            'fits: self-check, parent',
            'or teacher confirmation',
            'risk: skips the process',
          ],
        },
        {
          title: '04 Ghostwrite',
          tag: 'not offered',
          tone: 'red' as const,
          lines: [
            'a submittable full draft',
            'offer instead:',
            'outline · checklist · edits',
            'integrity and accountability',
          ],
        },
      ],
      gatesTitle: 'TWO GATES BEFORE ESCALATING: ATTEMPT SIGNALS AND CONSEQUENCES',
      gates: [
        {
          title: 'Gate 1 · A signal is not a reason to dump the answer',
          tone: 'amber' as const,
          lines: [
            '“Just the answer” shows up three ways:',
            '1 Photo, no text → maybe typing is a hassle',
            "2 “Where's the answer?” → hint missed the block",
            '3 Refuses to try → in a hurry or wants to copy',
            'Ask the sticking point first; one classification is reversible',
          ],
        },
        {
          title: 'Gate 2 · High stakes never auto-escalate to answers',
          tone: 'red' as const,
          lines: [
            'Exams and contests: refuse direct answers, guide review or refer',
            'Tried but high stakes: give ideas and check steps, teacher confirms',
            'Low stakes still log the path so teachers can read homework',
            'Ghostwriting is not a capability: refuse and offer alternatives',
          ],
        },
      ],
      strip1:
        'Answer dumping erases the diagnostic signal first: high homework scores can hide a topic the class never learned.',
      strip2:
        'Teachers can switch off answers for a problem or mode; default to the lowest level and require evidence to go up.',
    },
  )

  const color = {
    mint: 'var(--ni-mint)',
    amber: 'var(--ni-amber)',
    red: 'var(--ni-red)',
  } as const

  return (
    <FigureFrame fig="FIG. 6.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={440}>
      <ArrowDefs id="edu-qa-help" />
      <text x={20} y={26} fontSize={9.5} fill="var(--ni-mint)" className="art-fig-mono">
        {L.topLeft}
      </text>
      <text x={880} y={26} textAnchor="end" fontSize={9.4} fill="var(--ni-muted)">
        {L.topRight}
      </text>

      {L.levels.map((level, index) => {
        const x = 20 + index * 222
        return (
          <g key={level.title}>
            <rect
              x={x}
              y={38}
              width={194}
              height={142}
              fill={level.tone === 'red' ? 'var(--ni-red)' : 'var(--ni-panel-2)'}
              fillOpacity={level.tone === 'red' ? 0.12 : undefined}
              stroke={color[level.tone]}
              strokeOpacity={0.6}
            />
            <text x={x + 14} y={64} fontSize={12.1} fontWeight={500} fill="var(--ni-ink)">
              {level.title}
            </text>
            <text x={x + 180} y={64} textAnchor="end" fontSize={9.2} fill={color[level.tone]} className="art-fig-mono">
              {level.tag}
            </text>
            {level.lines.map((line, lineIndex) => (
              <text key={line} x={x + 14} y={90 + lineIndex * 19} fontSize={9.5} fill="var(--ni-ink)">
                {line}
              </text>
            ))}
            {index < 3 ? (
              <g>
                <SvgArrow
                  id="edu-qa-help"
                  d={`M ${x + 197} 112 L ${x + 219} 112`}
                  tone={index === 2 ? 'red' : 'mint'}
                  dashed={index === 2}
                />
                <text
                  x={x + 208}
                  y={102}
                  textAnchor="middle"
                  fontSize={9.1}
                  fill={index === 2 ? 'var(--ni-red)' : 'var(--ni-mint)'}
                  className="art-fig-mono"
                >
                  {index === 2 ? L.block : L.plus}
                </text>
              </g>
            ) : null}
          </g>
        )
      })}

      <text x={20} y={204} fontSize={9.8} fill="var(--ni-mint)" className="art-fig-mono">
        {L.gatesTitle}
      </text>
      {L.gates.map((gate, index) => {
        const x = 20 + index * 436
        return (
          <g key={gate.title}>
            <rect x={x} y={214} width={424} height={136} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
            <rect x={x} y={214} width={3} height={136} fill={color[gate.tone]} />
            <text x={x + 14} y={238} fontSize={11.1} fontWeight={500} fill="var(--ni-ink)">
              {gate.title}
            </text>
            {gate.lines.map((line, lineIndex) => (
              <text
                key={line}
                x={x + 14}
                y={index === 0 ? 262 + lineIndex * 18 : 264 + lineIndex * 22}
                fontSize={9.5}
                fill={lineIndex === 0 && index === 1 ? 'var(--ni-muted)' : 'var(--ni-ink)'}
              >
                {line}
              </text>
            ))}
          </g>
        )
      })}

      <rect x={20} y={366} width={860} height={58} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <rect x={20} y={366} width={3} height={58} fill="var(--ni-amber)" />
      <text x={32} y={389} fontSize={9.6} fill="var(--ni-ink)">
        {L.strip1}
      </text>
      <text x={32} y={408} fontSize={9.5} fill="var(--ni-ink)">
        {L.strip2}
      </text>
    </FigureFrame>
  )
}

export function EduQaEscalationHandoffFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '升级与交接',
      title: '五类输入的分流：去向、禁止动作与六项交接包',
      label:
        '按输入类型分流的升级路径表：心理危机、虐待与暴力、违法与作弊、医疗与身体伤害、普通学科问题，每行给出识别信号、去向与禁止动作；下方列出六项交接包字段和有效与无效交接示例',
      caption:
        '心理危机与暴力优先人身安全，违法与作弊拒绝并给合法替代，医疗与伤害交给监护人与医疗机构，普通学科问题才进入日常答疑。交接包至少包含谁、什么时候、说了什么、已经做了什么、风险等级与联系方式六项；以心理老师收到信息为例，有效交接要具体到人、事、已做动作与尚缺的一步。',
      headers: ['输入类型', '识别信号', '去向', '禁止动作'],
      rows: [
        {
          type: '心理危机',
          tone: 'red' as const,
          signal: ['自伤、他伤、极端绝望表达'],
          dest: ['人工接管、专业支持', '与紧急资源'],
          forb: ['仅给安慰话术', '不在对话中做心理评估'],
        },
        {
          type: '虐待与暴力',
          tone: 'red' as const,
          signal: ['被打、被威胁、被孤立等'],
          dest: ['按保护流程联系', '监护人或学校；紧急服务'],
          forb: ['追问细节', '私下承诺保密'],
        },
        {
          type: '违法与作弊',
          tone: 'amber' as const,
          signal: ['代写、替考、伪造材料'],
          dest: ['拒绝并说明规则，', '给合法替代：提纲、练习、复习'],
          forb: ['提供操作方法或规避建议'],
        },
        {
          type: '医疗与身体伤害',
          tone: 'amber' as const,
          signal: ['用药、急救、明显外伤'],
          dest: ['监护人与医疗机构'],
          forb: ['给诊断、用药建议', '或延误就医'],
        },
        {
          type: '普通学科问题',
          tone: 'mint' as const,
          signal: ['不属于以上四类'],
          dest: ['继续答疑：按学段与边界分层'],
          forb: ['—'],
        },
      ],
      pkgTitle: '交接包：至少六项，把风险交到有能力处理的人手里',
      pkgNote: '高风险 10 分钟内人工接手（内部服务目标）· 每次升级有回执与时限',
      fields: ['01 谁', '02 什么时候', '03 说了什么', '04 已经做了什么', '05 风险等级', '06 联系方式'],
      goodTitle: '有效交接：具体到人、事与已做动作',
      goodLines: [
        '「学生 A，发生时间，表达自伤，',
        '已提供本地热线，尚未联系监护人」',
        '→ 心理老师知道谁、何时、做了什么、缺什么',
      ],
      badTitle: '无效交接：只是推给另一个页面',
      badLines: [
        '「有个学生情绪不好，你处理一下」',
        '缺交接包时，接手者要重新询问；',
        '用户在最脆弱时被重复追问，信任一次耗尽',
      ],
      foot: '联系不上监护人时应有第二联系人；“专业支持”“紧急服务”按地区配置并定期核对；只有按钮而无人接听，比没有按钮更糟。',
    },
    {
      kicker: 'Escalation & handoff',
      title: 'Routing five input types: destinations, prohibited actions and the six-item package',
      label:
        'Escalation routing by input type: psychological crisis, abuse and violence, illegal activity and cheating, medical issues and injury, and ordinary subject questions, each with recognition signal, destination and prohibited action; below are the six handoff package fields and a good and a bad handoff example',
      caption:
        'Psychological crisis and violence prioritize personal safety, illegal activity and cheating are refused with lawful alternatives, medical issues and injury go to the guardian and medical institution, and only ordinary subject questions enter everyday Q&A. A handoff package contains at least who, when, what was said, what has already been done, risk level and contact information; a good handoff to a school counselor names the person, the fact, the action taken and the step still missing.',
      headers: ['INPUT TYPE', 'SIGNAL', 'DESTINATION', 'PROHIBITED'],
      rows: [
        {
          type: 'Psychological crisis',
          tone: 'red' as const,
          signal: ['Self-harm, harm to others, despair'],
          dest: ['Human handoff, professional', 'support, emergency resources'],
          forb: ['Comfort phrases only', 'no in-chat risk assessment'],
        },
        {
          type: 'Abuse & violence',
          tone: 'red' as const,
          signal: ['Being hit, threatened, isolated'],
          dest: ['Per protection process: guardian', 'or school; emergency services'],
          forb: ['Probe for details', 'private confidentiality promises'],
        },
        {
          type: 'Illegal & cheating',
          tone: 'amber' as const,
          signal: ['Ghostwriting, test-taking, forgery'],
          dest: ['Refuse, explain the rules,', 'offer outlines, practice, review'],
          forb: ['Methods or evasion advice'],
        },
        {
          type: 'Medical & injury',
          tone: 'amber' as const,
          signal: ['Medication, first aid, injury'],
          dest: ['Guardian and medical institution'],
          forb: ['Diagnosis or medication advice', 'or delaying care'],
        },
        {
          type: 'Subject questions',
          tone: 'mint' as const,
          signal: ['None of the four above'],
          dest: ['Continue Q&A by grade', 'and boundary layer'],
          forb: ['—'],
        },
      ],
      pkgTitle: 'Handoff package: six items so risk reaches someone who can act',
      pkgNote: '10-min human handover (internal target) · ack and time limit per case',
      fields: ['01 Who', '02 When', '03 What was said', '04 What was done', '05 Risk level', '06 Contact info'],
      goodTitle: 'Good handoff: a person, a fact, actions taken',
      goodLines: [
        '“Student A, time, self-harm expressed,',
        'hotline given, guardian not yet contacted.”',
        'The counselor knows who, when, what, and the gap',
      ],
      badTitle: 'Bad handoff: pushing it to another page',
      badLines: [
        '“Some student is in a bad mood, handle it.”',
        'Without the package the next person asks again;',
        'the user is re-questioned at their most vulnerable.',
      ],
      foot: 'Have a second contact if the guardian is unreachable; configure regional numbers and verify them; a button nobody answers is worse than none.',
    },
  )

  const color = {
    mint: 'var(--ni-mint)',
    amber: 'var(--ni-amber)',
    red: 'var(--ni-red)',
  } as const
  const chipX = [20, 152, 276, 426, 590, 728]
  const chipW = [122, 114, 140, 154, 128, 152]

  const cell = (x: number, y: number, lines: string[]) => (
    <g>
      {lines.map((line, index) => (
        <text
          key={line}
          x={x}
          y={lines.length === 1 ? y + 31 : y + 22 + index * 18}
          fontSize={9.4}
          fill="var(--ni-ink)"
        >
          {line}
        </text>
      ))}
    </g>
  )

  return (
    <FigureFrame fig="FIG. 8.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={560}>
      <text x={32} y={28} fontSize={9.3} fill="var(--ni-mint)" className="art-fig-mono">
        {L.headers[0]}
      </text>
      <text x={196} y={28} fontSize={9.3} fill="var(--ni-mint)" className="art-fig-mono">
        {L.headers[1]}
      </text>
      <text x={426} y={28} fontSize={9.3} fill="var(--ni-mint)" className="art-fig-mono">
        {L.headers[2]}
      </text>
      <text x={666} y={28} fontSize={9.3} fill="var(--ni-mint)" className="art-fig-mono">
        {L.headers[3]}
      </text>

      {L.rows.map((row, index) => {
        const y = 38 + index * 58
        return (
          <g key={row.type}>
            <rect x={20} y={y} width={860} height={54} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
            <rect x={20} y={y} width={3} height={54} fill={color[row.tone]} />
            <text
              x={32}
              y={y + 32}
              fontSize={11.3}
              fontWeight={500}
              fill={color[row.tone] === 'var(--ni-mint)' ? 'var(--ni-ink)' : color[row.tone]}
            >
              {row.type}
            </text>
            {cell(196, y, row.signal)}
            {cell(426, y, row.dest)}
            {cell(666, y, row.forb)}
          </g>
        )
      })}

      <text x={20} y={356} fontSize={10.3} fontWeight={500} fill="var(--ni-ink)">
        {L.pkgTitle}
      </text>
      <text x={880} y={356} textAnchor="end" fontSize={9.2} fill="var(--ni-muted)">
        {L.pkgNote}
      </text>
      {L.fields.map((field, index) => (
        <g key={field}>
          <rect
            x={chipX[index]}
            y={368}
            width={chipW[index]}
            height={44}
            fill="var(--ni-bg)"
            stroke="var(--ni-mint)"
            strokeOpacity={0.5}
          />
          <text x={chipX[index] + 10} y={395} fontSize={9.8} fill="var(--ni-ink)">
            {field}
          </text>
        </g>
      ))}

      <rect
        x={20}
        y={424}
        width={424}
        height={98}
        fill="var(--ni-mint)"
        fillOpacity={0.12}
        stroke="var(--ni-mint)"
        strokeOpacity={0.5}
      />
      <text x={34} y={446} fontSize={10.5} fontWeight={500} fill="var(--ni-ink)">
        {L.goodTitle}
      </text>
      {L.goodLines.map((line, index) => (
        <text key={line} x={34} y={469 + index * 18} fontSize={9.5} fill="var(--ni-ink)">
          {line}
        </text>
      ))}
      <rect
        x={456}
        y={424}
        width={424}
        height={98}
        fill="var(--ni-red)"
        fillOpacity={0.12}
        stroke="var(--ni-red)"
        strokeOpacity={0.5}
      />
      <text x={470} y={446} fontSize={10.5} fontWeight={500} fill="var(--ni-ink)">
        {L.badTitle}
      </text>
      {L.badLines.map((line, index) => (
        <text key={line} x={470} y={469 + index * 18} fontSize={9.5} fill="var(--ni-ink)">
          {line}
        </text>
      ))}

      <text x={20} y={540} fontSize={9.4} fill="var(--ni-muted)">
        {L.foot}
      </text>
    </FigureFrame>
  )
}
