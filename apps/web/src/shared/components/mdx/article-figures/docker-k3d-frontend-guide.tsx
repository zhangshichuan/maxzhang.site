import { ArrowDefs, FIGURE_COLOR, FigureFrame, SvgArrow, tr, type FigureLang, type FigureTone } from './frame'

/**
 * Article figures for docker-k3d-frontend-guide.
 *
 * 1. DockerK3dRuntimeContractFigure — build vs runtime base images and the port-8080 environment contract (FIG. 2.1).
 * 2. DockerK3dClusterTopologyFigure — host registry, k3d cluster, Service, Ingress, and the three break points (FIG. 4.1).
 * 3. DockerK3dCostLedgerFigure — four approaches measured by build seconds and daily cluster transfer (FIG. 9.1).
 */

export function DockerK3dRuntimeContractFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '基础镜像与契约',
      title: '构建阶段三类镜像选择，运行阶段一条 8080 端口契约',
      label:
        '左侧构建阶段列出 node 完整工具链、Debian slim 回退与 Alpine 的 musl libc 限制，中间只复制 dist/，右侧运行阶段为监听 8080 的非 root Nginx 变体，底部端口契约链到容器端口、Service 端口与 /healthz 探针',
      caption:
        '构建阶段保留 Node、源码与依赖，产出 dist/；运行阶段只接收 Nginx 配置与 dist/，不携带源码、npm 与 node_modules。Alpine 体积更小，遇到 musl libc 与预编译原生依赖不兼容时回退到 slim；基础镜像标签固定到版本或 digest。运行阶段改用非 root Nginx 变体后，监听 8080、容器端口、Service 端口与探针要一起核对。',
      buildTitle: '构建阶段 build stage',
      buildFrom: 'FROM node:… AS build',
      buildRows: [
        { title: 'node：完整工具链', sub: 'Node 运行时与包管理器，只在构建期存在', tone: 'mint' as FigureTone },
        { title: 'Debian slim：回退选项', sub: 'Alpine 安装失败或运行异常时切换', tone: 'amber' as FigureTone },
        { title: 'Alpine：体积更小', sub: 'musl libc 与部分预编译原生依赖不兼容', tone: 'red' as FigureTone },
      ],
      buildOut: '源码 · 依赖安装 · 打包 → dist/',
      buildCopy: 'COPY --from=build /app/dist → Nginx 静态目录',
      buildTag: '基础镜像标签固定到版本或 digest，避免 latest 漂移',
      gap1: '只复制',
      gap2: 'dist/',
      runTitle: '运行阶段 runtime stage',
      runFrom: 'FROM nginx:… AS runtime',
      runRows: [
        { title: 'Nginx 非 root 变体', sub: '监听端口改为 8080，提供前台进程', tone: 'mint' as FigureTone },
        { title: '运行镜像 = Nginx 配置 + dist/', sub: '不携带源码、npm 与 node_modules', tone: 'mint' as FigureTone },
        { title: '探针共享 /healthz', sub: '静态前端同时服务 readiness 与 liveness', tone: 'amber' as FigureTone },
      ],
      runCheck: 'docker image ls 记录体积；docker history 找异常层',
      runUpgrade: '升级基础镜像：独立提交，跑构建、预览与安全扫描',
      stripTitle: '环境契约：改一处，核对所有消费方',
      chips: ['Nginx listen 8080', 'containerPort 8080', 'Service port 8080', '探针 GET /healthz'],
      stripNote: '改 8080 时同步修改容器端口、Service 端口与探针；这些值都写在第 1 章的环境契约里。',
    },
    {
      kicker: 'Base image and contract',
      title: 'Three build-stage image choices, one port-8080 contract at runtime',
      label:
        'Build stage lists the full node toolchain, Debian slim fallback and Alpine musl libc limits; only dist/ is copied; the runtime stage is a non-root Nginx variant listening on 8080, and the bottom contract links listen port, container port, Service port and the /healthz probe',
      caption:
        'The build stage keeps Node, source and dependencies and produces dist/; the runtime stage receives only Nginx configuration and dist/, with no source, npm or node_modules. Alpine is smaller and falls back to slim when musl libc clashes with precompiled native dependencies; base image tags are pinned to a version or digest. Switching the runtime stage to a non-root Nginx variant means checking the listen port 8080, container port, Service port and probes together.',
      buildTitle: 'Build stage',
      buildFrom: 'FROM node:… AS build',
      buildRows: [
        {
          title: 'node: full toolchain',
          sub: 'Node runtime and package manager, build-time only',
          tone: 'mint' as FigureTone,
        },
        {
          title: 'Debian slim: fallback',
          sub: 'switch when Alpine fails to install or misbehaves',
          tone: 'amber' as FigureTone,
        },
        {
          title: 'Alpine: smaller image',
          sub: 'musl libc clashes with some precompiled native deps',
          tone: 'red' as FigureTone,
        },
      ],
      buildOut: 'Source · install · bundle → dist/',
      buildCopy: 'COPY --from=build /app/dist → Nginx static root',
      buildTag: 'Pin base image tags to a version or digest; never let latest drift',
      gap1: 'only',
      gap2: 'dist/',
      runTitle: 'Runtime stage',
      runFrom: 'FROM nginx:… AS runtime',
      runRows: [
        {
          title: 'Non-root Nginx variant',
          sub: 'listens on 8080 and runs in the foreground',
          tone: 'mint' as FigureTone,
        },
        {
          title: 'Runtime image = Nginx config + dist/',
          sub: 'no source, npm or node_modules inside',
          tone: 'mint' as FigureTone,
        },
        {
          title: 'Probes share /healthz',
          sub: 'the static frontend answers readiness and liveness',
          tone: 'amber' as FigureTone,
        },
      ],
      runCheck: 'docker image ls for size; docker history for oversized layers',
      runUpgrade: 'Upgrade base images as their own change; build, preview, scan',
      stripTitle: 'Environment contract: change one value, check every consumer',
      chips: ['Nginx listen 8080', 'containerPort 8080', 'Service port 8080', 'probe GET /healthz'],
      stripNote:
        'Changing 8080 means updating container port, Service port and probes together; all are part of the Chapter 1 environment contract.',
    },
  )

  return (
    <FigureFrame fig="FIG. 2.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={486}>
      <ArrowDefs id="docker-contract" />

      <rect x={20} y={54} width={390} height={296} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <text x={36} y={80} fontSize={11.4} fontWeight={500} fill="var(--ni-mint)">
        {L.buildTitle}
      </text>
      <text x={394} y={80} textAnchor="end" fontSize={9.2} fill="var(--ni-muted)" className="art-fig-mono">
        {L.buildFrom}
      </text>
      <line x1={32} y1={92} x2={398} y2={92} stroke="var(--ni-line-2)" />
      {L.buildRows.map((row, index) => {
        const y = 102 + index * 52
        const color = FIGURE_COLOR[row.tone]
        return (
          <g key={row.title}>
            <rect x={36} y={y} width={358} height={44} fill="var(--ni-panel-2)" stroke={color} strokeOpacity={0.5} />
            <rect x={36} y={y} width={3} height={44} fill={color} />
            <text x={50} y={y + 19} fontSize={10.4} fontWeight={500} fill="var(--ni-ink)">
              {row.title}
            </text>
            <text x={50} y={y + 35} fontSize={9.2} fill={row.tone === 'red' ? 'var(--ni-red)' : 'var(--ni-muted)'}>
              {row.sub}
            </text>
          </g>
        )
      })}
      <text x={36} y={276} fontSize={9.7} fill="var(--ni-ink)">
        {L.buildOut}
      </text>
      <text x={36} y={298} fontSize={9.2} fill="var(--ni-mint)" className="art-fig-mono">
        {L.buildCopy}
      </text>
      <text x={36} y={326} fontSize={9.2} fill="var(--ni-amber)">
        {L.buildTag}
      </text>

      <text x={455} y={182} textAnchor="middle" fontSize={9.8} fill="var(--ni-ink)">
        {L.gap1}
      </text>
      <text x={455} y={198} textAnchor="middle" fontSize={10.2} fill="var(--ni-mint)" className="art-fig-mono">
        {L.gap2}
      </text>
      <SvgArrow id="docker-contract" d="M 416 214 L 494 214" tone="mint" />

      <rect x={500} y={54} width={384} height={296} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <text x={516} y={80} fontSize={11.4} fontWeight={500} fill="var(--ni-mint)">
        {L.runTitle}
      </text>
      <text x={868} y={80} textAnchor="end" fontSize={9.2} fill="var(--ni-muted)" className="art-fig-mono">
        {L.runFrom}
      </text>
      <line x1={512} y1={92} x2={872} y2={92} stroke="var(--ni-line-2)" />
      {L.runRows.map((row, index) => {
        const y = 102 + index * 52
        const color = FIGURE_COLOR[row.tone]
        return (
          <g key={row.title}>
            <rect x={516} y={y} width={352} height={44} fill="var(--ni-panel-2)" stroke={color} strokeOpacity={0.5} />
            <rect x={516} y={y} width={3} height={44} fill={color} />
            <text x={530} y={y + 19} fontSize={10.4} fontWeight={500} fill="var(--ni-ink)">
              {row.title}
            </text>
            <text x={530} y={y + 35} fontSize={9.2} fill="var(--ni-muted)">
              {row.sub}
            </text>
          </g>
        )
      })}
      <text x={516} y={296} fontSize={9.4} fill="var(--ni-muted)" className="art-fig-mono">
        {L.runCheck}
      </text>
      <text x={516} y={320} fontSize={9.4} fill="var(--ni-muted)">
        {L.runUpgrade}
      </text>

      <rect x={20} y={366} width={864} height={100} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <rect x={20} y={366} width={3} height={100} fill="var(--ni-amber)" />
      <text x={36} y={390} fontSize={11} fontWeight={500} fill="var(--ni-amber)">
        {L.stripTitle}
      </text>
      {L.chips.map((chip, index) => {
        const x = 36 + index * 218
        return (
          <g key={chip}>
            <rect x={x} y={402} width={178} height={30} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
            <text x={x + 89} y={421} textAnchor="middle" fontSize={9.5} fill="var(--ni-ink)" className="art-fig-mono">
              {chip}
            </text>
            {index < L.chips.length - 1 ? (
              <SvgArrow id="docker-contract" d={`M ${x + 182} 417 L ${x + 212} 417`} tone="amber" />
            ) : null}
          </g>
        )
      })}
      <text x={36} y={454} fontSize={9.5} fill="var(--ni-muted)">
        {L.stripNote}
      </text>
    </FigureFrame>
  )
}

