import { ArrowDefs, FigureFrame, SvgArrow, SvgBox, tr, type FigureLang } from './frame'

/**
 * Article figures for fde-private-deployment-troubleshooting.
 *
 * 1. FdeTroubleTriageFigure — symptom-driven triage decision tree with nine layers, evidence, and stop/escalate conditions (FIG. 1.1).
 * 2. FdeTroubleNetworkBoundaryFigure — customer intranet zones, allowed and blocked flows, ports, TLS termination, and proxy env (FIG. 2.1).
 */

interface ToneLine {
  text: string
  size?: number
  fill?: string
}

function TonePanel({
  x,
  y,
  w,
  h,
  tone,
  lines,
}: {
  x: number
  y: number
  w: number
  h: number
  tone: 'amber' | 'red'
  lines: ToneLine[]
}) {
  const color = `var(--ni-${tone})`
  const gap = 3
  const total = lines.reduce((sum, line) => sum + (line.size ?? 10), 0) + gap * Math.max(lines.length - 1, 0)
  let cursor = y + h / 2 - total / 2
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill={color} fillOpacity={0.12} stroke={color} strokeOpacity={0.45} />
      {lines.map((line, index) => {
        const size = line.size ?? 10
        cursor += size
        const baseline = cursor - size * 0.24
        cursor += gap
        return (
          <text
            key={`${index}-${line.text}`}
            x={x + w / 2}
            y={baseline}
            textAnchor="middle"
            fontSize={size}
            fill={line.fill ?? 'var(--ni-ink)'}
          >
            {line.text}
          </text>
        )
      })}
    </g>
  )
}

