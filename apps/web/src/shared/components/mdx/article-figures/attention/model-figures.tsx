import { ArrowDefs, FigureFrame, SvgBox, arrowUrl, tr, type FigureLang } from '../frame'

export function AttnSequenceFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '序列建模',
      title: '位置之间怎样传话',
      label: '对比循环网络、卷积网络与自注意力三种结构的连接方式与路径长度',
      caption:
        '把三种层放在一起看：循环网络把位置串成一条链，第 t 步要等第 t−1 步；卷积用多层局部窗口逐层扩大视野；自注意力让任意两个位置在一步内直接交换信息。代价落在序列长度 n 上：循环层需要串行 n 步，自注意力需要 n×n 的两两分数（3.2 节）。',
      rnn: 'RNN 循环网络',
      rnnA: '串行：第 t 步等第 t−1 步',
      rnnB: '最远路径 O(n)',
      rnnArc: '传递 5 步',
      cnn: 'CNN 卷积网络',
      cnnA: '并行，但靠叠层扩大视野',
      cnnB: '最远路径 O(log_k n)',
      attn: '自注意力',
      attnA: '所有位置两两直连',
      attnB: '路径 O(1)，一次并行',
      attnArc: '一步直达',
    },
    {
      kicker: 'Sequence modeling',
      title: 'How positions pass information',
      label: 'Comparing how recurrent, convolutional, and self-attention layers connect positions',
      caption:
        'Three ways a layer lets positions exchange information: an RNN chains positions so step t waits for step t−1; a CNN stacks local windows to widen the receptive field; self-attention connects every pair in one step. The cost appears at sequence length n: recurrence needs n serial steps, while self-attention needs an n×n score matrix (§3.2).',
      rnn: 'RNN',
      rnnA: 'serial: step t waits for step t−1',
      rnnB: 'longest path O(n)',
      rnnArc: '5 hops end to end',
      cnn: 'CNN',
      cnnA: 'parallel; layers widen the view',
      cnnB: 'longest path O(log_k n)',
      attn: 'Self-attention',
      attnA: 'all positions directly connected',
      attnB: 'path O(1), one parallel pass',
      attnArc: 'one hop',
    },
  )
  const xs = [220, 332, 444, 556, 668, 780]
  const rnnY = 74
  const cnnTokenY = 288
  const cnnL1 = [276, 500, 724]
  const cnnL2 = [388, 612]
  const attnY = 396
  const attnOffsets = [18, -18, 18, -18, 18, -18]
  const attnCenters = xs.map((x, index) => ({ x, y: attnY + attnOffsets[index] }))
  const mesh: Array<{ x1: number; y1: number; x2: number; y2: number; hot: boolean }> = []
  for (let i = 0; i < attnCenters.length; i += 1) {
    for (let j = i + 1; j < attnCenters.length; j += 1) {
      mesh.push({
        x1: attnCenters[i].x,
        y1: attnCenters[i].y,
        x2: attnCenters[j].x,
        y2: attnCenters[j].y,
        hot: i === 3 || j === 3,
      })
    }
  }
  return (
    <FigureFrame fig="FIG. 1.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={462}>
      <ArrowDefs id="attn-seq" />
      <line x1={16} y1={132} x2={884} y2={132} stroke="var(--ni-line-2)" />
      <line x1={16} y1={316} x2={884} y2={316} stroke="var(--ni-line-2)" />

      <text x={16} y={68} fontSize={14} fontWeight={500} fill="var(--ni-ink)">
        {L.rnn}
      </text>
      <text x={16} y={91} fontSize={10.5} fill="var(--ni-muted)">
        {L.rnnA}
      </text>
      <text x={16} y={109} fontSize={10.5} fill="var(--ni-muted)">
        {L.rnnB}
      </text>
      {xs.slice(0, 5).map((x, index) => (
        <line
          key={`rnn-link-${index}`}
          x1={x + 20}
          y1={rnnY}
          x2={xs[index + 1] - 21}
          y2={rnnY}
          stroke="var(--ni-muted)"
          strokeWidth={1.3}
          markerEnd={arrowUrl('attn-seq', 'muted')}
        />
      ))}
      <path
        d={`M ${xs[0]} 55 Q 500 8 ${xs[5]} 55`}
        fill="none"
        stroke="var(--ni-amber)"
        strokeWidth={1.3}
        markerEnd={arrowUrl('attn-seq', 'amber')}
      />
      <text x={500} y={26} textAnchor="middle" fontSize={10.5} fill="var(--ni-amber)">
        {L.rnnArc}
      </text>
      {xs.map((x, index) => (
        <g key={`rnn-node-${index}`}>
          <circle cx={x} cy={rnnY} r={17} fill="var(--ni-bg)" stroke="var(--ni-line)" />
          <text x={x} y={rnnY + 4} textAnchor="middle" fontSize={10.5} fill="var(--ni-ink)" className="art-fig-mono">
            {index + 1}
          </text>
        </g>
      ))}

      <text x={16} y={216} fontSize={14} fontWeight={500} fill="var(--ni-ink)">
        {L.cnn}
      </text>
      <text x={16} y={239} fontSize={10.5} fill="var(--ni-muted)">
        {L.cnnA}
      </text>
      <text x={16} y={257} fontSize={10.5} fill="var(--ni-muted)">
        {L.cnnB}
      </text>
      {cnnL1.map((cx, index) => (
        <g key={`cnn-l1-lines-${index}`}>
          <line x1={xs[index * 2]} y1={cnnTokenY - 12} x2={cx} y2={256} stroke="var(--ni-line)" />
          <line x1={xs[index * 2 + 1]} y1={cnnTokenY - 12} x2={cx} y2={256} stroke="var(--ni-line)" />
        </g>
      ))}
      <line x1={cnnL1[0]} y1={234} x2={cnnL2[0]} y2={218} stroke="var(--ni-line)" />
      <line x1={cnnL1[1]} y1={234} x2={cnnL2[0]} y2={218} stroke="var(--ni-line)" />
      <line x1={cnnL1[1]} y1={234} x2={cnnL2[1]} y2={218} stroke="var(--ni-line)" />
      <line x1={cnnL1[2]} y1={234} x2={cnnL2[1]} y2={218} stroke="var(--ni-line)" />
      <line x1={cnnL2[0]} y1={196} x2={500} y2={176} stroke="var(--ni-line)" />
      <line x1={cnnL2[1]} y1={196} x2={500} y2={176} stroke="var(--ni-line)" />
      {xs.map((x, index) => (
        <g key={`cnn-token-${index}`}>
          <rect x={x - 12} y={cnnTokenY - 12} width={24} height={24} fill="var(--ni-bg)" stroke="var(--ni-line)" />
          <text
            x={x}
            y={cnnTokenY + 4}
            textAnchor="middle"
            fontSize={10}
            fill="var(--ni-muted)"
            className="art-fig-mono"
          >
            {index + 1}
          </text>
        </g>
      ))}
      {(
        [
          [cnnL1[0], 246, 'L1'],
          [cnnL1[1], 246, 'L1'],
          [cnnL1[2], 246, 'L1'],
          [cnnL2[0], 204, 'L2'],
          [cnnL2[1], 204, 'L2'],
          [500, 162, 'L3'],
        ] as const
      ).map(([cx, cy, tag]) => (
        <g key={`cnn-${tag}-${cx}`}>
          <rect x={cx - 19} y={cy - 12} width={38} height={24} fill="var(--ni-mint-dim)" stroke="var(--ni-mint)" />
          <text x={cx} y={cy + 4} textAnchor="middle" fontSize={9.5} fill="var(--ni-mint)" className="art-fig-mono">
            {tag}
          </text>
        </g>
      ))}

      <text x={16} y={396} fontSize={14} fontWeight={500} fill="var(--ni-ink)">
        {L.attn}
      </text>
      <text x={16} y={419} fontSize={10.5} fill="var(--ni-muted)">
        {L.attnA}
      </text>
      <text x={16} y={437} fontSize={10.5} fill="var(--ni-muted)">
        {L.attnB}
      </text>
      {mesh.map((line, index) => (
        <line
          key={`attn-mesh-${index}`}
          x1={line.x1}
          y1={line.y1}
          x2={line.x2}
          y2={line.y2}
          stroke={line.hot ? 'var(--ni-mint)' : 'var(--ni-line)'}
          strokeWidth={line.hot ? 1.3 : 1}
          opacity={line.hot ? 0.8 : 0.9}
        />
      ))}
      {attnCenters.map((center, index) => (
        <g key={`attn-node-${index}`}>
          <circle
            cx={center.x}
            cy={center.y}
            r={17}
            fill={index === 3 ? 'var(--ni-amber-dim)' : 'var(--ni-bg)'}
            stroke={index === 3 ? 'var(--ni-amber)' : 'var(--ni-line)'}
          />
          <text
            x={center.x}
            y={center.y + 4}
            textAnchor="middle"
            fontSize={10.5}
            fill="var(--ni-ink)"
            className="art-fig-mono"
          >
            {index + 1}
          </text>
        </g>
      ))}
      <text x={500} y={344} textAnchor="middle" fontSize={10.5} fill="var(--ni-mint)">
        {L.attnArc}
      </text>
    </FigureFrame>
  )
}

