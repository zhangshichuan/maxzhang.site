import { ArrowDefs, FigureFrame, arrowUrl, tr, type FigureLang } from '../frame'

function routeGrid({
  x,
  y,
  cell,
  step,
  pattern,
}: {
  x: number
  y: number
  cell: number
  step: number
  pattern: 'full' | 'causal'
}) {
  const cells = []
  for (let row = 0; row < 4; row += 1) {
    for (let col = 0; col < 4; col += 1) {
      const visible = pattern === 'full' || col <= row
      cells.push(
        <rect
          key={`${pattern}-${row}-${col}`}
          x={x + col * step}
          y={y + row * step}
          width={cell}
          height={cell}
          fill={visible ? 'var(--ni-mint)' : 'var(--ni-panel-2)'}
          fillOpacity={visible ? (col === row ? 0.36 : 0.16) : 1}
          stroke={visible ? 'var(--ni-mint)' : 'var(--ni-line-2)'}
          strokeOpacity={visible ? 0.4 : 1}
        />,
      )
    }
  }
  return <g>{cells}</g>
}

export function AttnComplexityFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '长上下文的成本',
      title: '两种随上下文增长的成本',
      label: '长上下文成本图：左侧为注意力分数格子按 n 的平方增长，右侧为 KV 缓存随上下文长度线性增长',
      leftHead: 'n² 的两两分数',
      leftSub: '相对 1K 词元的倍数（双对数）',
      leftNote: '按 n² 归一化到 1K；非实测',
      n2Label: 'n² 分数格',
      nLabel: 'n 序列长度',
      rightHead: 'KV 缓存显存',
      rightSub: '公式：2 × 32 层 × 32 头 × 128 维 × 长度 × 2 字节',
      rightNote: '128K ≈ 68.7 GB · 1M ≈ 550 GB',
      gpu: '单张 80GB 显卡',
      caption:
        '左图按 n² 计算并归一化到 1K 词元：词元数变为 1000 倍时，注意力分数格子变为一百万倍，而序列长度本身只是 1000 倍。右图按 4.4 节公式估算单个请求的 KV 缓存（32 层、32 个 KV 头、每头 128 维、批 1、FP16）：128K 上下文约 68.7 GB，已经接近一张 80GB 显卡；1M 上下文约 550 GB。两图都是按公式得到的数量级示意，不是硬件实测。',
    },
    {
      kicker: 'Long-context cost',
      title: 'Two costs that grow with context',
      label:
        'Long-context cost chart: attention score cells grow with the square of sequence length on the left, and KV-cache memory grows linearly with context on the right',
      leftHead: 'n² pairwise scores',
      leftSub: 'relative to 1K tokens (log–log)',
      leftNote: 'n² normalized to 1K; not measured',
      n2Label: 'n² score cells',
      nLabel: 'n sequence length',
      rightHead: 'KV-cache memory',
      rightSub: 'formula: 2 × 32 layers × 32 heads × 128 dims × length × 2 bytes',
      rightNote: '128K ≈ 68.7 GB · 1M ≈ 550 GB',
      gpu: 'one 80 GB GPU',
      caption:
        'Left: attention scores scale with n², normalized to 1K tokens. At 1M tokens the sequence is 1,000 times longer, while the score matrix is 1,000,000 times larger. Right: the KV cache of a single request estimated with the §4.4 formula (32 layers, 32 KV heads, 128 dimensions per head, batch 1, FP16). At 128K context it is about 68.7 GB, already close to one 80 GB GPU; at 1M it is about 550 GB. Both panels are order-of-magnitude illustrations computed from formulas, not hardware measurements.',
    },
  )
  const xL = 64
  const xR = 420
  const yT = 104
  const yB = 346
  const xOfN = (n: number) => xL + ((Math.log10(n) - 3) / 3) * (xR - xL)
  const leftXTicks: Array<[number, string]> = [
    [1000, '1K'],
    [4000, '4K'],
    [16000, '16K'],
    [64000, '64K'],
    [256000, '256K'],
    [1000000, '1M'],
  ]
  const leftYLabels = ['1×', '10×', '100×', '1K×', '10K×', '100K×', '1M×']
  const rxL = 516
  const rxR = 866
  const ryT = 104
  const ryB = 346
  const minN = 8192
  const maxN = 1048576
  const minGb = 4
  const maxGb = 1024
  const rx = (n: number) =>
    rxL + ((Math.log10(n) - Math.log10(minN)) / (Math.log10(maxN) - Math.log10(minN))) * (rxR - rxL)
  const ry = (gb: number) =>
    ryB - ((Math.log10(gb) - Math.log10(minGb)) / (Math.log10(maxGb) - Math.log10(minGb))) * (ryB - ryT)
  const bytesPerToken = 2 * 32 * 32 * 128 * 2
  const cachePath = Array.from({ length: 32 }, (_, index) => {
    const n = minN * Math.pow(maxN / minN, index / 31)
    const gb = (n * bytesPerToken) / 1e9
    return `${index === 0 ? 'M' : 'L'} ${rx(n).toFixed(1)} ${ry(gb).toFixed(1)}`
  }).join(' ')
  const rightXTicks: Array<[number, string]> = [
    [8192, '8K'],
    [32768, '32K'],
    [131072, '128K'],
    [524288, '512K'],
    [1048576, '1M'],
  ]
  const rightYTicks: Array<[number, string]> = [
    [4, '4G'],
    [16, '16G'],
    [64, '64G'],
    [256, '256G'],
    [1024, '1T'],
  ]
  return (
    <FigureFrame fig="FIG. 4.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={430}>
      <ArrowDefs id="attn-cx" />
      <rect x={16} y={28} width={426} height={382} fill="var(--ni-bg)" stroke="var(--ni-line)" />
      <rect x={458} y={28} width={426} height={382} fill="var(--ni-bg)" stroke="var(--ni-line)" />
      <text x={36} y={54} fontSize={10} fill="var(--ni-mint)" className="art-fig-mono">
        {L.leftHead}
      </text>
      <text x={36} y={76} fontSize={10.6} fill="var(--ni-muted)">
        {L.leftSub}
      </text>
      <text x={478} y={54} fontSize={10} fill="var(--ni-mint)" className="art-fig-mono">
        {L.rightHead}
      </text>
      <text x={478} y={76} fontSize={10.2} fill="var(--ni-muted)">
        {L.rightSub}
      </text>

      {leftYLabels.map((label, index) => {
        const y = yB - (index / 6) * (yB - yT)
        return (
          <g key={`left-y-${label}`}>
            <line x1={xL} y1={y} x2={xR} y2={y} stroke="var(--ni-line-2)" />
            <text
              x={xL - 8}
              y={y + 3.5}
              textAnchor="end"
              fontSize={9.5}
              fill="var(--ni-muted)"
              className="art-fig-mono"
            >
              {label}
            </text>
          </g>
        )
      })}
      {leftXTicks.map(([n, label]) => (
        <g key={`left-x-${label}`}>
          <line x1={xOfN(n)} y1={yT} x2={xOfN(n)} y2={yB} stroke="var(--ni-line-2)" />
          <text
            x={xOfN(n)}
            y={yB + 18}
            textAnchor="middle"
            fontSize={9.5}
            fill="var(--ni-muted)"
            className="art-fig-mono"
          >
            {label}
          </text>
        </g>
      ))}
      <line x1={xL} y1={yT} x2={xL} y2={yB} stroke="var(--ni-line)" />
      <line x1={xL} y1={yB} x2={xR} y2={yB} stroke="var(--ni-line)" />
      <line x1={xL} y1={yB} x2={xR} y2={yT} stroke="var(--ni-mint)" strokeWidth={2.2} />
      <line x1={xL} y1={yB} x2={xR} y2={(yT + yB) / 2} stroke="var(--ni-amber)" strokeWidth={1.6} />
      <text x={300} y={yT + 30} textAnchor="middle" fontSize={10.5} fill="var(--ni-mint)">
        {L.n2Label}
      </text>
      <text x={300} y={300} textAnchor="middle" fontSize={10.5} fill="var(--ni-amber)">
        {L.nLabel}
      </text>
      <text x={36} y={394} fontSize={10} fill="var(--ni-muted)">
        {L.leftNote}
      </text>

      {rightYTicks.map(([gb, label]) => (
        <g key={`right-y-${label}`}>
          <line x1={rxL} y1={ry(gb)} x2={rxR} y2={ry(gb)} stroke="var(--ni-line-2)" />
          <text
            x={rxL - 8}
            y={ry(gb) + 3.5}
            textAnchor="end"
            fontSize={9.5}
            fill="var(--ni-muted)"
            className="art-fig-mono"
          >
            {label}
          </text>
        </g>
      ))}
      {rightXTicks.map(([n, label]) => (
        <g key={`right-x-${label}`}>
          <line x1={rx(n)} y1={ryT} x2={rx(n)} y2={ryB} stroke="var(--ni-line-2)" />
          <text
            x={rx(n)}
            y={ryB + 18}
            textAnchor="middle"
            fontSize={9.5}
            fill="var(--ni-muted)"
            className="art-fig-mono"
          >
            {label}
          </text>
        </g>
      ))}
      <line x1={rxL} y1={ryT} x2={rxL} y2={ryB} stroke="var(--ni-line)" />
      <line x1={rxL} y1={ryB} x2={rxR} y2={ryB} stroke="var(--ni-line)" />
      <line
        x1={rxL}
        y1={ry(80)}
        x2={rxR}
        y2={ry(80)}
        stroke="var(--ni-amber)"
        strokeWidth={1.2}
        strokeDasharray="4 4"
        opacity={0.7}
      />
      <text x={rxR - 4} y={ry(80) - 6} textAnchor="end" fontSize={9.5} fill="var(--ni-amber)">
        {L.gpu}
      </text>
      <path d={cachePath} fill="none" stroke="var(--ni-mint)" strokeWidth={2.2} />
      {rightXTicks.map(([n]) => {
        const gb = (n * bytesPerToken) / 1e9
        return (
          <circle
            key={`cache-dot-${n}`}
            cx={rx(n)}
            cy={ry(gb)}
            r={2.6}
            fill="var(--ni-bg)"
            stroke="var(--ni-mint)"
            strokeWidth={1.5}
          />
        )
      })}
      <circle cx={rx(131072)} cy={ry(68.72)} r={4.4} fill="var(--ni-amber)" />
      <text x={rx(131072) + 10} y={ry(68.72) + 16} fontSize={10.5} fill="var(--ni-amber)" className="art-fig-mono">
        68.7 GB
      </text>
      <text x={478} y={394} fontSize={10} fill="var(--ni-muted)" className="art-fig-mono">
        {L.rightNote}
      </text>
    </FigureFrame>
  )
}

