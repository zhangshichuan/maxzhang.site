# syntax=docker/dockerfile:1

FROM node:26-slim AS builder

WORKDIR /repo

# corepack 已随 node:24-slim 提供，会按 package.json 的 packageManager 启用 pnpm@10.33.0
RUN corepack enable

# 容器内直连 npm registry 太慢，统一走 npmmirror
ENV NPM_CONFIG_REGISTRY="https://registry.npmmirror.com"
ENV COREPACK_NPM_REGISTRY="https://registry.npmmirror.com"

# prisma.config.ts 要求 DATABASE_URL；构建期 generate 用本地 SQLite 默认值即可
ENV DATABASE_URL="file:./prisma/dev.db"

# 先安装依赖（利用层缓存）
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/web/package.json apps/web/package.json
# postinstall 会执行 prisma generate，需要 schema 在场
COPY apps/web/prisma apps/web/prisma
COPY apps/web/prisma.config.ts apps/web/prisma.config.ts
RUN pnpm install --frozen-lockfile

# 拷贝源码并构建（TanStack Start → .output）
COPY apps/web apps/web
RUN pnpm --filter web build

FROM node:26-slim AS runner

ENV NODE_ENV=production
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

WORKDIR /app

# Prisma 引擎需要 libssl 探测；node:24-slim 未预装，补上避免运行期告警
RUN apt-get update && apt-get install -y --no-install-recommends openssl && rm -rf /var/lib/apt/lists/*

RUN addgroup --system --gid 1001 nodejs && adduser --system --uid 1001 nodejs

COPY --from=builder --chown=nodejs:nodejs /repo/apps/web/.output ./.output
# 运行期 loader / TTS 文本提取需要文章源文件
COPY --from=builder --chown=nodejs:nodejs /repo/apps/web/articles ./articles

RUN mkdir -p /app/data /app/.output/public/photos && chown -R nodejs:nodejs /app/data /app/.output/public/photos

USER nodejs

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:3000/').then(r=>{if(!r.ok)process.exit(1)}).catch(()=>process.exit(1))"

CMD ["node", ".output/server/index.mjs"]