export function DockerK3dClusterTopologyFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: 'k3d 拓扑',
      title: '镜像怎样进入节点，请求怎样穿过 Ingress、Service 到 Pod',
      label:
        '宿主机 Docker 引擎里的镜像与 registry，经 push 或 image import 进入 k3d 集群 site 的两个节点；集群内 Ingress 按 Host app.localhost 转发给 Service site-web，Service 通过 EndpointSlice 维护 2 个带 app=site-web 标签的 Pod，底部列出三条断点',
      caption:
        '镜像在宿主机推送到 localhost:5000，集群节点按集群地址 k3d-registry.localhost:5000 拉取，或用 k3d image import 直接导入。serverlb 把宿主机的 8080 转到集群 80，Ingress 按 Host: app.localhost 转发给 Service site-web，Service 用选择器维护 EndpointSlice，Deployment 保持 2 个副本。三条断点分别表现为 Pod 拉取失败、EndpointSlice 为空返回 502 或 503、Host 不匹配返回 404。',
      hostTitle: '宿主机 Docker 引擎',
      buildCmd: 'docker build',
      buildOut: 'site-web:local',
      regTitle: 'registry 容器',
      regHost: '宿主机 localhost:5000',
      regCluster: '容器 k3d-registry.localhost',
      importCmd: 'k3d image import',
      importArg: 'site-web:local -c site',
      hostNote1: '只在本机 build，',
      hostNote2: '节点看不到新镜像',
      hostNote3: '推送成功不代表',
      hostNote4: '节点能按清单拉取',
      push: 'docker push',
      pull: '节点拉取镜像',
      orImport: '或 image import',
      cluster: 'k3d 集群 site',
      portMap: '-p "8080:80@loadbalancer"',
      serverlb: 'serverlb · 8080 → 80',
      server: 'server',
      agents: 'agent × 2',
      nodesNote: 'k3s 节点',
      ns: 'namespace site',
      ingressLine1: 'Ingress（Traefik） Host: app.localhost',
      ingressLine2: '→ Service site-web:80',
      serviceName: 'Service site-web · ClusterIP',
      serviceSel: 'selector app=site-web',
      endpointName: 'EndpointSlice',
      endpointNote: 'Pod IP × 2',
      deployName: 'Deployment site-web · replicas 2',
      podA: 'Pod A · app=site-web',
      podB: 'Pod B · app=site-web',
      probe: 'readiness /healthz → ok',
      failures: [
        {
          tag: '① 镜像未进入节点',
          line1: 'Pod 拉取失败：本地 build 不进节点，',
          line2: '清单地址要与推送地址对齐',
          tone: 'amber' as FigureTone,
        },
        {
          tag: '② 选择器或端口不匹配',
          line1: 'Service 已创建但 EndpointSlice 为空，',
          line2: '请求返回 502 或 503',
          tone: 'amber' as FigureTone,
        },
        {
          tag: '③ Ingress Host 不匹配',
          line1: '返回 404 或落到默认后端；先查',
          line2: 'EndpointSlice，再查 Ingress 规则',
          tone: 'red' as FigureTone,
        },
      ],
    },
    {
      kicker: 'k3d topology',
      title: 'How images reach nodes and requests cross Ingress and Service to Pods',
      label:
        'Images in the host Docker engine and registry enter the k3d cluster site through push or image import onto two nodes; inside, Ingress matches Host app.localhost, Service site-web maintains two app=site-web Pods through EndpointSlice; three break points sit below',
      caption:
        'The host pushes to localhost:5000 and cluster nodes pull from k3d-registry.localhost:5000, or k3d image import copies the image directly. serverlb forwards host port 8080 to cluster port 80, Ingress matches Host: app.localhost and forwards to Service site-web, which maintains EndpointSlice through its selector while the Deployment keeps two replicas. The three break points show up as a failed Pod pull, an empty EndpointSlice returning 502 or 503, and a Host mismatch returning 404.',
      hostTitle: 'Host Docker engine',
      buildCmd: 'docker build',
      buildOut: 'site-web:local',
      regTitle: 'registry container',
      regHost: 'host: localhost:5000',
      regCluster: 'cluster: k3d-registry.localhost',
      importCmd: 'k3d image import',
      importArg: 'site-web:local -c site',
      hostNote1: 'docker build alone:',
      hostNote2: 'nodes do not see it',
      hostNote3: 'a successful push',
      hostNote4: 'does not prove a pull',
      push: 'docker push',
      pull: 'nodes pull image',
      orImport: 'or image import',
      cluster: 'k3d cluster site',
      portMap: '-p "8080:80@loadbalancer"',
      serverlb: 'serverlb · 8080 → 80',
      server: 'server',
      agents: 'agent × 2',
      nodesNote: 'k3s nodes',
      ns: 'namespace site',
      ingressLine1: 'Ingress (Traefik) Host: app.localhost',
      ingressLine2: '→ Service site-web:80',
      serviceName: 'Service site-web · ClusterIP',
      serviceSel: 'selector app=site-web',
      endpointName: 'EndpointSlice',
      endpointNote: 'Pod IP × 2',
      deployName: 'Deployment site-web · replicas 2',
      podA: 'Pod A · app=site-web',
      podB: 'Pod B · app=site-web',
      probe: 'readiness /healthz → ok',
      failures: [
        {
          tag: '① Image never reaches nodes',
          line1: 'Pod pull fails: nodes cannot see a local build;',
          line2: 'match manifest address to the push address',
          tone: 'amber' as FigureTone,
        },
        {
          tag: '② Selector or port mismatch',
          line1: 'Service exists but EndpointSlice is empty;',
          line2: 'requests return 502 or 503',
          tone: 'red' as FigureTone,
        },
        {
          tag: '③ Ingress Host mismatch',
          line1: 'Returns 404 or the default backend;',
          line2: 'check EndpointSlice before Ingress rules',
          tone: 'red' as FigureTone,
        },
      ],
    },
  )

  return (
    <FigureFrame fig="FIG. 4.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={452}>
      <ArrowDefs id="docker-topology" />

      <rect x={20} y={16} width={208} height={318} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <text x={34} y={40} fontSize={10.6} fontWeight={500} fill="var(--ni-ink)">
        {L.hostTitle}
      </text>
      <line x1={30} y1={50} x2={218} y2={50} stroke="var(--ni-line-2)" />
      <text x={34} y={70} fontSize={9.2} fill="var(--ni-mint)" className="art-fig-mono">
        {L.buildCmd}
      </text>
      <text x={34} y={86} fontSize={9.5} fill="var(--ni-ink)" className="art-fig-mono">
        {L.buildOut}
      </text>
      <text x={34} y={114} fontSize={9.6} fontWeight={500} fill="var(--ni-ink)">
        {L.regTitle}
      </text>
      <text x={34} y={130} fontSize={9} fill="var(--ni-muted)" className="art-fig-mono">
        {L.regHost}
      </text>
      <text x={34} y={144} fontSize={9} fill="var(--ni-muted)" className="art-fig-mono">
        {L.regCluster}
      </text>
      <text x={34} y={174} fontSize={9.2} fill="var(--ni-amber)" className="art-fig-mono">
        {L.importCmd}
      </text>
      <text x={34} y={190} fontSize={9} fill="var(--ni-muted)" className="art-fig-mono">
        {L.importArg}
      </text>
      <line x1={30} y1={206} x2={218} y2={206} stroke="var(--ni-line-2)" />
      <text x={34} y={228} fontSize={9.2} fill="var(--ni-muted)">
        {L.hostNote1}
      </text>
      <text x={34} y={242} fontSize={9.2} fill="var(--ni-muted)">
        {L.hostNote2}
      </text>
      <text x={34} y={270} fontSize={9.2} fill="var(--ni-amber)">
        {L.hostNote3}
      </text>
      <text x={34} y={284} fontSize={9.2} fill="var(--ni-amber)">
        {L.hostNote4}
      </text>

      <text x={279} y={94} textAnchor="middle" fontSize={9.2} fill="var(--ni-muted)" className="art-fig-mono">
        {L.push}
      </text>
      <SvgArrow id="docker-topology" d="M 232 112 L 324 112" tone="mint" />
      <text x={279} y={148} textAnchor="middle" fontSize={9.2} fill="var(--ni-ink)">
        {L.pull}
      </text>
      <SvgArrow id="docker-topology" d="M 232 168 L 324 168" tone="amber" dashed />
      <text x={279} y={188} textAnchor="middle" fontSize={9} fill="var(--ni-muted)">
        {L.orImport}
      </text>

      <rect
        x={330}
        y={16}
        width={554}
        height={318}
        fill="var(--ni-panel-2)"
        stroke="var(--ni-mint)"
        strokeOpacity={0.5}
      />
      <text x={346} y={40} fontSize={10.8} fontWeight={500} fill="var(--ni-ink)">
        {L.cluster}
      </text>
      <text x={870} y={40} textAnchor="end" fontSize={9} fill="var(--ni-muted)" className="art-fig-mono">
        {L.portMap}
      </text>

      <rect
        x={346}
        y={52}
        width={210}
        height={34}
        fill="var(--ni-panel-2)"
        stroke="var(--ni-mint)"
        strokeOpacity={0.6}
      />
      <text x={451} y={73} textAnchor="middle" fontSize={9.4} fill="var(--ni-mint)" className="art-fig-mono">
        {L.serverlb}
      </text>
      <rect x={572} y={52} width={86} height={34} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <text x={615} y={73} textAnchor="middle" fontSize={9.4} fill="var(--ni-ink)" className="art-fig-mono">
        {L.server}
      </text>
      <rect x={668} y={52} width={104} height={34} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <text x={720} y={73} textAnchor="middle" fontSize={9.4} fill="var(--ni-ink)" className="art-fig-mono">
        {L.agents}
      </text>
      <text x={870} y={73} textAnchor="end" fontSize={9.2} fill="var(--ni-muted)">
        {L.nodesNote}
      </text>

      <SvgArrow id="docker-topology" d="M 451 86 L 451 124" tone="mint" />

      <rect
        x={346}
        y={102}
        width={524}
        height={220}
        fill="none"
        stroke="var(--ni-line)"
        strokeOpacity={0.6}
        strokeDasharray="4 4"
      />
      <text x={360} y={118} fontSize={9.2} fill="var(--ni-mint)" className="art-fig-mono">
        {L.ns}
      </text>

      <rect x={358} y={126} width={500} height={36} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <text x={372} y={148} fontSize={9.8} fill="var(--ni-ink)">
        {L.ingressLine1}
      </text>
      <text x={844} y={148} textAnchor="end" fontSize={9.2} fill="var(--ni-muted)" className="art-fig-mono">
        {L.ingressLine2}
      </text>

      <SvgArrow id="docker-topology" d="M 470 162 L 470 178" tone="muted" />

      <rect x={358} y={180} width={254} height={38} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <text x={372} y={197} fontSize={9.7} fill="var(--ni-ink)">
        {L.serviceName}
      </text>
      <text x={372} y={211} fontSize={9.1} fill="var(--ni-muted)" className="art-fig-mono">
        {L.serviceSel}
      </text>

      <SvgArrow id="docker-topology" d="M 615 199 L 635 199" tone="muted" />

      <rect x={638} y={180} width={220} height={38} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <text x={652} y={197} fontSize={9.7} fill="var(--ni-ink)">
        {L.endpointName}
      </text>
      <text x={652} y={211} fontSize={9.1} fill="var(--ni-muted)" className="art-fig-mono">
        {L.endpointNote}
      </text>

      <SvgArrow id="docker-topology" d="M 480 218 L 480 236" tone="muted" />
      <SvgArrow id="docker-topology" d="M 748 218 L 748 236" tone="muted" />

      <rect x={358} y={238} width={500} height={74} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <text x={372} y={255} fontSize={9.3} fill="var(--ni-mint)" className="art-fig-mono">
        {L.deployName}
      </text>
      <rect
        x={370}
        y={262}
        width={230}
        height={42}
        fill="var(--ni-panel-2)"
        stroke="var(--ni-mint)"
        strokeOpacity={0.5}
      />
      <text x={384} y={279} fontSize={9.4} fill="var(--ni-ink)">
        {L.podA}
      </text>
      <text x={384} y={295} fontSize={9.1} fill="var(--ni-muted)" className="art-fig-mono">
        {L.probe}
      </text>
      <rect
        x={616}
        y={262}
        width={230}
        height={42}
        fill="var(--ni-panel-2)"
        stroke="var(--ni-mint)"
        strokeOpacity={0.5}
      />
      <text x={630} y={279} fontSize={9.4} fill="var(--ni-ink)">
        {L.podB}
      </text>
      <text x={630} y={295} fontSize={9.1} fill="var(--ni-muted)" className="art-fig-mono">
        {L.probe}
      </text>

      {L.failures.map((failure, index) => {
        const x = 20 + index * 290
        const color = FIGURE_COLOR[failure.tone]
        return (
          <g key={failure.tag}>
            <rect x={x} y={350} width={284} height={78} fill="var(--ni-panel-2)" stroke={color} strokeOpacity={0.5} />
            <rect x={x} y={350} width={3} height={78} fill={color} />
            <text x={x + 16} y={372} fontSize={9.9} fontWeight={500} fill={color}>
              {failure.tag}
            </text>
            <text x={x + 16} y={392} fontSize={9.2} fill="var(--ni-muted)">
              {failure.line1}
            </text>
            <text x={x + 16} y={408} fontSize={9.2} fill="var(--ni-muted)">
              {failure.line2}
            </text>
          </g>
        )
      })}
    </FigureFrame>
  )
}