export function AttnRoutesFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '三条技术路线',
      title: '三条路线，三种剪裁',
      label: 'BERT、GPT 与 T5 三条 Transformer 路线对比图，标出各自的可见范围与预训练目标',
      bertTag: 'ENCODER-ONLY',
      gptTag: 'DECODER-ONLY',
      t5Tag: 'ENCODER–DECODER',
      bertName: 'BERT',
      gptName: 'GPT',
      t5Name: 'T5',
      bertRole: '理解与向量检索',
      gptRole: '生成与通用助手',
      t5Role: '输入到输出的转换',
      bertGrid: '双向可见',
      gptGrid: '因果掩码：只看左侧',
      t5LeftGrid: '编码器全可见',
      t5RightGrid: '解码器因果',
      pretrain: '预训练目标',
      bertObj: '掩码语言模型 + 下一句预测',
      bertLine1: '随机遮住 15% 的词元，利用',
      bertLine2: '左右两侧猜回被遮的词；再判断',
      bertLine3: '两句是否前后相连。',
      gptObj: '下一个词元预测',
      gptLine1: '给定前文，预测下一个词元；',
      gptLine2: '所有任务都可以写成续写，',
      gptLine3: '天然支持多轮对话与工具调用。',
      t5Obj: '片段破坏（span corruption）',
      t5Line1: '把连续片段换成哨兵符号，',
      t5Line2: '再按顺序还原；翻译、分类、摘要',
      t5Line3: '都改写成“文本到文本”。',
      t5Line4: '',
      caption:
        '三条路线共用同一套编码器/解码器零件，区别在掩码与层的取舍：BERT 只留编码器，注意力双向可见，用掩码语言模型和下一句预测训练；GPT 只留解码器，用因果掩码只看左侧，目标是预测下一个词元；T5 保留编码器与解码器，编码器双向读取输入，解码器因果生成并通过交叉注意力读取编码器，所有任务改写成文本到文本。',
    },
    {
      kicker: 'Three routes',
      title: 'Three routes, three cuts',
      label:
        'Comparison of the BERT, GPT, and T5 Transformer routes, showing their visibility patterns and pretraining objectives',
      bertTag: 'ENCODER-ONLY',
      gptTag: 'DECODER-ONLY',
      t5Tag: 'ENCODER–DECODER',
      bertName: 'BERT',
      gptName: 'GPT',
      t5Name: 'T5',
      bertRole: 'Understanding & embeddings',
      gptRole: 'Generation & assistants',
      t5Role: 'Input → output transforms',
      bertGrid: 'bidirectional',
      gptGrid: 'causal: left side only',
      t5LeftGrid: 'encoder: full view',
      t5RightGrid: 'decoder: causal',
      pretrain: 'PRETRAINING',
      bertObj: 'Masked LM + next sentence',
      bertLine1: 'Mask 15% of tokens and predict them',
      bertLine2: 'from both sides; also decide whether',
      bertLine3: 'two sentences are consecutive.',
      gptObj: 'Next-token prediction',
      gptLine1: 'Predict the next token from the prefix;',
      gptLine2: 'every task becomes continuation,',
      gptLine3: 'which fits dialogue and tool calls.',
      t5Obj: 'Span corruption (text-to-text)',
      t5Line1: 'Replace spans with sentinels and',
      t5Line2: 'reconstruct them; translation,',
      t5Line3: 'classification, summarization become',
      t5Line4: 'text-to-text tasks.',
      caption:
        'All three routes reuse the same encoder and decoder parts; they differ in which masks and layers they keep. BERT keeps only the encoder with bidirectional attention and trains with masked language modeling plus next-sentence prediction. GPT keeps only the decoder with a causal mask, trained to predict the next token. T5 keeps both: a bidirectional encoder reads the input, a causal decoder generates the output through cross-attention, and every task is rewritten as text-to-text.',
    },
  )
  const panels = [
    { x: 16, tag: L.bertTag, name: L.bertName, role: L.bertRole },
    { x: 312, tag: L.gptTag, name: L.gptName, role: L.gptRole },
    { x: 608, tag: L.t5Tag, name: L.t5Name, role: L.t5Role },
  ]
  const objectives = [
    { obj: L.bertObj, lines: [L.bertLine1, L.bertLine2, L.bertLine3] },
    { obj: L.gptObj, lines: [L.gptLine1, L.gptLine2, L.gptLine3] },
    {
      obj: L.t5Obj,
      lines: [L.t5Line1, L.t5Line2, L.t5Line3, L.t5Line4].filter(Boolean),
    },
  ]
  return (
    <FigureFrame fig="FIG. 5.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={484}>
      <ArrowDefs id="attn-routes" />
      {panels.map((panel, index) => (
        <g key={`route-panel-${panel.name}`}>
          <rect x={panel.x} y={28} width={276} height={440} fill="var(--ni-bg)" stroke="var(--ni-line)" />
          <text x={panel.x + 20} y={54} fontSize={10} fill="var(--ni-mint)" className="art-fig-mono">
            {panel.tag}
          </text>
          <text x={panel.x + 20} y={84} fontSize={16} fontWeight={500} fill="var(--ni-ink)">
            {panel.name}
          </text>
          <text x={panel.x + 20} y={104} fontSize={10.5} fill="var(--ni-muted)">
            {panel.role}
          </text>
          {index === 0 ? (
            <g>
              {routeGrid({ x: panel.x + 99, y: 128, cell: 18, step: 20, pattern: 'full' })}
              <text x={panel.x + 138} y={230} textAnchor="middle" fontSize={10.2} fill="var(--ni-muted)">
                {L.bertGrid}
              </text>
            </g>
          ) : null}
          {index === 1 ? (
            <g>
              {routeGrid({ x: panel.x + 99, y: 128, cell: 18, step: 20, pattern: 'causal' })}
              <text x={panel.x + 138} y={230} textAnchor="middle" fontSize={10.2} fill="var(--ni-muted)">
                {L.gptGrid}
              </text>
            </g>
          ) : null}
          {index === 2 ? (
            <g>
              {routeGrid({ x: panel.x + 44, y: 132, cell: 14, step: 15, pattern: 'full' })}
              {routeGrid({ x: panel.x + 173, y: 132, cell: 14, step: 15, pattern: 'causal' })}
              <line
                x1={panel.x + 111}
                y1={162}
                x2={panel.x + 167}
                y2={162}
                stroke="var(--ni-amber)"
                strokeWidth={1.2}
                markerEnd={arrowUrl('attn-routes', 'amber')}
              />
              <text
                x={panel.x + 138}
                y={152}
                textAnchor="middle"
                fontSize={9.5}
                fill="var(--ni-amber)"
                className="art-fig-mono"
              >
                K, V
              </text>
              <text x={panel.x + 73.5} y={210} textAnchor="middle" fontSize={9.5} fill="var(--ni-muted)">
                {L.t5LeftGrid}
              </text>
              <text x={panel.x + 202.5} y={210} textAnchor="middle" fontSize={9.5} fill="var(--ni-muted)">
                {L.t5RightGrid}
              </text>
            </g>
          ) : null}
          <line x1={panel.x + 20} y1={250} x2={panel.x + 256} y2={250} stroke="var(--ni-line-2)" />
          <text x={panel.x + 20} y={274} fontSize={10} fill="var(--ni-amber)" className="art-fig-mono">
            {L.pretrain}
          </text>
          <text x={panel.x + 20} y={300} fontSize={12.5} fill="var(--ni-ink)">
            {objectives[index].obj}
          </text>
          {objectives[index].lines.map((line, lineIndex) => (
            <text key={line} x={panel.x + 20} y={326 + lineIndex * 22} fontSize={10.6} fill="var(--ni-muted)">
              {line}
            </text>
          ))}
        </g>
      ))}
    </FigureFrame>
  )
}

