import { getMdxModule } from '../mdx'
import { mdxComponents } from './mdx-components'
import * as React from 'react'

interface PostMdxProps {
  locale: string
  slug: string
}

/**
 * 渲染构建期编译好的 MDX 组件。
 *
 * ```mermaid 代码块交给 Mermaid 客户端组件渲染；其余代码块由 CodeBlock
 * 提供复制按钮；H2 由 HeadingAnchor 提供本节链接。组件映射是模块级常量，
 * 避免每次渲染重建组件身份导致整棵 MDX 子树重挂载。
 */
export function PostMdx({ locale, slug }: PostMdxProps) {
  const mdxPromise = getMdxModule(locale, slug)
  const MdxContent = mdxPromise ? React.use(mdxPromise).default : null

  if (!MdxContent) return null

  return <MdxContent components={mdxComponents} />
}