export function AttnArchitectureFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '整体结构',
      title: '编码器读完整句，解码器逐词写出',
      label: 'Transformer 编码器—解码器结构图，标出输入嵌入、位置编码、注意力子层、前馈网络、残差与输出概率',
      encoder: '编码器 × 6',
      decoder: '解码器 × 6',
      selfA: '多头',
      selfB: '自注意力',
      maskedA: '掩码多头',
      maskedB: '自注意力',
      cross: '交叉注意力',
      crossSub: 'Q 来自解码器 · K、V 来自编码器',
      ffn: '前馈网络',
      ffnSub: '512 → 2048 → 512',
      addNorm: 'Add & Norm',
      linear: '线性层 + Softmax',
      outputProb: '输出概率',
      outputTokens: 'I · love · cats · </s>',
      inputEmbed: '输入嵌入',
      outputEmbed: '输出嵌入',
      pe: '位置编码',
      encOut: '编码器输出 → K、V',
      inputs: '输入词元',
      outputs: '输出词元（右移一位）',
      tokensIn: ['我', '爱', '猫'],
      tokensOut: ['<BOS>', 'I', 'love', 'cats'],
      caption:
        '原版 Transformer 的完整数据流。编码器由 6 层堆叠，每层有多头自注意力与前馈网络；解码器多一个交叉注意力，查询来自解码器，键和值来自编码器。每个子层外都有残差连接与层归一化（2.6 节），底部的位置编码与词嵌入相加（2.5 节）。训练时右侧输出词元整体右移一位输入，推理时从起始符开始逐词生成。',
    },
    {
      kicker: 'Architecture',
      title: 'The encoder reads; the decoder writes',
      label:
        'Transformer encoder–decoder diagram with embeddings, positional encoding, attention sublayers, feed-forward networks, residuals, and output probabilities',
      encoder: 'ENCODER × 6',
      decoder: 'DECODER × 6',
      selfA: 'Multi-Head',
      selfB: 'Self-Attention',
      maskedA: 'Masked Multi-Head',
      maskedB: 'Self-Attention',
      cross: 'Cross-Attention',
      crossSub: 'Q: decoder · K,V: encoder',
      ffn: 'Feed Forward',
      ffnSub: '512 → 2048 → 512',
      addNorm: 'Add & Norm',
      linear: 'Linear + Softmax',
      outputProb: 'Output probabilities',
      outputTokens: 'I · love · cats · </s>',
      inputEmbed: 'Input Embedding',
      outputEmbed: 'Output Embedding',
      pe: 'Positional Encoding',
      encOut: 'encoder output → K, V',
      inputs: 'Input tokens',
      outputs: 'Output tokens (shifted right)',
      tokensIn: ['I', 'love', 'cats'],
      tokensOut: ['<BOS>', 'I', 'love', 'cats'],
      caption:
        'The complete data flow of the original Transformer. The encoder stacks six identical layers, each with multi-head self-attention and a feed-forward network. The decoder adds cross-attention, where queries come from the decoder and keys and values come from the encoder. Every sublayer sits inside a residual connection followed by layer normalization (§2.6), and positional encoding is added to the embeddings at the bottom (§2.5). During training the target tokens are shifted right and fed in as a whole; at inference the decoder starts from the beginning-of-sequence token and generates one token at a time.',
    },
  )
  const arrow = (tone: 'mint' | 'muted' | 'amber') => arrowUrl('attn-arch', tone)
  const inputRow = (tokens: string[], centerX: number, mono = false) => {
    const boxW = 42
    const gap = 6
    const total = tokens.length * boxW + (tokens.length - 1) * gap
    const start = centerX - total / 2
    return tokens.map((token, index) => {
      const x = start + index * (boxW + gap)
      return (
        <g key={`token-${centerX}-${index}`}>
          <rect x={x} y={580} width={boxW} height={26} fill="var(--ni-bg)" stroke="var(--ni-line)" />
          <text
            x={x + boxW / 2}
            y={597}
            textAnchor="middle"
            fontSize={mono ? 9.8 : 11}
            fill="var(--ni-ink)"
            className={mono ? 'art-fig-mono' : undefined}
          >
            {token}
          </text>
        </g>
      )
    })
  }
  return (
    <FigureFrame fig="FIG. 2.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={642}>
      <ArrowDefs id="attn-arch" />
      <rect x={112} y={204} width={278} height={224} fill="var(--ni-bg)" stroke="var(--ni-line)" />
      <text x={124} y={222} fontSize={10} fill="var(--ni-mint)" className="art-fig-mono">
        {L.encoder}
      </text>
      <SvgBox
        x={148}
        y={342}
        w={206}
        h={40}
        lines={[
          { text: L.selfA, size: 11.2 },
          { text: L.selfB, size: 11.2 },
        ]}
      />
      <SvgBox x={148} y={314} w={206} h={18} fill="var(--ni-panel-2)" lines={[{ text: L.addNorm, size: 10.2 }]} />
      <SvgBox
        x={148}
        y={256}
        w={206}
        h={40}
        lines={[
          { text: L.ffn, size: 11.2 },
          { text: L.ffnSub, size: 9.5, fill: 'var(--ni-muted)', mono: true },
        ]}
      />
      <SvgBox x={148} y={228} w={206} h={18} fill="var(--ni-panel-2)" lines={[{ text: L.addNorm, size: 10.2 }]} />
      <line x1={251} y1={428} x2={251} y2={385} stroke="var(--ni-muted)" strokeWidth={1.2} markerEnd={arrow('muted')} />
      <line x1={251} y1={342} x2={251} y2={334} stroke="var(--ni-muted)" strokeWidth={1.2} markerEnd={arrow('muted')} />
      <line x1={251} y1={314} x2={251} y2={299} stroke="var(--ni-muted)" strokeWidth={1.2} markerEnd={arrow('muted')} />
      <line x1={251} y1={256} x2={251} y2={249} stroke="var(--ni-muted)" strokeWidth={1.2} markerEnd={arrow('muted')} />
      <path
        d="M 251 400 L 126 400 L 126 323 L 146 323"
        fill="none"
        stroke="var(--ni-mint)"
        strokeWidth={1.2}
        markerEnd={arrow('mint')}
      />
      <path
        d="M 251 306 L 126 306 L 126 237 L 146 237"
        fill="none"
        stroke="var(--ni-mint)"
        strokeWidth={1.2}
        markerEnd={arrow('mint')}
      />

      <rect x={522} y={146} width={280} height={282} fill="var(--ni-bg)" stroke="var(--ni-line)" />
      <text x={534} y={164} fontSize={10} fill="var(--ni-mint)" className="art-fig-mono">
        {L.decoder}
      </text>
      <SvgBox
        x={558}
        y={360}
        w={208}
        h={40}
        lines={[
          { text: L.maskedA, size: 11.2 },
          { text: L.maskedB, size: 11.2 },
        ]}
      />
      <SvgBox x={558} y={332} w={208} h={18} fill="var(--ni-panel-2)" lines={[{ text: L.addNorm, size: 10.2 }]} />
      <SvgBox
        x={558}
        y={280}
        w={208}
        h={38}
        lines={[
          { text: L.cross, size: 11.2 },
          { text: L.crossSub, size: 9.2, fill: 'var(--ni-muted)' },
        ]}
      />
      <SvgBox x={558} y={252} w={208} h={18} fill="var(--ni-panel-2)" lines={[{ text: L.addNorm, size: 10.2 }]} />
      <SvgBox
        x={558}
        y={204}
        w={208}
        h={36}
        lines={[
          { text: L.ffn, size: 11.2 },
          { text: L.ffnSub, size: 9.3, fill: 'var(--ni-muted)', mono: true },
        ]}
      />
      <SvgBox x={558} y={176} w={208} h={18} fill="var(--ni-panel-2)" lines={[{ text: L.addNorm, size: 10.2 }]} />
      <line x1={662} y1={428} x2={662} y2={403} stroke="var(--ni-muted)" strokeWidth={1.2} markerEnd={arrow('muted')} />
      <line x1={662} y1={360} x2={662} y2={352} stroke="var(--ni-muted)" strokeWidth={1.2} markerEnd={arrow('muted')} />
      <line x1={662} y1={332} x2={662} y2={320} stroke="var(--ni-muted)" strokeWidth={1.2} markerEnd={arrow('muted')} />
      <line x1={662} y1={280} x2={662} y2={272} stroke="var(--ni-muted)" strokeWidth={1.2} markerEnd={arrow('muted')} />
      <line x1={662} y1={252} x2={662} y2={243} stroke="var(--ni-muted)" strokeWidth={1.2} markerEnd={arrow('muted')} />
      <line x1={662} y1={204} x2={662} y2={196} stroke="var(--ni-muted)" strokeWidth={1.2} markerEnd={arrow('muted')} />
      <line x1={662} y1={176} x2={662} y2={143} stroke="var(--ni-muted)" strokeWidth={1.2} markerEnd={arrow('muted')} />
      <path
        d="M 662 414 L 540 414 L 540 341 L 556 341"
        fill="none"
        stroke="var(--ni-mint)"
        strokeWidth={1.2}
        markerEnd={arrow('mint')}
      />
      <path
        d="M 662 325 L 540 325 L 540 261 L 556 261"
        fill="none"
        stroke="var(--ni-mint)"
        strokeWidth={1.2}
        markerEnd={arrow('mint')}
      />
      <path
        d="M 662 244 L 540 244 L 540 187 L 556 187"
        fill="none"
        stroke="var(--ni-mint)"
        strokeWidth={1.2}
        markerEnd={arrow('mint')}
      />
      <path
        d="M 251 228 L 251 186 L 508 186 L 508 299 L 554 299"
        fill="none"
        stroke="var(--ni-mint)"
        strokeWidth={1.3}
        markerEnd={arrow('mint')}
      />
      <text x={380} y={177} textAnchor="middle" fontSize={10.2} fill="var(--ni-mint)">
        {L.encOut}
      </text>

      <SvgBox x={558} y={104} w={208} h={36} fill="var(--ni-panel-2)" lines={[{ text: L.linear, size: 11.2 }]} />
      <line x1={662} y1={104} x2={662} y2={83} stroke="var(--ni-muted)" strokeWidth={1.2} markerEnd={arrow('muted')} />
      <text x={662} y={68} textAnchor="middle" fontSize={11.2} fill="var(--ni-ink)">
        {L.outputProb}
      </text>
      <text x={662} y={46} textAnchor="middle" fontSize={10.5} fill="var(--ni-amber)" className="art-fig-mono">
        {L.outputTokens}
      </text>

      {inputRow(L.tokensIn, 251)}
      <text x={251} y={623} textAnchor="middle" fontSize={10.5} fill="var(--ni-muted)">
        {L.inputs}
      </text>
      <line x1={251} y1={580} x2={251} y2={560} stroke="var(--ni-muted)" strokeWidth={1.2} markerEnd={arrow('muted')} />
      <SvgBox x={151} y={526} w={200} h={32} lines={[{ text: L.inputEmbed, size: 11 }]} />
      <line x1={251} y1={526} x2={251} y2={507} stroke="var(--ni-muted)" strokeWidth={1.2} markerEnd={arrow('muted')} />
      <circle cx={251} cy={492} r={13} fill="var(--ni-bg)" stroke="var(--ni-line)" />
      <line x1={244} y1={492} x2={258} y2={492} stroke="var(--ni-ink)" strokeWidth={1.3} />
      <line x1={251} y1={485} x2={251} y2={499} stroke="var(--ni-ink)" strokeWidth={1.3} />
      <SvgBox x={100} y={478} w={122} h={28} fill="var(--ni-panel-2)" lines={[{ text: L.pe, size: 10.2 }]} />
      <line x1={222} y1={492} x2={235} y2={492} stroke="var(--ni-muted)" strokeWidth={1.2} markerEnd={arrow('muted')} />
      <line x1={251} y1={479} x2={251} y2={431} stroke="var(--ni-muted)" strokeWidth={1.2} markerEnd={arrow('muted')} />

      {inputRow(L.tokensOut, 662, true)}
      <text x={662} y={623} textAnchor="middle" fontSize={10.5} fill="var(--ni-muted)">
        {L.outputs}
      </text>
      <line x1={662} y1={580} x2={662} y2={560} stroke="var(--ni-muted)" strokeWidth={1.2} markerEnd={arrow('muted')} />
      <SvgBox x={562} y={526} w={200} h={32} lines={[{ text: L.outputEmbed, size: 11 }]} />
      <line x1={662} y1={526} x2={662} y2={507} stroke="var(--ni-muted)" strokeWidth={1.2} markerEnd={arrow('muted')} />
      <circle cx={662} cy={492} r={13} fill="var(--ni-bg)" stroke="var(--ni-line)" />
      <line x1={655} y1={492} x2={669} y2={492} stroke="var(--ni-ink)" strokeWidth={1.3} />
      <line x1={662} y1={485} x2={662} y2={499} stroke="var(--ni-ink)" strokeWidth={1.3} />
      <SvgBox x={718} y={478} w={122} h={28} fill="var(--ni-panel-2)" lines={[{ text: L.pe, size: 10.2 }]} />
      <line x1={718} y1={492} x2={679} y2={492} stroke="var(--ni-muted)" strokeWidth={1.2} markerEnd={arrow('muted')} />
      <line x1={662} y1={479} x2={662} y2={431} stroke="var(--ni-muted)" strokeWidth={1.2} markerEnd={arrow('muted')} />
    </FigureFrame>
  )
}