export function AttnTimelineFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '九年时间线',
      title: '从一篇论文到一个产业',
      label: '2017 至 2026 年 Transformer 相关论文、模型与产业事件的时间线',
      rows: [
        {
          year: '2017–18',
          title: '奠基：从翻译到预训练',
          line1: '2017 · Attention Is All You Need（Transformer）',
          line2: '2018 · BERT · GPT-1',
        },
        {
          year: '2019–20',
          title: '规模化：更大的模型与可预测的收益',
          line1: '2019 · T5',
          line2: '2020 · GPT-3 · Scaling Laws · ViT',
        },
        {
          year: '2021–22',
          title: '对齐、产品与扩散',
          line1: '2021 · CLIP · AlphaFold 2 · RoPE',
          line2: '2022 · Chinchilla · InstructGPT · ChatGPT · DiT',
        },
        {
          year: '2023–24',
          title: '多模态与开放权重',
          line1: '2023 · GPT-4 · Llama 2 · Mixtral · Mamba',
          line2: '2024 · GPT-4o · o1 · AlphaFold 3 · Sora',
        },
        {
          year: '2025–26',
          title: '推理、长程 Agent 与算力产业',
          line1: '2025 · DeepSeek-R1 · Claude 4 · Gemini 3',
          line2: '2026 · V4 · Qwen4 · GLM-5 · Kimi K3 · GPT-6.3 Astra · Gemini 4 Neon · Claude Opus 5',
        },
      ],
      caption:
        '按时间顺序串起正文提到的主要论文、模型与产品，帮助把第 1–5 章的技术线索和第 6–10 章的产业线索放在同一张图上。节点年份以正文叙述与参考资料为准；同一时期的条目按论文或产品出现的大致时间排列。',
    },
    {
      kicker: 'Nine-year timeline',
      title: 'From one paper to an industry',
      label: 'Timeline of Transformer papers, models, and industry events from 2017 to 2026',
      rows: [
        {
          year: '2017–18',
          title: 'Foundations: from translation to pretraining',
          line1: '2017 · Attention Is All You Need (Transformer)',
          line2: '2018 · BERT · GPT-1',
        },
        {
          year: '2019–20',
          title: 'Scaling: bigger models, predictable gains',
          line1: '2019 · T5',
          line2: '2020 · GPT-3 · Scaling Laws · ViT',
        },
        {
          year: '2021–22',
          title: 'Alignment, products, and diffusion',
          line1: '2021 · CLIP · AlphaFold 2 · RoPE',
          line2: '2022 · Chinchilla · InstructGPT · ChatGPT · DiT',
        },
        {
          year: '2023–24',
          title: 'Multimodal models and open weights',
          line1: '2023 · GPT-4 · Llama 2 · Mixtral · Mamba',
          line2: '2024 · GPT-4o · o1 · AlphaFold 3 · Sora',
        },
        {
          year: '2025–26',
          title: 'Reasoning, long-horizon agents, and the compute industry',
          line1: '2025 · DeepSeek-R1 · Claude 4 · Gemini 3',
          line2: '2026 · V4 · Qwen4 · GLM-5 · Kimi K3 · GPT-6.3 Astra · Gemini 4 Neon · Claude Opus 5',
        },
      ],
      caption:
        'The main papers, models, and products mentioned in the article, arranged in time, so the technical thread of chapters 1–5 and the industry thread of chapters 6–10 sit on one page. Years follow the article text and references; items within a period are ordered approximately by publication or release.',
    },
  )
  const ys = [66, 138, 210, 282, 354]
  return (
    <FigureFrame fig="FIG. 5.2" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={426}>
      <line x1={100} y1={46} x2={100} y2={372} stroke="var(--ni-line)" />
      {L.rows.map((row, index) => (
        <g key={row.year}>
          <circle
            cx={100}
            cy={ys[index]}
            r={index === 4 ? 5.5 : 5}
            fill={index === 4 ? 'var(--ni-amber)' : 'var(--ni-mint)'}
          />
          <text
            x={84}
            y={ys[index] + 4}
            textAnchor="end"
            fontSize={10.5}
            fill={index === 4 ? 'var(--ni-amber)' : 'var(--ni-mint)'}
            className="art-fig-mono"
          >
            {row.year}
          </text>
          <text x={122} y={ys[index] - 2} fontSize={13.5} fontWeight={500} fill="var(--ni-ink)">
            {row.title}
          </text>
          <text x={122} y={ys[index] + 17} fontSize={10.8} fill="var(--ni-muted)" className="art-fig-mono">
            {row.line1}
          </text>
          <text x={122} y={ys[index] + 34} fontSize={10.8} fill="var(--ni-muted)" className="art-fig-mono">
            {row.line2}
          </text>
        </g>
      ))}
    </FigureFrame>
  )
}

