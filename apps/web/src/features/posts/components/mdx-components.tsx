import * as ArticleFigures from '@/src/shared/components/mdx/article-figures'
import {
  Callout,
  CodeBlock,
  Compare,
  CompareItem,
  Details,
  Figure,
  HeadingAnchor,
  LinkCard,
  Stat,
  Stats,
  Steps,
  Tab,
  Tabs,
  Takeaways,
  Term,
  Timeline,
  TimelineItem,
} from '@/src/shared/components/mdx'
import * as React from 'react'

function MdxLink({ href, children, ...props }: React.ComponentPropsWithoutRef<'a'>) {
  if (typeof href === 'string' && /^https?:\/\//i.test(href)) {
    return (
      <a href={href} {...props} target="_blank" rel="noopener noreferrer">
        {children}
      </a>
    )
  }

  return (
    <a href={href} {...props}>
      {children}
    </a>
  )
}

function ScrollTable(props: React.ComponentPropsWithoutRef<'table'>) {
  return (
    <div className="table-scroll">
      <table {...props} />
    </div>
  )
}

/**
 * Module-level registry.
 *
 * Keeping this object outside `PostMdx` matters: a new component identity on
 * every render makes React unmount and remount the whole MDX subtree, which
 * resets copy buttons, tabs, and figure state. Article-specific figures are
 * spread in from `article-figures` so each MDX page sees every bespoke figure
 * without imports.
 */
export const mdxComponents = {
  ...ArticleFigures,
  Callout,
  Compare,
  CompareItem,
  Details,
  Figure,
  HeadingAnchor,
  LinkCard,
  Stat,
  Stats,
  Steps,
  Tab,
  Tabs,
  Takeaways,
  Term,
  Timeline,
  TimelineItem,
  a: MdxLink,
  h2: HeadingAnchor,
  pre: CodeBlock,
  table: ScrollTable,
}