export function FdeTroubleTriageFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '排障顺序',
      title: '从症状到起始层：九层检查、取证与停止条件',
      label:
        '症状驱动的排障决策树：左侧五个入口症状分别指向起始层，起不来指向 L1 进程，连不上指向 L2 监听与端口，变慢指向 L4 网络与 DNS 代理，高负载崩溃指向 L7 资源与显存，答错指向 L8 模型与数据；中间九层依次为进程、监听与端口、主机防火墙、网络与 DNS 代理、依赖与运行时、权限、资源与显存、模型与数据、应用逻辑，通过则向下进入下一层，失败则向右进入取证与自修或升级说明；左下角为证据包清单，底部为停止与升级条件',
      caption:
        '读图时从左侧症状找到起始层：起不来从 L1 进程查起，连不上从 L2 监听与端口查起，变慢从 L4 网络与代理查起，高负载崩溃从 L7 资源与显存查起，答错从 L8 模型与数据查起。每层先回答门上的问题，通过则沿左侧箭头进入下一层；失败时先按右栏取证，再决定自修或升级给客户网络、平台、安全、模型与研发负责人。同一层复测两次仍失败，或改动超出权限范围时停止试错，保留现场并升级。',
      topLeft: '现场排障决策树 · 先取证，再改一个变量',
      topRight: '从入口症状到起始层；失败即取证，再决定自修或升级',
      symptoms: [
        { title: '起不来', start: '从 L1 进程查起' },
        { title: '连不上', start: '从 L2 监听与端口查起' },
        { title: '变慢', start: '从 L4 网络与代理查起' },
        { title: '高负载崩溃', start: '从 L7 资源与显存查起' },
        { title: '答错', start: '从 L8 模型与数据查起' },
      ],
      layers: [
        {
          name: 'L1 进程',
          q: '进程在运行吗？退出码是什么？',
          evidence: '证据：退出码、journalctl、docker logs',
          action: '升级：平台或镜像负责人',
        },
        {
          name: 'L2 监听 / 端口',
          q: '端口在监听吗？映射到宿主了吗？',
          evidence: '证据：ss -lntp、docker port',
          action: '自修：改绑定地址与端口映射',
        },
        {
          name: 'L3 主机防火墙',
          q: '本机规则放行这个端口吗？',
          evidence: '证据：firewall-cmd --list-all、nft list ruleset',
          action: '升级：客户网络组',
        },
        {
          name: 'L4 网络 / DNS / 代理',
          q: '解析、路由、代理、TLS 通吗？',
          evidence: '证据：getent hosts、curl -v、NO_PROXY',
          action: '升级：客户网络组（DNS / 代理 / TLS）',
        },
        {
          name: 'L5 依赖 / 运行时',
          q: '锁文件、glibc、CUDA 匹配吗？',
          evidence: '证据：pip freeze、ldd --version、nvidia-smi',
          action: '自修：换离线包，记录版本差异',
        },
        {
          name: 'L6 权限',
          q: '属主、SELinux、RBAC 放行吗？',
          evidence: '证据：ls -lZ、getenforce、kubectl auth can-i',
          action: '升级：客户平台与安全组',
        },
        {
          name: 'L7 资源 / 显存',
          q: '显存、内存、磁盘够吗？',
          evidence: '证据：nvidia-smi、dmesg、OOMKilled 事件',
          action: '自修：降并发、上下文或分辨率',
        },
        {
          name: 'L8 模型 / 数据',
          q: '权重、版本、评测样本一致吗？',
          evidence: '证据：权重 SHA-256、评测样本 diff',
          action: '升级：模型与数据负责人',
        },
        {
          name: 'L9 应用逻辑',
          q: '最小复现能复现问题吗？',
          evidence: '证据：trace_id、请求日志、最小复现脚本',
          action: '升级：研发负责人',
        },
      ],
      pass: '通过',
      fail: '失败',
      pack: ['证据包', '时间 · 版本', '命令 · 日志', '与正常主机差异'],
      stopTitle:
        '停止 / 升级：同一层复测 2 次仍失败，或需要改客户网络、权限与数据 → 保留现场证据，停止试错，升级给对应负责人',
      stopNote: '通过：进入下一层；一次只改一个变量，每次改动后回到当前层复测',
    },
    {
      kicker: 'Triage order',
      title: 'From symptom to starting layer: nine checks, evidence, and stop conditions',
      label:
        'Symptom-driven triage decision tree: five entry symptoms on the left point to their starting layers, with cannot start at L1 process, unreachable at L2 listen and port, slow at L4 network and DNS proxy, crash under load at L7 resources and VRAM, and wrong answer at L8 model and data; the nine middle layers are process, listen and port, host firewall, network DNS proxy, dependencies and runtime, permissions, resources and VRAM, model and data, and app logic; passing moves down to the next layer and failing branches right to evidence and a fix or escalate action; an evidence pack checklist sits at lower left and stop and escalation conditions run along the bottom',
      caption:
        'Read from the symptoms on the left to find the starting layer: cannot start begins at L1 process, unreachable at L2 listen and port, slow at L4 network and proxy, crash under load at L7 resources and VRAM, and wrong answer at L8 model and data. Answer the question on each gate first; pass moves down along the left arrow, and on failure capture evidence in the right column before fixing locally or escalating to the customer network, platform, security, model, or engineering owner. When two retests on the same layer fail or a change exceeds your scope, stop guessing, keep the scene, and escalate.',
      topLeft: 'Field triage decision tree · capture first, change one variable',
      topRight: 'Symptom to starting layer; on failure capture evidence, then fix or escalate',
      symptoms: [
        { title: "Won't start", start: 'Start at L1 process' },
        { title: 'Unreachable', start: 'Start at L2 ports' },
        { title: 'Slow', start: 'Start at L4 proxy/DNS' },
        { title: 'Crash under load', start: 'Start at L7 VRAM' },
        { title: 'Wrong answer', start: 'Start at L8 model/data' },
      ],
      layers: [
        {
          name: 'L1 Process',
          q: 'Is the process running? Exit code?',
          evidence: 'Evidence: exit code, journalctl, docker logs',
          action: 'Escalate: platform or image owner',
        },
        {
          name: 'L2 Listen & port',
          q: 'Is it listening? Is the port mapped?',
          evidence: 'Evidence: ss -lntp, docker port',
          action: 'Fix: bind address and port mapping',
        },
        {
          name: 'L3 Host firewall',
          q: 'Does the host firewall allow the port?',
          evidence: 'Evidence: firewall-cmd --list-all, nft ruleset',
          action: 'Escalate: customer network team',
        },
        {
          name: 'L4 Network / DNS / proxy',
          q: 'Resolve, route, proxy, and TLS OK?',
          evidence: 'Evidence: getent hosts, curl -v, NO_PROXY',
          action: 'Escalate: network team (DNS/proxy/TLS)',
        },
        {
          name: 'L5 Dependencies / runtime',
          q: 'Lockfile, glibc, CUDA runtime match?',
          evidence: 'Evidence: pip freeze, ldd, nvidia-smi',
          action: 'Fix: swap offline bundle, log versions',
        },
        {
          name: 'L6 Permissions',
          q: 'Owner, SELinux, and RBAC allow it?',
          evidence: 'Evidence: ls -lZ, getenforce, auth can-i',
          action: 'Escalate: platform and security team',
        },
        {
          name: 'L7 Resources / VRAM',
          q: 'Enough VRAM, RAM, and disk headroom?',
          evidence: 'Evidence: nvidia-smi, dmesg, OOMKilled',
          action: 'Fix: lower concurrency or context',
        },
        {
          name: 'L8 Model / data',
          q: 'Weights, versions, and samples match?',
          evidence: 'Evidence: weight SHA-256, eval diff',
          action: 'Escalate: model and data owners',
        },
        {
          name: 'L9 App logic',
          q: 'Does the minimal reproduction pass?',
          evidence: 'Evidence: trace_id, logs, minimal repro',
          action: 'Escalate: service owner',
        },
      ],
      pass: 'Pass',
      fail: 'Fail',
      pack: ['Evidence pack', 'Time · versions', 'Commands · logs', 'Diff vs working host'],
      stopTitle:
        'Stop / escalate: two failed retests on the same layer, or a change outside your scope → keep the evidence, stop guessing, escalate to the owner',
      stopNote:
        'Pass: move to the next layer; change one variable at a time and retest the current layer after each change',
    },
  )

  const symptomY = [96, 154, 270, 444, 502]
  const layerY = (index: number) => 96 + index * 58

  return (
    <FigureFrame fig="FIG. 1.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={690}>
      <ArrowDefs id="fde-trouble-triage" />
      <text x={16} y={28} fontSize={10} fill="var(--ni-amber)">
        {L.topLeft}
      </text>
      <text x={884} y={28} fontSize={10} textAnchor="end" fill="var(--ni-muted)">
        {L.topRight}
      </text>

      {L.symptoms.map((symptom, index) => {
        const y = symptomY[index]
        return (
          <g key={symptom.title}>
            <SvgBox
              x={16}
              y={y}
              w={156}
              h={46}
              lines={[
                { text: symptom.title, size: 11 },
                { text: symptom.start, size: 10, fill: 'var(--ni-muted)' },
              ]}
            />
            <SvgArrow
              id="fde-trouble-triage"
              d={`M 172 ${y + 23} L 210 ${y + 23}`}
              tone="muted"
              width={1.2}
              opacity={0.65}
            />
          </g>
        )
      })}

      <SvgBox
        x={16}
        y={334}
        w={156}
        h={80}
        lines={[
          { text: L.pack[0], size: 11 },
          { text: L.pack[1], size: 10, fill: 'var(--ni-muted)' },
          { text: L.pack[2], size: 10, fill: 'var(--ni-muted)' },
          { text: L.pack[3], size: 10, fill: 'var(--ni-muted)' },
        ]}
      />

      {L.layers.map((layer, index) => {
        const y = layerY(index)
        return (
          <g key={layer.name}>
            <SvgBox
              x={210}
              y={y}
              w={330}
              h={46}
              lines={[
                { text: layer.name, size: 11.5 },
                { text: layer.q, size: 10, fill: 'var(--ni-muted)' },
              ]}
            />
            <SvgArrow
              id="fde-trouble-triage"
              d={`M 540 ${y + 23} L 580 ${y + 23}`}
              tone="amber"
              width={1.2}
              opacity={0.65}
            />
            <text x={560} y={y + 16} fontSize={10} textAnchor="middle" fill="var(--ni-amber)">
              {L.fail}
            </text>
            <rect x={580} y={y} width={304} height={46} fill="var(--ni-bg)" stroke="var(--ni-line)" />
            <text x={592} y={y + 19} fontSize={10} fill="var(--ni-ink)">
              {layer.evidence}
            </text>
            <text x={592} y={y + 35} fontSize={10} fill="var(--ni-amber)">
              {layer.action}
            </text>
            {index < L.layers.length - 1 ? (
              <>
                <SvgArrow id="fde-trouble-triage" d={`M 375 ${y + 46} L 375 ${y + 58}`} tone="mint" width={1.2} />
                <text x={384} y={y + 55} fontSize={10} fill="var(--ni-muted)">
                  {L.pass}
                </text>
              </>
            ) : null}
          </g>
        )
      })}

      <rect
        x={16}
        y={622}
        width={868}
        height={46}
        fill="var(--ni-amber)"
        fillOpacity={0.12}
        stroke="var(--ni-amber)"
        strokeOpacity={0.45}
      />
      <text x={28} y={642} fontSize={10.5} fill="var(--ni-ink)">
        {L.stopTitle}
      </text>
      <text x={28} y={659} fontSize={10} fill="var(--ni-muted)">
        {L.stopNote}
      </text>
    </FigureFrame>
  )
}

export function FdeTroubleNetworkBoundaryFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '网络边界',
      title: '客户内网分区：允许流、阻断流，以及 TLS 与代理变量落在哪一段',
      label:
        '客户内网分区图：IT 内网的用户工作站与运维工作站、服务器主机（反向代理、应用、模型服务、数据库、监控与日志、接入 Worker）、工厂 DMZ 采集网关与 OT 设备区；允许流为浏览器到反向代理 443、运维到监控 3000 与 9090、代理到应用 8000、应用到模型 8001 与数据库 5432、DMZ 到数据库单向只读、OT 到 DMZ 只读；阻断流为服务器区直连写入 OT 与访问互联网；标注了 TLS 终止位置与代理环境变量',
      caption:
        '从左侧向右读：用户工作站只访问反向代理的 443 端口，运维工作站只访问监控的 3000 与 9090 端口；主机内反向代理把请求转给 8000 端口的应用，应用再访问 8001 端口的模型服务与 5432 端口的数据库。工厂 DMZ 的采集网关向服务器区单向推送只读数据，OT 设备只经 DMZ 读取；IT 直连写入 OT 与互联网出口都被阻断。TLS 在反向代理终止，HTTP_PROXY、HTTPS_PROXY 与 NO_PROXY 作用于应用与 Worker。图中的主机、端口与数据流均为假设示例，需要按客户防火墙申请单替换。',
      topLeft: '假设示例：客户内网分区与访问边界',
      topRight: '实线：允许 · 红色虚线：阻断 · 端口为典型示例',
      zoneUsers: 'IT 内网 · 用户与运维',
      zoneHost: '服务器区 · 主机',
      zoneDmz: '工厂 DMZ',
      zoneOt: 'OT / 设备区',
      user: ['用户工作站', '浏览器 · HTTPS', '仅 :443'],
      ops: ['运维工作站', '监控面板与日志', '仅 :3000 / :9090'],
      proxy: ['反向代理', 'TLS 终止 · :443', '证书在此卸载'],
      app: ['应用 App', 'FastAPI :8000', '代理变量在此生效'],
      model: ['模型服务 · GPU', 'vLLM :8001', '仅内网监听'],
      db: ['数据库', 'PostgreSQL :5432', '仅内网监听'],
      monitoring: ['监控与日志', 'Prometheus :9090', 'Grafana :3000'],
      worker: ['接入 Worker', '嵌入 · 重排', 'NO_PROXY 含内网'],
      dmz: ['采集网关', '只读 · 单向', 'OPC UA :4840'],
      ot: ['PLC / SCADA', 'Modbus :502', '禁止直连写入'],
      internet: ['互联网', '无出口'],
      port443: ':443',
      port3000: ':3000',
      port8001: ':8001',
      port5432: ':5432',
      oneWay: '单向',
      readOnly: '只读',
      noDirect: '禁止直连写入',
      noEgress: '阻断：无互联网出口',
      hostNote: 'TLS 终止于反向代理；后端只走内网 HTTP',
      foot1: 'TLS 终止：反向代理 :443 卸载证书，后端只监听内网地址（:8000 / :8001 / :5432）',
      foot2: '代理环境变量：HTTP_PROXY / HTTPS_PROXY 指向客户代理；NO_PROXY 包含模型、数据库与监控地址',
    },
    {
      kicker: 'Network boundary',
      title: 'Customer intranet zones: allowed paths, blocked paths, and where TLS and proxy settings apply',
      label:
        'Customer intranet zone diagram: IT intranet user and ops workstations, the server host with reverse proxy, app, model service, database, monitoring and logs, and ingestion worker, the plant DMZ collector, and the OT equipment zone; allowed flows are browser to reverse proxy on 443, ops to monitoring on 3000 and 9090, proxy to app on 8000, app to model on 8001 and database on 5432, DMZ one-way read-only to database, and OT read-only to DMZ; blocked flows are direct writes from the server zone to OT and internet egress; TLS termination and proxy environment variables are marked',
      caption:
        'Read the zones from left to right: the user workstation reaches only the reverse proxy on :443, and the ops workstation reaches only monitoring on :3000 and :9090. Inside the host, the reverse proxy forwards to the app on :8000, and the app calls the model on :8001 and the database on :5432. The plant DMZ collector pushes read-only data one way into the server zone, and OT equipment is read only through the DMZ; direct writes from IT to OT and internet egress are blocked. TLS terminates at the reverse proxy, and HTTP_PROXY, HTTPS_PROXY, and NO_PROXY apply to the app and worker. Hosts, ports, and flows in this figure are hypothetical examples to be replaced by the customer firewall request list.',
      topLeft: 'Hypothetical example: customer intranet zones and access boundaries',
      topRight: 'Solid: allowed · red dashed: blocked · ports are typical examples',
      zoneUsers: 'IT INTRANET',
      zoneHost: 'SERVER HOST',
      zoneDmz: 'PLANT DMZ',
      zoneOt: 'OT / EQUIPMENT',
      user: ['User workstation', 'Browser · HTTPS', 'Only :443'],
      ops: ['Ops workstation', 'Monitoring & logs', 'Only :3000 / :9090'],
      proxy: ['Reverse proxy', 'TLS termination · :443', 'Certs end here'],
      app: ['App', 'FastAPI :8000', 'Proxy env applies here'],
      model: ['Model service · GPU', 'vLLM :8001', 'Internal listen only'],
      db: ['Database', 'PostgreSQL :5432', 'Internal listen only'],
      monitoring: ['Monitoring & logs', 'Prometheus :9090', 'Grafana :3000'],
      worker: ['Ingestion worker', 'Embed · rerank', 'NO_PROXY covers intranet'],
      dmz: ['Collector', 'Read-only', 'OPC UA :4840'],
      ot: ['PLC / SCADA', 'Modbus :502', 'No direct writes'],
      internet: ['Internet', 'Blocked egress'],
      port443: ':443',
      port3000: ':3000',
      port8001: ':8001',
      port5432: ':5432',
      oneWay: 'One-way',
      readOnly: 'Read',
      noDirect: 'No direct write',
      noEgress: 'Blocked: no internet egress',
      hostNote: 'TLS ends at the proxy; backends use intranet HTTP',
      foot1:
        'TLS termination: the reverse proxy on :443 holds the certificate; backends listen on intranet addresses only',
      foot2:
        'Proxy env: HTTP_PROXY / HTTPS_PROXY point to the customer proxy; NO_PROXY includes model, database, and monitoring addresses',
    },
  )

  const boxLines = (lines: string[]) =>
    lines.map((text, index) => ({
      text,
      size: index === 0 ? 11 : 10,
      fill: index === 0 ? 'var(--ni-ink)' : 'var(--ni-muted)',
    }))

  return (
    <FigureFrame fig="FIG. 2.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={570}>
      <ArrowDefs id="fde-trouble-network" />
      <text x={16} y={28} fontSize={10} fill="var(--ni-amber)">
        {L.topLeft}
      </text>
      <text x={884} y={28} fontSize={10} textAnchor="end" fill="var(--ni-muted)">
        {L.topRight}
      </text>

      <rect
        x={16}
        y={48}
        width={144}
        height={372}
        fill="var(--ni-panel)"
        stroke="var(--ni-line)"
        strokeOpacity={0.65}
      />
      <text x={28} y={68} fontSize={10} fill="var(--ni-muted)">
        {L.zoneUsers}
      </text>
      <rect
        x={200}
        y={48}
        width={356}
        height={372}
        fill="var(--ni-panel)"
        stroke="var(--ni-line)"
        strokeOpacity={0.65}
      />
      <text x={212} y={68} fontSize={10} fill="var(--ni-muted)">
        {L.zoneHost}
      </text>
      <rect
        x={596}
        y={48}
        width={120}
        height={372}
        fill="var(--ni-panel)"
        stroke="var(--ni-line)"
        strokeOpacity={0.65}
      />
      <text x={608} y={68} fontSize={10} fill="var(--ni-muted)">
        {L.zoneDmz}
      </text>
      <rect
        x={756}
        y={48}
        width={128}
        height={372}
        fill="var(--ni-panel)"
        stroke="var(--ni-line)"
        strokeOpacity={0.65}
      />
      <text x={768} y={68} fontSize={10} fill="var(--ni-muted)">
        {L.zoneOt}
      </text>

      <SvgBox x={26} y={92} w={124} h={62} lines={boxLines(L.user)} />
      <SvgBox x={26} y={300} w={124} h={62} lines={boxLines(L.ops)} />

      <TonePanel x={212} y={92} w={156} h={62} tone="amber" lines={boxLines(L.proxy)} />
      <SvgBox x={388} y={92} w={156} h={62} lines={boxLines(L.app)} />
      <SvgBox x={212} y={206} w={156} h={62} lines={boxLines(L.model)} />
      <SvgBox x={388} y={206} w={156} h={62} lines={boxLines(L.db)} />
      <SvgBox x={212} y={300} w={156} h={62} lines={boxLines(L.monitoring)} />
      <SvgBox x={388} y={300} w={156} h={62} lines={boxLines(L.worker)} />

      <SvgBox x={606} y={206} w={100} h={62} lines={boxLines(L.dmz)} />
      <SvgBox x={766} y={206} w={108} h={62} lines={boxLines(L.ot)} />
      <TonePanel x={766} y={438} w={108} h={58} tone="red" lines={boxLines(L.internet)} />

      <SvgArrow id="fde-trouble-network" d="M 160 123 L 212 123" tone="mint" width={1.4} />
      <text x={180} y={115} fontSize={10} textAnchor="middle" fill="var(--ni-mint)">
        {L.port443}
      </text>
      <SvgArrow id="fde-trouble-network" d="M 160 331 L 212 331" tone="mint" width={1.4} />
      <text x={180} y={323} fontSize={10} textAnchor="middle" fill="var(--ni-mint)">
        {L.port3000}
      </text>

      <SvgArrow id="fde-trouble-network" d="M 368 123 L 388 123" tone="mint" width={1.4} />
      <SvgArrow
        id="fde-trouble-network"
        d="M 388 140 L 378 140 L 378 190 L 290 190 L 290 206"
        tone="mint"
        width={1.4}
      />
      <text x={334} y={182} fontSize={10} textAnchor="middle" fill="var(--ni-mint)">
        {L.port8001}
      </text>
      <SvgArrow id="fde-trouble-network" d="M 466 154 L 466 206" tone="mint" width={1.4} />
      <text x={474} y={184} fontSize={10} fill="var(--ni-mint)">
        {L.port5432}
      </text>

      <SvgArrow id="fde-trouble-network" d="M 606 237 L 544 237" tone="mint" width={1.4} />
      <text x={576} y={229} fontSize={10} textAnchor="middle" fill="var(--ni-mint)">
        {L.oneWay}
      </text>
      <SvgArrow id="fde-trouble-network" d="M 766 237 L 706 237" tone="mint" width={1.4} />
      <text x={736} y={229} fontSize={10} textAnchor="middle" fill="var(--ni-mint)">
        {L.readOnly}
      </text>

      <SvgArrow
        id="fde-trouble-network"
        d="M 556 180 L 820 180 L 820 206"
        tone="red"
        width={1.3}
        dashed
        opacity={0.65}
      />
      <text x={656} y={172} fontSize={10} textAnchor="middle" fill="var(--ni-red)">
        {L.noDirect}
      </text>
      <SvgArrow
        id="fde-trouble-network"
        d="M 556 420 L 556 467 L 766 467"
        tone="red"
        width={1.3}
        dashed
        opacity={0.65}
      />
      <text x={544} y={459} fontSize={10} textAnchor="end" fill="var(--ni-red)">
        {L.noEgress}
      </text>

      <text x={212} y={398} fontSize={10} fill="var(--ni-muted)">
        {L.hostNote}
      </text>

      <rect x={16} y={506} width={868} height={46} fill="var(--ni-bg)" stroke="var(--ni-line)" />
      <text x={28} y={524} fontSize={10} fill="var(--ni-ink)">
        {L.foot1}
      </text>
      <text x={28} y={541} fontSize={10} fill="var(--ni-muted)">
        {L.foot2}
      </text>
    </FigureFrame>
  )
}
