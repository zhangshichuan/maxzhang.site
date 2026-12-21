import { ArrowDefs, FigureFrame, SvgBox, arrowUrl, tr, type FigureLang } from '../frame'

export function AttnPositionFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '位置编码',
      title: '给每个位置一张波形编码卡',
      label: '位置编码热力图：横轴为维度，纵轴为位置，低维快速振荡，高维变化缓慢',
      rowAxis: '位置 pos →',
      colAxis: '维度序号 →',
      fast: '高频 · 变化快',
      slow: '低频 · 变化慢',
      legendTitle: '怎么读',
      legendRow: '行 = 位置（0–15）',
      legendCol: '列 = 维度（0–63）',
      legendLeft: '左：快速振荡，分辨相邻',
      legendRight: '右：变化很慢，编码远距',
      legendColor: '青绿正 · 琥珀负 · 空白近零',
      legendNote: 'd_model=512，取前 64 维',
      caption:
        '按 2.5 节公式计算并取色：横轴是维度（d_model=512 的前 64 维），纵轴是位置（0–15）。同一列频率固定，相邻的正弦、余弦成对出现；低维随位置快速振荡，高维变化缓慢，因此每个位置得到不同的数值组合。青绿表示正值，琥珀表示负值，颜色越实表示绝对值越接近 1。',
    },
    {
      kicker: 'Positional encoding',
      title: 'A waveform fingerprint for every position',
      label:
        'Positional-encoding heatmap: dimension on the x-axis and position on the y-axis, fast oscillation at low dimensions and slow change at high dimensions',
      rowAxis: 'position pos →',
      colAxis: 'dimension index →',
      fast: 'high frequency · fast',
      slow: 'low frequency · slow',
      legendTitle: 'HOW TO READ',
      legendRow: 'row = position (0–15)',
      legendCol: 'column = dimension (0–63)',
      legendLeft: 'left: fast, local changes',
      legendRight: 'right: slow, coarse distance',
      legendColor: 'mint + · amber − · blank ≈ 0',
      legendNote: 'd_model = 512, first 64 dims',
      caption:
        'Computed directly from the formula in §2.5: the x-axis runs over dimensions (the first 64 of d_model = 512) and the y-axis over positions (0–15). Each column keeps a fixed frequency, with sine and cosine alternating in pairs; low dimensions oscillate quickly from position to position while high dimensions change slowly, so every position receives a different combination of values. Mint marks positive values, amber marks negative values, and stronger color means the absolute value is closer to 1.',
    },
  )
  const cols = 64
  const rows = 16
  const cellW = 9
  const cellH = 11
  const x0 = 124
  const y0 = 92
  const gridW = cols * cellW
  const gridH = rows * cellH
  const cells: Array<{ pos: number; dim: number; value: number }> = []
  for (let pos = 0; pos < rows; pos += 1) {
    for (let dim = 0; dim < cols; dim += 1) {
      const pair = Math.floor(dim / 2)
      const angle = pos / Math.pow(10000, (2 * pair) / 512)
      const value = dim % 2 === 0 ? Math.sin(angle) : Math.cos(angle)
      cells.push({ pos, dim, value })
    }
  }
  return (
    <FigureFrame fig="FIG. 2.4" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={346}>
      <defs>
        <linearGradient id="attn-pos-grad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="var(--ni-amber)" stopOpacity="0.95" />
          <stop offset="0.5" stopColor="var(--ni-ink)" stopOpacity="0.04" />
          <stop offset="1" stopColor="var(--ni-mint)" stopOpacity="0.95" />
        </linearGradient>
      </defs>
      <text x={x0 + 8} y={62} fontSize={10.5} fill="var(--ni-muted)">
        {L.fast}
      </text>
      <text x={x0 + gridW - 8} y={62} textAnchor="end" fontSize={10.5} fill="var(--ni-muted)">
        {L.slow}
      </text>
      <line x1={x0} y1={72} x2={x0 + 150} y2={72} stroke="var(--ni-line)" />
      <line x1={x0 + 150} y1={72} x2={x0 + 150} y2={77} stroke="var(--ni-line)" />
      <line x1={x0} y1={72} x2={x0} y2={77} stroke="var(--ni-line)" />
      <line x1={x0 + gridW - 160} y1={72} x2={x0 + gridW} y2={72} stroke="var(--ni-line)" />
      <line x1={x0 + gridW} y1={72} x2={x0 + gridW} y2={77} stroke="var(--ni-line)" />
      <line x1={x0 + gridW - 160} y1={72} x2={x0 + gridW - 160} y2={77} stroke="var(--ni-line)" />
      <rect x={x0} y={y0} width={gridW} height={gridH} fill="var(--ni-panel-2)" stroke="var(--ni-line-2)" />
      {cells.map((cell) => {
        const magnitude = Math.abs(cell.value)
        return (
          <rect
            key={`pos-${cell.pos}-${cell.dim}`}
            x={x0 + cell.dim * cellW}
            y={y0 + cell.pos * cellH}
            width={cellW}
            height={cellH}
            fill={cell.value >= 0 ? 'var(--ni-mint)' : 'var(--ni-amber)'}
            fillOpacity={magnitude < 0.03 ? 0 : magnitude}
          />
        )
      })}
      {[0, 4, 8, 12, 15].map((pos) => (
        <text
          key={`pos-tick-${pos}`}
          x={x0 - 10}
          y={y0 + pos * cellH + 8.5}
          textAnchor="end"
          fontSize={10}
          fill="var(--ni-muted)"
          className="art-fig-mono"
        >
          {pos}
        </text>
      ))}
      {[0, 16, 32, 48, 63].map((dim) => (
        <text
          key={`dim-tick-${dim}`}
          x={x0 + dim * cellW + cellW / 2}
          y={y0 + gridH + 16}
          textAnchor="middle"
          fontSize={10}
          fill="var(--ni-muted)"
          className="art-fig-mono"
        >
          {dim}
        </text>
      ))}
      <text x={x0 + gridW / 2} y={y0 + gridH + 38} textAnchor="middle" fontSize={11} fill="var(--ni-muted)">
        {L.colAxis}
      </text>
      <text
        x={40}
        y={y0 + gridH / 2}
        textAnchor="middle"
        fontSize={11}
        fill="var(--ni-muted)"
        transform={`rotate(-90 40 ${y0 + gridH / 2})`}
      >
        {L.rowAxis}
      </text>

      <text x={712} y={100} fontSize={10} fill="var(--ni-mint)" className="art-fig-mono">
        {L.legendTitle}
      </text>
      <rect x={712} y={110} width={160} height={10} fill="url(#attn-pos-grad)" stroke="var(--ni-line-2)" />
      <text x={712} y={136} fontSize={10} fill="var(--ni-muted)" className="art-fig-mono">
        −1
      </text>
      <text x={792} y={136} textAnchor="middle" fontSize={10} fill="var(--ni-muted)" className="art-fig-mono">
        0
      </text>
      <text x={872} y={136} textAnchor="end" fontSize={10} fill="var(--ni-muted)" className="art-fig-mono">
        +1
      </text>
      {[L.legendRow, L.legendCol, L.legendLeft, L.legendRight].map((line, index) => (
        <text
          key={line}
          x={712}
          y={172 + index * 21}
          fontSize={10.4}
          fill={index < 2 ? 'var(--ni-ink)' : 'var(--ni-muted)'}
        >
          {line}
        </text>
      ))}
      <text x={712} y={264} fontSize={10.2} fill="var(--ni-muted)">
        {L.legendColor}
      </text>
      <text x={712} y={288} fontSize={10.2} fill="var(--ni-muted)" className="art-fig-mono">
        {L.legendNote}
      </text>
    </FigureFrame>
  )
}