export function AttnFlywheelFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '算力回路',
      title: '钱、算力与电力怎样转起来',
      label:
        'AI 算力与收入反馈回路示意图：资本开支、数据中心与电力、芯片与算力、模型能力、产品与用量、收入六个环节首尾相接',
      centerTag: 'REINFORCING LOOP',
      centerTitle: '算力—收入回路',
      center1: '收入再投入下一轮算力，',
      center2: '任一环节受限，整圈都会减速。',
      powerTag: '电力 · 土地 · 芯片',
      revTag: '订阅 · API · 广告',
      nodes: [
        { title: '资本开支', note: '2026E 四大科技公司 > $650B', accent: 'mint' as const },
        { title: '数据中心与电力', note: '415 → 945 TWh（2024–2030E）', accent: 'mint' as const },
        { title: '芯片与算力', note: '训练集群 + 推理集群', accent: 'mint' as const },
        { title: '模型能力', note: '更大规模 · 后训练 · 推理', accent: 'mint' as const },
        { title: '产品与用量', note: 'ChatGPT · Claude Code · 豆包', accent: 'mint' as const },
        { title: '收入', note: 'Anthropic 年化 ≈ $81B', accent: 'amber' as const },
      ],
      caption:
        '把第 9 章的数字放进一个简化回路：资本开支建设数据中心与算力，训练与服务模型，产品带来用量和收入，收入再投入下一轮算力。2026 年四大科技公司资本开支约 6500 亿美元是预测值，Anthropic 年化收入约 810 亿美元是 2026 年 10 月底口径，电力数据来自 IEA 2025 年报告。回路用于解释正文中的相互强化关系，并非严格的因果估计；电力接入、芯片供应与需求变化都会让某一环减速。',
    },
    {
      kicker: 'The compute loop',
      title: 'How money, compute, and power reinforce each other',
      label:
        'AI compute-and-revenue loop: capital expenditure, data centers and power, chips and compute, model capability, products and usage, and revenue',
      centerTag: 'REINFORCING LOOP',
      centerTitle: 'The compute–revenue loop',
      center1: 'Revenue funds the next round of compute;',
      center2: 'any bottleneck slows the whole loop.',
      powerTag: 'power · land · chips',
      revTag: 'subs · API · ads',
      nodes: [
        { title: 'Capital expenditure', note: '2026E four tech giants > $650B', accent: 'mint' as const },
        { title: 'Data centers & power', note: '415 → 945 TWh (2024–2030E)', accent: 'mint' as const },
        { title: 'Chips & compute', note: 'training + inference fleets', accent: 'mint' as const },
        { title: 'Model capability', note: 'scale · post-training · reasoning', accent: 'mint' as const },
        { title: 'Products & usage', note: 'ChatGPT · Claude Code · Doubao', accent: 'mint' as const },
        { title: 'Revenue', note: 'Anthropic annualized ≈ $81B', accent: 'amber' as const },
      ],
      caption:
        'The numbers from chapter 9 placed in a simplified loop: capital expenditure builds data centers and compute, which train and serve models; products turn capability into usage and revenue; revenue funds the next round of compute. The roughly $650B of 2026 capital expenditure by Microsoft, Alphabet, Amazon, and Meta is a forecast, Anthropic’s roughly $81B annualized revenue is as of October 2026, and the electricity figures come from the IEA’s 2025 report. The loop explains the reinforcing relationships in the text; it is not a causal estimate, and grid connections, chip supply, and demand can each slow it down.',
    },
  )
  const boxes = [
    { x: 348, y: 28, w: 204, h: 66 },
    { x: 664, y: 106, w: 204, h: 66 },
    { x: 664, y: 274, w: 204, h: 66 },
    { x: 348, y: 354, w: 204, h: 66 },
    { x: 32, y: 274, w: 204, h: 66 },
    { x: 32, y: 106, w: 204, h: 66 },
  ]
  const arrow = (tone: 'mint' | 'amber') => arrowUrl('attn-fly', tone)
  return (
    <FigureFrame fig="FIG. 9.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={446}>
      <ArrowDefs id="attn-fly" />
      {boxes.map((box, index) => {
        const node = L.nodes[index]
        const accent = node.accent === 'amber' ? 'var(--ni-amber)' : 'var(--ni-mint)'
        return (
          <g key={node.title}>
            <rect x={box.x} y={box.y} width={box.w} height={box.h} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
            <text
              x={box.x + box.w - 12}
              y={box.y + 18}
              textAnchor="end"
              fontSize={9.8}
              fill={accent}
              className="art-fig-mono"
            >
              {String(index + 1).padStart(2, '0')}
            </text>
            <text x={box.x + 14} y={box.y + 35} fontSize={12.6} fontWeight={500} fill="var(--ni-ink)">
              {node.title}
            </text>
            <text x={box.x + 14} y={box.y + 53} fontSize={10.1} fill="var(--ni-muted)">
              {node.note}
            </text>
          </g>
        )
      })}
      <path
        d="M 552 61 H 602 Q 614 61 614 73 V 127 Q 614 139 626 139 H 660"
        fill="none"
        stroke="var(--ni-mint)"
        strokeWidth={1.4}
        markerEnd={arrow('mint')}
      />
      <line x1={766} y1={172} x2={766} y2={269} stroke="var(--ni-mint)" strokeWidth={1.4} markerEnd={arrow('mint')} />
      <path
        d="M 664 307 H 616 Q 604 307 604 319 V 375 Q 604 387 592 387 H 557"
        fill="none"
        stroke="var(--ni-mint)"
        strokeWidth={1.4}
        markerEnd={arrow('mint')}
      />
      <path
        d="M 348 387 H 300 Q 288 387 288 375 V 319 Q 288 307 276 307 H 241"
        fill="none"
        stroke="var(--ni-mint)"
        strokeWidth={1.4}
        markerEnd={arrow('mint')}
      />
      <line x1={134} y1={274} x2={134} y2={177} stroke="var(--ni-mint)" strokeWidth={1.4} markerEnd={arrow('mint')} />
      <path
        d="M 236 139 H 288 Q 300 139 300 127 V 73 Q 300 61 312 61 H 343"
        fill="none"
        stroke="var(--ni-amber)"
        strokeWidth={1.5}
        markerEnd={arrow('amber')}
      />
      <text x={778} y={226} fontSize={9.8} fill="var(--ni-muted)">
        {L.powerTag}
      </text>
      <text x={148} y={226} fontSize={9.8} fill="var(--ni-muted)">
        {L.revTag}
      </text>
      <text x={450} y={214} textAnchor="middle" fontSize={10} fill="var(--ni-mint)" className="art-fig-mono">
        {L.centerTag}
      </text>
      <text x={450} y={242} textAnchor="middle" fontSize={15} fontWeight={500} fill="var(--ni-ink)">
        {L.centerTitle}
      </text>
      <text x={450} y={268} textAnchor="middle" fontSize={10.7} fill="var(--ni-muted)">
        {L.center1}
      </text>
      <text x={450} y={286} textAnchor="middle" fontSize={10.7} fill="var(--ni-muted)">
        {L.center2}
      </text>
    </FigureFrame>
  )
}