export function AttnQkvFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '一次注意力',
      title: '从打分到加权求和',
      label: '一次注意力计算的手算流程：查询与三个键打分，缩放后经 softmax 得到权重，再加权混合三个值向量',
      stage1: '① 打分 q · k',
      stage2: '② 缩放 + softmax',
      stage3: '③ 加权求和',
      query: '查询：「追」',
      keyHeader: 'k = (2, 0) 等',
      dotHeader: 'q · k',
      scaledHeader: '缩放分',
      weightHeader: '权重',
      valueHeader: 'V 加权混合',
      outputLabel: '追的新表示',
      tokens: ['小猫', '追', '老鼠'],
      keys: ['(2, 0)', '(1, 1)', '(0, 1)'],
      values: ['(1, 0)', '(0, 1)', '(1, 1)'],
      scaled: ['2.83', '2.12', '0.71'],
      weights: [0.62, 0.31, 0.07],
      weighted: ['0.62 × (1, 0)', '0.31 × (0, 1)', '0.07 × (1, 1)'],
      caption:
        '用 2.2 节的手算例把注意力拆成三步：查询 q = (2, 1) 与三个键做点积得到 4、3、1；除以 √2 后经 softmax 变成 0.62、0.31、0.07 的权重；再按这些权重混合三个值向量，得到“追”的新表示 (0.69, 0.38)。这里用二维向量方便手算，实际每个头是 64 维，权重由训练学出来。',
    },
    {
      kicker: 'One attention pass',
      title: 'From scores to a weighted sum',
      label:
        'Worked attention example: query scores against three keys, scales and softmaxes into weights, then mixes three value vectors',
      stage1: '① score q · k',
      stage2: '② scale + softmax',
      stage3: '③ weighted sum',
      query: 'query: “chased”',
      keyHeader: 'k = (2, 0) etc.',
      dotHeader: 'q · k',
      scaledHeader: 'scaled',
      weightHeader: 'weight',
      valueHeader: 'weighted values',
      outputLabel: 'new “chased”',
      tokens: ['kitten', 'chased', 'mouse'],
      keys: ['(2, 0)', '(1, 1)', '(0, 1)'],
      values: ['(1, 0)', '(0, 1)', '(1, 1)'],
      scaled: ['2.83', '2.12', '0.71'],
      weights: [0.62, 0.31, 0.07],
      weighted: ['0.62 × (1, 0)', '0.31 × (0, 1)', '0.07 × (1, 1)'],
      caption:
        'The worked example from §2.2 in three steps: the query q = (2, 1) scores 4, 3, and 1 against the three keys; dividing by √2 and applying softmax turns those scores into weights 0.62, 0.31, and 0.07; mixing the three value vectors with those weights gives the new representation of “chased”, (0.69, 0.38). Two dimensions keep the arithmetic readable; a real head uses 64 dimensions, and the weights are learned from data.',
    },
  )
  const colors = ['var(--ni-mint)', 'var(--ni-amber)', 'var(--ni-muted)']
  const rows = [178, 226, 274]
  const rawDots = ['4', '3', '1']
  return (
    <FigureFrame fig="FIG. 2.2" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={368}>
      <ArrowDefs id="attn-qkv" />
      <text x={16} y={54} fontSize={10.5} fill="var(--ni-mint)" className="art-fig-mono">
        {L.stage1}
      </text>
      <text x={276} y={54} fontSize={10.5} fill="var(--ni-mint)" className="art-fig-mono">
        {L.stage2}
      </text>
      <text x={560} y={54} fontSize={10.5} fill="var(--ni-mint)" className="art-fig-mono">
        {L.stage3}
      </text>
      <rect x={16} y={80} width={244} height={256} fill="var(--ni-bg)" stroke="var(--ni-line)" />
      <rect x={276} y={80} width={268} height={256} fill="var(--ni-bg)" stroke="var(--ni-line)" />
      <rect x={560} y={80} width={324} height={256} fill="var(--ni-bg)" stroke="var(--ni-line)" />
      <line
        x1={260}
        y1={208}
        x2={273}
        y2={208}
        stroke="var(--ni-muted)"
        strokeWidth={1.2}
        markerEnd={arrowUrl('attn-qkv', 'muted')}
      />
      <line
        x1={544}
        y1={208}
        x2={557}
        y2={208}
        stroke="var(--ni-muted)"
        strokeWidth={1.2}
        markerEnd={arrowUrl('attn-qkv', 'muted')}
      />

      <text x={32} y={116} fontSize={14} fill="var(--ni-ink)" className="art-fig-mono">
        q = (2, 1)
      </text>
      <text x={246} y={116} textAnchor="end" fontSize={10.2} fill="var(--ni-muted)">
        {L.query}
      </text>
      <text x={34} y={146} fontSize={10} fill="var(--ni-muted)">
        key
      </text>
      <text x={246} y={146} textAnchor="end" fontSize={10} fill="var(--ni-muted)" className="art-fig-mono">
        {L.dotHeader}
      </text>
      {L.tokens.map((token, index) => (
        <g key={`qkv-left-${index}`}>
          <circle cx={36} cy={rows[index] - 4} r={3.5} fill={colors[index]} />
          <text x={48} y={rows[index]} fontSize={11.5} fill="var(--ni-ink)">
            {token}
          </text>
          <text x={106} y={rows[index]} fontSize={10.5} fill="var(--ni-muted)" className="art-fig-mono">
            k = {L.keys[index]}
          </text>
          <text x={246} y={rows[index]} textAnchor="end" fontSize={13} fill="var(--ni-ink)" className="art-fig-mono">
            {rawDots[index]}
          </text>
        </g>
      ))}

      <text x={292} y={116} fontSize={11.5} fill="var(--ni-ink)" className="art-fig-mono">
        softmax( score / √2 )
      </text>
      <text x={292} y={146} fontSize={10} fill="var(--ni-muted)">
        {L.scaledHeader}
      </text>
      <text x={540} y={146} textAnchor="end" fontSize={10} fill="var(--ni-muted)">
        {L.weightHeader}
      </text>
      {L.tokens.map((_, index) => {
        const barWidth = L.weights[index] * 140
        return (
          <g key={`qkv-mid-${index}`}>
            <circle cx={292} cy={rows[index] - 4} r={3.5} fill={colors[index]} />
            <text x={304} y={rows[index]} fontSize={11.5} fill="var(--ni-ink)" className="art-fig-mono">
              {L.scaled[index]}
            </text>
            <rect
              x={356}
              y={rows[index] - 11}
              width={140}
              height={22}
              fill="var(--ni-panel-2)"
              stroke="var(--ni-line-2)"
            />
            <rect x={356} y={rows[index] - 11} width={barWidth} height={22} fill={colors[index]} fillOpacity={0.82} />
            <text
              x={540}
              y={rows[index] + 4}
              textAnchor="end"
              fontSize={12.5}
              fill="var(--ni-ink)"
              className="art-fig-mono"
            >
              {Math.round(L.weights[index] * 100)}%
            </text>
          </g>
        )
      })}

      <text x={576} y={116} fontSize={10} fill="var(--ni-muted)">
        {L.valueHeader}
      </text>
      {L.tokens.map((_, index) => (
        <g key={`qkv-right-${index}`}>
          <circle cx={578} cy={rows[index] - 4} r={3.5} fill={colors[index]} />
          <text x={590} y={rows[index]} fontSize={11.5} fill="var(--ni-ink)" className="art-fig-mono">
            {L.weighted[index]}
          </text>
          <line x1={698} y1={rows[index] - 4} x2={722} y2={rows[index] - 4} stroke="var(--ni-line)" />
        </g>
      ))}
      <line x1={722} y1={174} x2={722} y2={282} stroke="var(--ni-line)" />
      <line
        x1={722}
        y1={234}
        x2={740}
        y2={234}
        stroke="var(--ni-amber)"
        strokeWidth={1.3}
        markerEnd={arrowUrl('attn-qkv', 'amber')}
      />
      <rect x={744} y={182} width={124} height={104} fill="var(--ni-panel-2)" stroke="var(--ni-mint)" />
      <text x={806} y={214} textAnchor="middle" fontSize={10.2} fill="var(--ni-muted)">
        {L.outputLabel}
      </text>
      <text x={806} y={246} textAnchor="middle" fontSize={13.5} fill="var(--ni-mint)" className="art-fig-mono">
        (0.69, 0.38)
      </text>
    </FigureFrame>
  )
}