export function DockerK3dCostLedgerFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '构建与分发',
      title: '四种方案的单次构建与每日集群传输',
      label:
        '四种方案对照：单阶段无缓存 125 秒构建、72 GB 每日传输；多阶段无缓存 125 秒、1.5 GB；多阶段依赖层缓存 35 秒、1.5 GB；再加本地 registry 后 35 秒、0.12 GB',
      caption:
        '依赖层缓存把单次构建从 125 秒降到 35 秒，每次源码变更省 90 秒；registry 层复用把 25 MB 镜像的每日集群传输从 1.5 GB 降到 0.12 GB（变化层按 2 MB 计，占完整镜像 1.5 GB 的 8%），而单阶段 1,200 MB 镜像每次发布要传 72 GB。两项优化分别作用于构建耗时与集群分发，需要同时采用。',
      p1Title: '单次构建（源码变更，秒）',
      p1Sub: '依赖层未命中 90 + 30 + 5 = 125 s；命中 30 + 5 = 35 s；每次省 90 s',
      rows: [
        { title: '单阶段 · 无缓存 · import', sub: 'image 1,200 MB', build: 125, transfer: 72, level: 0 },
        { title: '多阶段 · 无缓存 · import', sub: 'image 25 MB', build: 125, transfer: 1.5, level: 1 },
        { title: '多阶段 · 依赖层缓存 · import', sub: 'image 25 MB', build: 35, transfer: 1.5, level: 1 },
        { title: '多阶段 · 依赖层缓存 · registry', sub: 'image 25 MB · Δ 2 MB', build: 35, transfer: 0.12, level: 2 },
      ],
      buildVals: ['125 s', '125 s', '35 s', '35 s'],
      transferVals: ['72 GB', '1.5 GB', '1.5 GB', '0.12 GB'],
      p2Title: '每日集群传输（GB/天，N = 3 节点 × R = 20 次发布）',
      p2Sub: '1,200 × 3 × 20 = 72 GB；25 × 3 × 20 = 1.5 GB；2 × 3 × 20 = 0.12 GB（8%）',
      scaleNote: '下方面条按平方根比例绘制，标注为实际值',
      save: '每次省 90 秒',
      ratio: '完整拉取的 8%',
      note: '依赖层缓存作用于构建耗时，registry 层复用作用于集群分发；每天 40 次构建可省 3,600 秒（1 小时），按 22 个工作日为 22 小时。',
      note2: '改用 k3d image import 时仍按完整镜像传输；两项优化分别落在构建与分发，需要同时采用。',
    },
    {
      kicker: 'Build and distribution',
      title: 'Four approaches: single build time and daily cluster transfer',
      label:
        'Four approaches compared: single-stage without cache 125 s build and 72 GB daily transfer; multi-stage without cache 125 s and 1.5 GB; multi-stage with dependency layer cache 35 s and 1.5 GB; adding a local registry keeps 35 s and cuts transfer to 0.12 GB',
      caption:
        'Dependency layer caching drops a single build from 125 to 35 seconds, saving 90 seconds per source change; registry layer reuse cuts daily cluster transfer for a 25 MB image from 1.5 GB to 0.12 GB (a 2 MB changed layer, 8% of the full 1.5 GB), while a single-stage 1,200 MB image transfers 72 GB every release day. The two optimizations act on build time and distribution separately and are needed together.',
      p1Title: 'Single build (source change, seconds)',
      p1Sub: 'dependency layer miss 90 + 30 + 5 = 125 s; hit 30 + 5 = 35 s; saves 90 s',
      rows: [
        { title: 'Single-stage · no cache · import', sub: 'image 1,200 MB', build: 125, transfer: 72, level: 0 },
        { title: 'Multi-stage · no cache · import', sub: 'image 25 MB', build: 125, transfer: 1.5, level: 1 },
        { title: 'Multi-stage · layer cache · import', sub: 'image 25 MB', build: 35, transfer: 1.5, level: 1 },
        {
          title: 'Multi-stage · layer cache · registry',
          sub: 'image 25 MB · Δ 2 MB',
          build: 35,
          transfer: 0.12,
          level: 2,
        },
      ],
      buildVals: ['125 s', '125 s', '35 s', '35 s'],
      transferVals: ['72 GB', '1.5 GB', '1.5 GB', '0.12 GB'],
      p2Title: 'Daily cluster transfer (GB/day, N = 3 nodes × R = 20 releases)',
      p2Sub: '1,200 × 3 × 20 = 72 GB; 25 × 3 × 20 = 1.5 GB; 2 × 3 × 20 = 0.12 GB (8%)',
      scaleNote: 'Lower bars use a square-root scale; labels show actual values',
      save: 'saves 90 s each',
      ratio: '完整拉取的 8%',
      note: 'Dependency caching acts on build time and registry layer reuse on distribution; 40 builds a day',
      note2:
        'save 3,600 seconds (1 hour), or 22 hours over 22 working days. k3d image import still transfers the full image.',
    },
  )

  const barX = 254
  const barW = 514
  const buildMax = 125

  return (
    <FigureFrame fig="FIG. 9.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={482}>
      <text x={20} y={34} fontSize={11.2} fontWeight={500} fill="var(--ni-ink)">
        {L.p1Title}
      </text>
      <text x={884} y={34} textAnchor="end" fontSize={9.2} fill="var(--ni-muted)" className="art-fig-mono">
        {L.p1Sub}
      </text>

      {L.rows.map((row, index) => {
        const top = 46 + index * 36
        const width = (row.build / buildMax) * barW
        const tone = row.build === 35 ? 'mint' : 'amber'
        return (
          <g key={row.title}>
            <text x={20} y={top + 10} fontSize={9.9} fill="var(--ni-ink)">
              {row.title}
            </text>
            <text x={20} y={top + 24} fontSize={9} fill="var(--ni-muted)" className="art-fig-mono">
              {row.sub}
            </text>
            <rect
              x={barX}
              y={top}
              width={width}
              height={20}
              fill={FIGURE_COLOR[tone]}
              fillOpacity={0.22}
              stroke={FIGURE_COLOR[tone]}
              strokeOpacity={0.6}
            />
            <text x={barX + width + 8} y={top + 14.5} fontSize={10} fill={FIGURE_COLOR[tone]} className="art-fig-mono">
              {L.buildVals[index]}
            </text>
            {index === 2 ? (
              <text x={480} y={top + 14.5} fontSize={9.2} fill="var(--ni-amber)">
                {L.save}
              </text>
            ) : null}
          </g>
        )
      })}
      <line x1={barX} y1={188} x2={barX + barW} y2={188} stroke="var(--ni-line)" strokeOpacity={0.6} />
      {[0, 25, 50, 75, 100, 125].map((tickValue) => {
        const x = barX + (tickValue / buildMax) * barW
        return (
          <g key={tickValue}>
            <line x1={x} y1={184} x2={x} y2={190} stroke="var(--ni-line)" strokeOpacity={0.6} />
            <text x={x} y={204} textAnchor="middle" fontSize={9.2} fill="var(--ni-muted)" className="art-fig-mono">
              {tickValue}
            </text>
          </g>
        )
      })}
      <text x={884} y={204} textAnchor="end" fontSize={9.2} fill="var(--ni-muted)" className="art-fig-mono">
        s
      </text>

      <line x1={20} y1={216} x2={884} y2={216} stroke="var(--ni-line-2)" />

      <text x={20} y={238} fontSize={11.2} fontWeight={500} fill="var(--ni-ink)">
        {L.p2Title}
      </text>
      <text x={884} y={238} textAnchor="end" fontSize={9.2} fill="var(--ni-muted)" className="art-fig-mono">
        {L.p2Sub}
      </text>
      <text x={20} y={256} fontSize={9.2} fill="var(--ni-muted)">
        {L.scaleNote}
      </text>

      {L.rows.map((row, index) => {
        const top = 268 + index * 34
        const width = Math.sqrt(row.transfer / 72) * barW
        const tone = row.level === 2 ? 'mint' : row.transfer === 72 ? 'red' : 'amber'
        return (
          <g key={row.title}>
            <text x={20} y={top + 10} fontSize={9.9} fill="var(--ni-ink)">
              {row.title}
            </text>
            <text x={20} y={top + 24} fontSize={9} fill="var(--ni-muted)" className="art-fig-mono">
              {row.sub}
            </text>
            <rect
              x={barX}
              y={top}
              width={width}
              height={20}
              fill={FIGURE_COLOR[tone]}
              fillOpacity={0.22}
              stroke={FIGURE_COLOR[tone]}
              strokeOpacity={0.6}
            />
            <text x={barX + width + 8} y={top + 14.5} fontSize={10} fill={FIGURE_COLOR[tone]} className="art-fig-mono">
              {L.transferVals[index]}
            </text>
            {index === 3 ? (
              <text x={barX + width + 72} y={top + 14.5} fontSize={9.2} fill="var(--ni-mint)">
                {L.ratio}
              </text>
            ) : null}
          </g>
        )
      })}

      <line x1={barX} y1={406} x2={barX + barW} y2={406} stroke="var(--ni-line)" strokeOpacity={0.6} />
      {[0, 18, 36, 54, 72].map((tickValue) => {
        const x = barX + Math.sqrt(tickValue / 72) * barW
        return (
          <g key={tickValue}>
            <line x1={x} y1={402} x2={x} y2={408} stroke="var(--ni-line)" strokeOpacity={0.6} />
            <text x={x} y={422} textAnchor="middle" fontSize={9.2} fill="var(--ni-muted)" className="art-fig-mono">
              {tickValue}
            </text>
          </g>
        )
      })}

      <text x={20} y={444} fontSize={9.5} fill="var(--ni-muted)">
        {L.note}
      </text>
      <text x={20} y={462} fontSize={9.5} fill="var(--ni-muted)">
        {L.note2}
      </text>
    </FigureFrame>
  )
}