export function AttnValueStackFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '价值分配',
      title: '五层价值栈：利润池落在哪一层',
      label:
        'Transformer 产业五层价值栈，从应用与 Agent 到能源与数据中心，并在右侧标出各层在 2023 至 2026 年的利润位置与约束',
      caption:
        '从上往下读：越靠近用户，越需要接入真实系统、承担责任与合规审计；越往下，越受电力、土地与芯片约束。2023 至 2024 年利润主要集中在芯片与系统层，2025 至 2026 年模型层出现高收入公司，同时继续向应用、芯片与数据中心延伸。',
      axis: '越往下越依赖电力、土地与芯片',
      rows: [
        {
          title: '应用与 Agent',
          notes: ['ChatGPT、Claude Code、Copilot、豆包、可灵、行业 SaaS'],
          callout: ['机会在接入真实系统、承担结果责任', '与合规审计的环节'],
          tone: 'mint',
        },
        {
          title: '模型层',
          notes: ['OpenAI、Anthropic、Google、Meta', 'DeepSeek、Qwen、Kimi、GLM、MiniMax'],
          callout: ['2025–26 出现高收入公司', '只卖 token 的利润变薄'],
          tone: 'mint',
        },
        {
          title: '云与推理平台',
          notes: ['Azure、AWS、Google Cloud、阿里云、火山引擎、CoreWeave'],
          callout: ['承接推理需求', '云收入随 AI 用量增长'],
          tone: 'muted',
        },
        {
          title: '芯片与系统',
          notes: ['NVIDIA、Google TPU、Amazon Trainium、华为昇腾、寒武纪'],
          callout: ['2023–24 利润主要留在芯片层', '算力供应紧张推高毛利与市值'],
          tone: 'amber',
        },
        {
          title: '能源与数据中心',
          notes: ['电力、冷却、土地、网络、燃气轮机与核电'],
          callout: ['越往下越依赖物理条件', '与长期资本开支'],
          tone: 'amber',
        },
      ],
    },
    {
      kicker: 'Value distribution',
      title: 'Five-layer value stack: where profit pools landed',
      label:
        'The five-layer Transformer industry value stack, from applications and agents down to energy and data centers, with profit notes for 2023 to 2026',
      caption:
        'Read from top to bottom: closer to users, value depends on integrating real systems, owning outcomes, and passing compliance audits; further down, it depends on power, land, and chips. Profit concentrated in chips and systems in 2023–24; in 2025–26 model companies reached high revenue while extending into applications, chips, and data centers.',
      axis: 'further down = more dependent on power, land and chips',
      rows: [
        {
          title: 'Applications and Agents',
          notes: ['ChatGPT, Claude Code, Copilot, Doubao, Kling, vertical SaaS'],
          callout: ['Opportunity sits in real system integration,', 'outcome ownership and compliance audits'],
          tone: 'mint',
        },
        {
          title: 'Models',
          notes: ['OpenAI, Anthropic, Google, Meta', 'DeepSeek, Qwen, Kimi, GLM, MiniMax'],
          callout: ['2025–26 brought high-revenue companies', 'selling tokens alone gets thinner'],
          tone: 'mint',
        },
        {
          title: 'Cloud and Inference Platforms',
          notes: ['Azure, AWS, Google Cloud, Alibaba Cloud, Volcano Engine, CoreWeave'],
          callout: ['Absorbs inference demand', 'cloud revenue rises with AI usage'],
          tone: 'muted',
        },
        {
          title: 'Chips and Systems',
          notes: ['NVIDIA, Google TPU, Amazon Trainium, Huawei Ascend, Cambricon'],
          callout: ['2023–24 profit stayed mainly in chips', 'tight compute supply lifted margins'],
          tone: 'amber',
        },
        {
          title: 'Energy and Data Centers',
          notes: ['Electricity, cooling, land, networking, gas turbines, nuclear power'],
          callout: ['Physical constraints deepen further down', 'alongside long-lived capital spending'],
          tone: 'amber',
        },
      ],
    },
  )
  const arrow = (tone: 'muted' | 'mint' | 'amber') => arrowUrl('attn-value-stack', tone)
  const color = { mint: 'var(--ni-mint)', amber: 'var(--ni-amber)', muted: 'var(--ni-muted)' } as const
  const dim = { mint: 'var(--ni-mint-dim)', amber: 'var(--ni-amber-dim)', muted: 'var(--ni-line-2)' } as const

  return (
    <FigureFrame fig="FIG. 10.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={478}>
      <ArrowDefs id="attn-value-stack" />
      <line x1={30} y1={62} x2={30} y2={438} stroke="var(--ni-line)" strokeWidth={1.2} markerEnd={arrow('muted')} />
      <text x={17} y={250} fontSize={9.5} fill="var(--ni-muted)" textAnchor="middle" transform="rotate(-90 17 250)">
        {L.axis}
      </text>

      {L.rows.map((row, index) => {
        const y = 46 + index * 82
        const tone = row.tone as 'mint' | 'amber' | 'muted'
        return (
          <g key={row.title}>
            <rect x={60} y={y} width={466} height={66} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
            <rect x={60} y={y} width={3} height={66} fill={color[tone]} />
            <text x={78} y={y + 25} fontSize={13} fontWeight={500} fill="var(--ni-ink)">
              {row.title}
            </text>
            {row.notes.map((note, noteIndex) => (
              <text key={note} x={78} y={y + (45 + noteIndex * 13)} fontSize={9.8} fill="var(--ni-muted)">
                {note}
              </text>
            ))}
            <line
              x1={526}
              y1={y + 33}
              x2={566}
              y2={y + 33}
              stroke={color[tone]}
              strokeWidth={1.1}
              strokeDasharray="3 3"
            />
            <circle cx={566} cy={y + 33} r={2.4} fill={dim[tone]} stroke={color[tone]} strokeWidth={1} />
            <rect x={574} y={y} width={310} height={66} fill="var(--ni-panel-2)" stroke="var(--ni-line-2)" />
            {row.callout.map((line, lineIndex) => (
              <text
                key={line}
                x={590}
                y={y + (row.callout.length === 1 ? 38 : 28 + lineIndex * 16)}
                fontSize={10.2}
                fill={lineIndex === 0 ? 'var(--ni-ink)' : 'var(--ni-muted)'}
              >
                {line}
              </text>
            ))}
          </g>
        )
      })}
    </FigureFrame>
  )
}