export function AttnBlockFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '一个编码器层',
      title: '注意力、前馈网络与两条捷径',
      label:
        '一个 Transformer 编码器层的结构：多头注意力、前馈网络、两次 Add & Norm 以及两条残差连接，FFN 中间层从 512 维放大到 2048 维',
      output: '输出 y（512 维）',
      input: '输入 x（512 维）',
      attention: '多头自注意力',
      attentionSub: '8 个头 × 64 维 · Q/K/V 来自同一个输入',
      ffn: '前馈网络（逐位置）',
      norm: 'Add & Norm',
      section1: '01 / ATTENTION',
      note1a: '词与词交换信息',
      note1b: '每个头 64 维，共 8 头',
      note1c: 'Q、K、V 来自同一个输入',
      section2: '02 / FEED FORWARD',
      note2a: '每个位置独立加工',
      note2b: '同一套参数在所有位置共享',
      note2c: '512 → 2048 → 512',
      section3: '03 / RESIDUAL + NORM',
      note3a: '残差：输出 = x + 子层(x)',
      note3b: '层归一化：每个词元内 512 维标准化',
      dimTitle: '维度 / WIDTH',
      dimInOut: '输入 / 输出',
      dimMid: 'FFN 中间层',
      dimNote1: '先放大 4 倍，',
      dimNote2: '再压回 512 维。',
      caption:
        '一个编码器层里有两段加工：多头注意力让每个词参考其他词，前馈网络对每个位置独立做 512→2048→512 的变换。两侧绕行的线是残差连接，子层输出与输入相加后再做 LayerNorm；图中画的是原论文的后置归一化顺序，后来的模型多改用先归一化再进子层的前置写法。',
    },
    {
      kicker: 'One encoder layer',
      title: 'Attention, feed-forward, and two shortcuts',
      label:
        'One Transformer encoder layer: multi-head attention, feed-forward network, two Add & Norm blocks, and two residual connections; the FFN expands 512 to 2048 dimensions',
      output: 'Output y (512-d)',
      input: 'Input x (512-d)',
      attention: 'Multi-Head Self-Attention',
      attentionSub: '8 heads × 64-d · Q/K/V from the same input',
      ffn: 'Feed Forward (per position)',
      norm: 'Add & Norm',
      section1: '01 / ATTENTION',
      note1a: 'positions exchange information',
      note1b: '8 heads × 64 dimensions',
      note1c: 'Q, K, V come from the same input',
      section2: '02 / FEED FORWARD',
      note2a: 'each position is processed separately',
      note2b: 'one parameter set shared by all positions',
      note2c: '512 → 2048 → 512',
      section3: '03 / RESIDUAL + NORM',
      note3a: 'residual: output = x + sublayer(x)',
      note3b: 'LayerNorm standardizes each token’s 512 dims',
      dimTitle: 'WIDTH',
      dimInOut: 'input / output',
      dimMid: 'FFN middle layer',
      dimNote1: 'expand 4×,',
      dimNote2: 'project back to 512.',
      caption:
        'An encoder layer has two processing steps: multi-head attention lets positions exchange information, and the feed-forward network applies the same 512→2048→512 transform to each position independently. The lines looping around the sides are residual connections: the sublayer output is added back to its input before LayerNorm. The diagram shows the original post-LN order; later models mostly switched to pre-LN, normalizing before the sublayer.',
    },
  )
  const arrow = (tone: 'mint' | 'muted' | 'amber') => arrowUrl('attn-block', tone)
  return (
    <FigureFrame fig="FIG. 2.5" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={544}>
      <ArrowDefs id="attn-block" />
      <text x={480} y={38} textAnchor="middle" fontSize={11.5} fill="var(--ni-ink)">
        {L.output}
      </text>
      <line x1={480} y1={146} x2={480} y2={56} stroke="var(--ni-muted)" strokeWidth={1.3} markerEnd={arrow('muted')} />

      <SvgBox x={340} y={146} w={280} h={22} fill="var(--ni-panel-2)" lines={[{ text: L.norm, size: 11 }]} />
      <SvgBox
        x={340}
        y={368}
        w={280}
        h={48}
        lines={[
          { text: L.attention, size: 12.5 },
          { text: L.attentionSub, size: 9.8, fill: 'var(--ni-muted)' },
        ]}
      />
      <SvgBox x={340} y={326} w={280} h={22} fill="var(--ni-panel-2)" lines={[{ text: L.norm, size: 11 }]} />
      <rect x={340} y={204} width={280} height={96} fill="var(--ni-bg)" stroke="var(--ni-line)" />
      <text x={480} y={222} textAnchor="middle" fontSize={12.5} fill="var(--ni-ink)">
        {L.ffn}
      </text>
      <SvgBox
        x={356}
        y={232}
        w={248}
        h={18}
        fill="var(--ni-panel-2)"
        lines={[{ text: 'Linear 512 → 2048', size: 10.2, mono: true }]}
      />
      <SvgBox
        x={356}
        y={255}
        w={248}
        h={14}
        fill="var(--ni-bg)"
        stroke="var(--ni-line-2)"
        lines={[{ text: 'ReLU', size: 9.5, mono: true, fill: 'var(--ni-muted)' }]}
      />
      <SvgBox
        x={356}
        y={274}
        w={248}
        h={18}
        fill="var(--ni-panel-2)"
        lines={[{ text: 'Linear 2048 → 512', size: 10.2, mono: true }]}
      />
      <line x1={480} y1={326} x2={480} y2={302} stroke="var(--ni-muted)" strokeWidth={1.2} markerEnd={arrow('muted')} />
      <line x1={480} y1={368} x2={480} y2={350} stroke="var(--ni-muted)" strokeWidth={1.2} markerEnd={arrow('muted')} />
      <line x1={480} y1={204} x2={480} y2={170} stroke="var(--ni-muted)" strokeWidth={1.2} markerEnd={arrow('muted')} />
      <line x1={480} y1={504} x2={480} y2={418} stroke="var(--ni-muted)" strokeWidth={1.3} markerEnd={arrow('muted')} />
      <text x={480} y={526} textAnchor="middle" fontSize={11.5} fill="var(--ni-ink)">
        {L.input}
      </text>

      <path
        d="M 480 446 L 286 446 L 286 337 L 338 337"
        fill="none"
        stroke="var(--ni-mint)"
        strokeWidth={1.3}
        markerEnd={arrow('mint')}
      />
      <text x={294} y={438} fontSize={10} fill="var(--ni-amber)" className="art-fig-mono">
        + x
      </text>
      <path
        d="M 480 312 L 664 312 L 664 158 L 622 158"
        fill="none"
        stroke="var(--ni-mint)"
        strokeWidth={1.3}
        markerEnd={arrow('mint')}
      />
      <text x={634} y={304} fontSize={10} fill="var(--ni-amber)" className="art-fig-mono">
        + x
      </text>

      <text x={20} y={374} fontSize={10} fill="var(--ni-mint)" className="art-fig-mono">
        {L.section1}
      </text>
      <text x={20} y={394} fontSize={11.5} fill="var(--ni-ink)">
        {L.note1a}
      </text>
      <text x={20} y={412} fontSize={10.3} fill="var(--ni-muted)">
        {L.note1b}
      </text>
      <text x={20} y={428} fontSize={10.3} fill="var(--ni-muted)">
        {L.note1c}
      </text>

      <text x={20} y={222} fontSize={10} fill="var(--ni-mint)" className="art-fig-mono">
        {L.section2}
      </text>
      <text x={20} y={243} fontSize={11.5} fill="var(--ni-ink)">
        {L.note2a}
      </text>
      <text x={20} y={261} fontSize={10.3} fill="var(--ni-muted)">
        {L.note2b}
      </text>
      <text x={20} y={279} fontSize={10.3} fill="var(--ni-mint)" className="art-fig-mono">
        {L.note2c}
      </text>

      <text x={20} y={118} fontSize={10} fill="var(--ni-mint)" className="art-fig-mono">
        {L.section3}
      </text>
      <text x={20} y={139} fontSize={11.5} fill="var(--ni-ink)">
        {L.note3a}
      </text>
      <text x={20} y={157} fontSize={10.3} fill="var(--ni-muted)">
        {L.note3b}
      </text>

      <text x={690} y={212} fontSize={10} fill="var(--ni-mint)" className="art-fig-mono">
        {L.dimTitle}
      </text>
      <text x={690} y={238} fontSize={10.3} fill="var(--ni-muted)">
        {L.dimInOut}
      </text>
      <rect
        x={690}
        y={246}
        width={44}
        height={14}
        fill="var(--ni-mint)"
        fillOpacity={0.45}
        stroke="var(--ni-mint)"
        strokeOpacity={0.5}
      />
      <text x={744} y={257} fontSize={10.5} fill="var(--ni-ink)" className="art-fig-mono">
        512
      </text>
      <text x={690} y={286} fontSize={10.3} fill="var(--ni-muted)">
        {L.dimMid}
      </text>
      <rect
        x={690}
        y={294}
        width={176}
        height={14}
        fill="var(--ni-mint)"
        fillOpacity={0.28}
        stroke="var(--ni-mint)"
        strokeOpacity={0.5}
      />
      <text x={698} y={305} fontSize={10.5} fill="var(--ni-ink)" className="art-fig-mono">
        2048
      </text>
      <text x={690} y={334} fontSize={10.2} fill="var(--ni-muted)">
        {L.dimNote1}
      </text>
      <text x={690} y={352} fontSize={10.2} fill="var(--ni-muted)">
        {L.dimNote2}
      </text>
    </FigureFrame>
  )
}