export function AttnMultiHeadFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '多头注意力',
      title: '八次并行注意力，再拼回一个向量',
      label: '多头注意力示意图：512 维输入经 8 组 512 到 64 的投影进入 8 个注意力头，输出拼接回 512 维并经 W^O 混合',
      inputLabel: '输入 X',
      outputLabel: '输出',
      concatLabel: '拼接',
      dimLabel: '512 维',
      projTitle: '8 组投影',
      projSub: '对每个头分别计算 Q、K、V',
      headPrefix: 'H0',
      headText: '64 维 Q/K/V → 注意力 → 64 维输出',
      note: '8 个头输入相同、投影矩阵各自独立 · 总计算量与一个 512 维头相当',
      caption:
        '多头注意力把同一个 512 维输入经 8 组不同的 512→64 投影送进 8 个独立的注意力头，再把 8 份 64 维输出拼回 512 维，经 W^O 混合。8 个头共享输入但投影不同，各自可以关注不同关系；总参数量和计算量与一个完整宽度的头处在同一量级。',
    },
    {
      kicker: 'Multi-head attention',
      title: 'Eight parallel heads, concatenated back',
      label:
        'Multi-head attention diagram: a 512-dimensional input is projected by eight 512-to-64 maps into eight attention heads, concatenated to 512 dimensions, and mixed by W^O',
      inputLabel: 'Input X',
      outputLabel: 'Output',
      concatLabel: 'Concat',
      dimLabel: '512-d',
      projTitle: '8 projections',
      projSub: 'independent Q, K, V per head',
      headPrefix: 'H0',
      headText: '64-d Q/K/V → attention → 64-d out',
      note: 'same input, independent projections · total compute ≈ one 512-d head',
      caption:
        'Multi-head attention sends the same 512-dimensional input through eight different 512→64 projections into eight independent attention heads, then concatenates the eight 64-dimensional outputs back to 512 dimensions and mixes them with W^O. The heads share the input but not their projections, so they can attend to different relations; total parameters and compute stay on the same order as one full-width head.',
    },
  )
  const headCenters = Array.from({ length: 8 }, (_, index) => 82 + index * 40)
  const barY = 70
  const barBottom = 374
  const segmentHeight = (barBottom - barY) / 8
  const bar = (x: number, width: number) => (
    <g>
      {Array.from({ length: 8 }, (_, index) => (
        <rect
          key={index}
          x={x}
          y={barY + index * segmentHeight}
          width={width}
          height={segmentHeight}
          fill="var(--ni-mint)"
          fillOpacity={index % 2 === 0 ? 0.12 : 0.24}
        />
      ))}
      <rect x={x} y={barY} width={width} height={barBottom - barY} fill="none" stroke="var(--ni-line)" />
    </g>
  )
  return (
    <FigureFrame fig="FIG. 2.3" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={458}>
      <ArrowDefs id="attn-mh" />
      <text x={48} y={54} textAnchor="middle" fontSize={11.5} fill="var(--ni-ink)">
        {L.inputLabel}
      </text>
      {bar(30, 36)}
      <text x={48} y={398} textAnchor="middle" fontSize={10} fill="var(--ni-muted)" className="art-fig-mono">
        {L.dimLabel}
      </text>
      <line
        x1={66}
        y1={222}
        x2={89}
        y2={222}
        stroke="var(--ni-muted)"
        strokeWidth={1.2}
        markerEnd={arrowUrl('attn-mh', 'muted')}
      />
      <SvgBox
        x={92}
        y={154}
        w={144}
        h={136}
        fill="var(--ni-panel-2)"
        lines={[
          { text: L.projTitle, size: 12 },
          { text: 'W_i^Q · W_i^K · W_i^V', size: 9.4, mono: true, fill: 'var(--ni-muted)' },
          { text: '512 → 64', size: 10.2, mono: true, fill: 'var(--ni-mint)' },
          { text: L.projSub, size: 9.4, fill: 'var(--ni-muted)' },
        ]}
      />
      <line x1={236} y1={222} x2={246} y2={222} stroke="var(--ni-muted)" strokeWidth={1.2} />
      <line x1={246} y1={82} x2={246} y2={362} stroke="var(--ni-muted)" strokeWidth={1} />
      {headCenters.map((cy, index) => (
        <g key={`mh-row-${index}`}>
          <line
            x1={246}
            y1={cy}
            x2={276}
            y2={cy}
            stroke="var(--ni-muted)"
            strokeWidth={1.1}
            markerEnd={arrowUrl('attn-mh', 'muted')}
          />
          <rect x={278} y={cy - 16} width={322} height={32} fill="var(--ni-bg)" stroke="var(--ni-line)" />
          <text x={290} y={cy + 4} fontSize={10.5} fill="var(--ni-mint)" className="art-fig-mono">
            {L.headPrefix}
            {index + 1}
          </text>
          <text x={326} y={cy + 4} fontSize={10.8} fill="var(--ni-ink)">
            {L.headText}
          </text>
          <line x1={602} y1={cy} x2={614} y2={cy} stroke="var(--ni-muted)" strokeWidth={1} />
        </g>
      ))}
      <line x1={616} y1={82} x2={616} y2={362} stroke="var(--ni-muted)" strokeWidth={1} />
      <line
        x1={616}
        y1={222}
        x2={636}
        y2={222}
        stroke="var(--ni-muted)"
        strokeWidth={1.2}
        markerEnd={arrowUrl('attn-mh', 'muted')}
      />
      <text x={656} y={54} textAnchor="middle" fontSize={11.5} fill="var(--ni-ink)">
        {L.concatLabel}
      </text>
      {bar(638, 36)}
      <text x={656} y={398} textAnchor="middle" fontSize={10} fill="var(--ni-muted)" className="art-fig-mono">
        {L.dimLabel}
      </text>
      <line
        x1={674}
        y1={222}
        x2={693}
        y2={222}
        stroke="var(--ni-muted)"
        strokeWidth={1.2}
        markerEnd={arrowUrl('attn-mh', 'muted')}
      />
      <SvgBox
        x={696}
        y={178}
        w={94}
        h={88}
        fill="var(--ni-panel-2)"
        lines={[
          { text: 'W^O', size: 14, mono: true },
          { text: '512 × 512', size: 9.6, mono: true, fill: 'var(--ni-muted)' },
        ]}
      />
      <line
        x1={790}
        y1={222}
        x2={810}
        y2={222}
        stroke="var(--ni-muted)"
        strokeWidth={1.2}
        markerEnd={arrowUrl('attn-mh', 'muted')}
      />
      <text x={832} y={54} textAnchor="middle" fontSize={11.5} fill="var(--ni-ink)">
        {L.outputLabel}
      </text>
      {bar(814, 36)}
      <text x={832} y={398} textAnchor="middle" fontSize={10} fill="var(--ni-muted)" className="art-fig-mono">
        {L.dimLabel}
      </text>
      <text x={450} y={436} textAnchor="middle" fontSize={10.3} fill="var(--ni-muted)">
        {L.note}
      </text>
    </FigureFrame>
  )
}
