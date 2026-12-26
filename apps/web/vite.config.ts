import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import tailwindcss from '@tailwindcss/vite'
import viteReact from '@vitejs/plugin-react'
import { nitro } from 'nitro/vite'
import { defineConfig, type Plugin } from 'vite'

/**
 * TTS 音频的 dev 兼容
 *
 * `<audio>` 请求会带 `Sec-Fetch-Dest: audio`，Vite dev 的静态资源中间件会
 * 把它当静态文件处理并返回 404，根本到不了 TanStack 的 server route。
 * 生产环境（Nitro）没有这个问题；这里只在 dev 去掉该请求头。
 */
function ttsDevAudioPlugin(): Plugin {
  return {
    name: 'tts-dev-audio',
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        if (req.url?.startsWith('/api/tts/') && req.headers['sec-fetch-dest'] === 'audio') {
          delete req.headers['sec-fetch-dest']
        }
        next()
      })
    },
  }
}

/**
 * Nitro 3 beta 的 dev 中间件不把 .json 当作资源处理
 *
 * 浏览器请求编译后的 JSON 模块（如 /messages/zh.json?import）时，请求会被
 * 交给 SSR 处理并返回 404 HTML，客户端入口随之加载失败、整页无法 hydrate。
 * 这里在 Nitro 中间件之前把 JSON 模块请求标记为脚本请求，让 Vite 正常编译。
 */
function jsonModuleDevPlugin(): Plugin {
  return {
    name: 'json-module-dev',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        const url = req.url ?? ''
        if (url.includes('?import') && /\.json(?:\?|$)/i.test(url)) {
          req.headers['sec-fetch-dest'] = 'script'
        }
        next()
      })
    },
  }
}

/**
 * TanStack Start（Vite + Nitro）配置
 *
 * - MDX 由 scripts/generate-mdx.mjs 在构建期编译为 TSX 模块，
 *   不依赖 @mdx-js/rollup 在 SSR 环境中的 transform
 * - 内容页开启静态预渲染，动态文章路由由 crawlLinks 从列表页顺带预渲染
 * - 产物输出到 .output，启动命令为 node .output/server/index.mjs
 */
export default defineConfig({
  server: {
    port: 3000,
  },
  preview: {
    // 预渲染阶段 TanStack 会启动 preview server 并回源拉取页面，
    // 固定 IPv4 避免容器内 localhost 解析到 ::1 导致 ECONNREFUSED
    host: '127.0.0.1',
  },
  resolve: {
    tsconfigPaths: true,
  },
  plugins: [
    jsonModuleDevPlugin(),
    ttsDevAudioPlugin(),
    tailwindcss(),
    tanstackStart({
      srcDirectory: 'src',
      prerender: {
        enabled: true,
        crawlLinks: true,
      },
    }),
    viteReact(),
    nitro(),
  ],
})