export function AttnMaskFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '因果掩码',
      title: '每个位置只能看见左边',
      label: '因果掩码矩阵：5 个词元的下三角可见、右上三角被设为负无穷',
      rowAxis: '查询 / 当前位置 →',
      colAxis: '键 / 可查看的位置 →',
      visible: '可见：参与 softmax（j ≤ i）',
      masked: '被掩码：分数 = −∞ → 权重 0',
      panelTitle: '第 3 个位置（love）只能读取前三个位置：',
      panelTokens: '<BOS> · I · love',
      panelNote1: 'cats 与 </s> 两列设为 −∞；',
      panelNote2: 'softmax 之后，这两列权重为 0。',
      formula: 'score(i, j) = −∞ if j > i',
      caption:
        '把 5 个词元的分数矩阵画出来：行是当前要预测的位置（查询），列是它允许查看的位置（键）。右上三角被设为 −∞，softmax 之后权重为 0；左下三角保留有限分数。训练时每一行可以同时计算，因为没有任何一行能看到右边的答案。',
    },
    {
      kicker: 'Causal mask',
      title: 'Each position sees only its left side',
      label:
        'Causal mask matrix: for five tokens the lower triangle is visible and the upper triangle is set to negative infinity',
      rowAxis: 'query / current position →',
      colAxis: 'key / visible position →',
      visible: 'visible: included in softmax (j ≤ i)',
      masked: 'masked: score = −∞ → weight 0',
      panelTitle: 'Position 3 (love) can read only the first three positions:',
      panelTokens: '<BOS> · I · love',
      panelNote1: 'cats and </s> are set to −∞;',
      panelNote2: 'after softmax, both weights are 0.',
      formula: 'score(i, j) = −∞ if j > i',
      caption:
        'The score matrix for five tokens: each row is the position being predicted (the query) and each column is a position it may read (the key). The upper triangle is set to −∞, so softmax gives those entries weight 0; the lower triangle keeps finite scores. Training can compute every row at once because no row can see an answer to its right.',
    },
  )
  const tokens = ['<BOS>', 'I', 'love', 'cats', '</s>']
  const x0 = 160
  const y0 = 104
  const step = 46
  return (
    <FigureFrame fig="FIG. 2.6" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={372}>
      <text x={x0 + (step * tokens.length) / 2} y={48} textAnchor="middle" fontSize={11} fill="var(--ni-muted)">
        {L.colAxis}
      </text>
      <text
        x={30}
        y={y0 + (step * tokens.length) / 2}
        textAnchor="middle"
        fontSize={11}
        fill="var(--ni-muted)"
        transform={`rotate(-90 30 ${y0 + (step * tokens.length) / 2})`}
      >
        {L.rowAxis}
      </text>
      {tokens.map((token, index) => (
        <text
          key={`col-${index}`}
          x={x0 + index * step + step / 2}
          y={y0 - 12}
          textAnchor="middle"
          fontSize={10.5}
          fill="var(--ni-ink)"
          className="art-fig-mono"
        >
          {token}
        </text>
      ))}
      {tokens.map((token, index) => (
        <text
          key={`row-${index}`}
          x={x0 - 12}
          y={y0 + index * step + step / 2 + 4}
          textAnchor="end"
          fontSize={10.5}
          fill="var(--ni-muted)"
          className="art-fig-mono"
        >
          {token}
        </text>
      ))}
      {tokens.map((_, row) =>
        tokens.map((__, col) => {
          const x = x0 + col * step + 2
          const y = y0 + row * step + 2
          const visible = col <= row
          return (
            <g key={`cell-${row}-${col}`}>
              <rect
                x={x}
                y={y}
                width={42}
                height={42}
                fill={visible ? 'var(--ni-mint)' : 'var(--ni-panel-2)'}
                fillOpacity={visible ? (col === row ? 0.42 : 0.2) : 1}
                stroke={visible ? 'var(--ni-mint)' : 'var(--ni-line-2)'}
                strokeOpacity={visible ? 0.45 : 1}
              />
              {visible ? (
                <circle cx={x + 21} cy={y + 21} r={col === row ? 4 : 2.8} fill="var(--ni-mint)" />
              ) : (
                <text
                  x={x + 21}
                  y={y + 25}
                  textAnchor="middle"
                  fontSize={12}
                  fill="var(--ni-muted-2)"
                  className="art-fig-mono"
                >
                  ×
                </text>
              )}
            </g>
          )
        }),
      )}
      <rect x={440} y={88} width={444} height={254} fill="var(--ni-bg)" stroke="var(--ni-line)" />
      <rect
        x={462}
        y={112}
        width={18}
        height={18}
        fill="var(--ni-mint)"
        fillOpacity={0.22}
        stroke="var(--ni-mint)"
        strokeOpacity={0.45}
      />
      <circle cx={471} cy={121} r={2.6} fill="var(--ni-mint)" />
      <text x={492} y={126} fontSize={11.5} fill="var(--ni-ink)">
        {L.visible}
      </text>
      <rect x={462} y={148} width={18} height={18} fill="var(--ni-panel-2)" stroke="var(--ni-line-2)" />
      <text x={471} y={162} textAnchor="middle" fontSize={11} fill="var(--ni-muted-2)" className="art-fig-mono">
        ×
      </text>
      <text x={492} y={162} fontSize={11.5} fill="var(--ni-ink)">
        {L.masked}
      </text>
      <line x1={458} y1={186} x2={866} y2={186} stroke="var(--ni-line-2)" />
      <text x={462} y={214} fontSize={12} fill="var(--ni-ink)">
        {L.panelTitle}
      </text>
      <text x={462} y={240} fontSize={12.5} fill="var(--ni-mint)" className="art-fig-mono">
        {L.panelTokens}
      </text>
      <text x={462} y={268} fontSize={11.2} fill="var(--ni-muted)">
        {L.panelNote1}
      </text>
      <text x={462} y={290} fontSize={11.2} fill="var(--ni-muted)">
        {L.panelNote2}
      </text>
      <text x={462} y={320} fontSize={10.5} fill="var(--ni-muted)" className="art-fig-mono">
        {L.formula}
      </text>
    </FigureFrame>
  )
}

export function AttnTrainInferFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '训练与推理',
      title: '一次并行算完，还是一词一词往下写',
      label: '对比训练时并行预测所有位置与推理时逐词自回归生成的流程',
      trainHead: 'TRAINING · 一次并行',
      trainSub: '目标句右移一位输入，所有位置同时预测',
      inferHead: 'INFERENCE · 逐词串行',
      inferSub: '没有答案可看，每一步只生成一个词元',
      trainInputLabel: '输入：目标句右移一位',
      trainNote1: '4 个位置在一次前向中同时算出；',
      trainNote2: '掩码保证谁都看不到右侧答案。',
      inferNote1: '每一步只多生成一个词元；',
      inferNote2: '已生成前缀的键、值可以缓存复用。',
      caption:
        '训练时正确答案已知，整句目标右移一位输入解码器，4 个位置靠掩码一次并行算出预测；推理时没有答案，模型从 <BOS> 开始每次只生成一个词元，再接到输入末尾。右边第 1 行输出 I，第 2 行把 I 接回输入再预测 love，依此类推；束搜索会同时保留多条候选。',
    },
    {
      kicker: 'Training vs. inference',
      title: 'One parallel pass, or a token at a time',
      label:
        'Comparing parallel next-token prediction during training with sequential autoregressive generation at inference',
      trainHead: 'TRAINING · ONE PARALLEL PASS',
      trainSub: 'target shifted right; every position predicted at once',
      inferHead: 'INFERENCE · TOKEN BY TOKEN',
      inferSub: 'no answer to look at; one token per step',
      trainInputLabel: 'input: target shifted right',
      trainNote1: 'All four positions are computed in one forward pass;',
      trainNote2: 'the mask hides every answer on the right.',
      inferNote1: 'One new token per step;',
      inferNote2: 'keys and values of the prefix are cached.',
      caption:
        'During training the right answer is known: the whole target is shifted right and fed to the decoder, and a causal mask lets all four positions be predicted in parallel. At inference there is no answer to look at: the model starts from <BOS>, generates one token, appends it to the input, and repeats. Row 1 on the right outputs I; row 2 feeds I back in and predicts love, and so on. Beam search keeps several candidate continuations at once.',
    },
  )
  const leftInputs = ['<BOS>', 'I', 'love', 'cats']
  const leftOutputs = ['I', 'love', 'cats', '</s>']
  const leftCenters = [113, 191, 269, 347]
  const steps: Array<{ inputs: string[]; output: string }> = [
    { inputs: ['<BOS>'], output: 'I' },
    { inputs: ['<BOS>', 'I'], output: 'love' },
    { inputs: ['<BOS>', 'I', 'love'], output: 'cats' },
    { inputs: ['<BOS>', 'I', 'love', 'cats'], output: '</s>' },
  ]
  const rowCenters = [130, 188, 246, 304]
  const chipWidth = (token: string) => {
    if (token === 'I') return 22
    if (token.length >= 5) return 46
    return 36
  }
  const arrow = (tone: 'mint' | 'amber') => arrowUrl('attn-ti', tone)
  return (
    <FigureFrame fig="FIG. 2.7" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={432}>
      <ArrowDefs id="attn-ti" />
      <rect x={20} y={30} width={420} height={372} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <rect x={460} y={30} width={420} height={372} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <text x={40} y={56} fontSize={10} fill="var(--ni-mint)" className="art-fig-mono">
        {L.trainHead}
      </text>
      <text x={40} y={82} fontSize={11} fill="var(--ni-muted)">
        {L.trainSub}
      </text>
      <text x={40} y={108} fontSize={10} fill="var(--ni-muted)">
        {L.trainInputLabel}
      </text>
      {leftInputs.map((token, index) => (
        <g key={`train-in-${index}`}>
          <rect
            x={leftCenters[index] - 34}
            y={120}
            width={68}
            height={32}
            fill="var(--ni-bg)"
            stroke="var(--ni-line)"
          />
          <text
            x={leftCenters[index]}
            y={140}
            textAnchor="middle"
            fontSize={10.5}
            fill="var(--ni-ink)"
            className="art-fig-mono"
          >
            {token}
          </text>
          <line
            x1={leftCenters[index]}
            y1={153}
            x2={leftCenters[index]}
            y2={224}
            stroke="var(--ni-mint)"
            strokeWidth={1.2}
            markerEnd={arrow('mint')}
          />
          <rect
            x={leftCenters[index] - 34}
            y={226}
            width={68}
            height={32}
            fill="var(--ni-mint-dim)"
            stroke="var(--ni-mint)"
            strokeOpacity={0.6}
          />
          <text
            x={leftCenters[index]}
            y={246}
            textAnchor="middle"
            fontSize={10.5}
            fill="var(--ni-ink)"
            className="art-fig-mono"
          >
            {leftOutputs[index]}
          </text>
        </g>
      ))}
      <text x={230} y={288} textAnchor="middle" fontSize={11} fill="var(--ni-muted)">
        {L.trainNote1}
      </text>
      <text x={230} y={308} textAnchor="middle" fontSize={11} fill="var(--ni-muted)">
        {L.trainNote2}
      </text>

      <text x={480} y={56} fontSize={10} fill="var(--ni-amber)" className="art-fig-mono">
        {L.inferHead}
      </text>
      <text x={480} y={82} fontSize={11} fill="var(--ni-muted)">
        {L.inferSub}
      </text>
      {steps.map((step, index) => {
        const cy = rowCenters[index]
        let cursor = 504
        return (
          <g key={`infer-step-${index}`}>
            <text x={478} y={cy + 4} fontSize={10} fill="var(--ni-muted-2)" className="art-fig-mono">
              {String(index + 1).padStart(2, '0')}
            </text>
            {step.inputs.map((token, tokenIndex) => {
              const width = chipWidth(token)
              const x = cursor
              cursor += width + 4
              return (
                <g key={`infer-${index}-${tokenIndex}`}>
                  <rect x={x} y={cy - 13} width={width} height={26} fill="var(--ni-bg)" stroke="var(--ni-line)" />
                  <text
                    x={x + width / 2}
                    y={cy + 4}
                    textAnchor="middle"
                    fontSize={10}
                    fill="var(--ni-ink)"
                    className="art-fig-mono"
                  >
                    {token}
                  </text>
                </g>
              )
            })}
            <line
              x1={672}
              y1={cy}
              x2={706}
              y2={cy}
              stroke="var(--ni-amber)"
              strokeWidth={1.2}
              markerEnd={arrow('amber')}
            />
            <rect
              x={718}
              y={cy - 13}
              width={46}
              height={26}
              fill={index === steps.length - 1 ? 'var(--ni-amber-dim)' : 'var(--ni-mint-dim)'}
              stroke={index === steps.length - 1 ? 'var(--ni-amber)' : 'var(--ni-mint)'}
              strokeOpacity={0.65}
            />
            <text x={741} y={cy + 4} textAnchor="middle" fontSize={10} fill="var(--ni-ink)" className="art-fig-mono">
              {step.output}
            </text>
          </g>
        )
      })}
      <text x={670} y={358} textAnchor="middle" fontSize={11} fill="var(--ni-muted)">
        {L.inferNote1}
      </text>
      <text x={670} y={378} textAnchor="middle" fontSize={11} fill="var(--ni-muted)">
        {L.inferNote2}
      </text>
    </FigureFrame>
  )
}
