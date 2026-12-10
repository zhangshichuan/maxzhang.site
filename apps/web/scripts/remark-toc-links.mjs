/**
 * Remark plugin: heading ids + clickable "章节" tables.
 *
 * The article overview tables use `章节` and `内容` columns.
 * This plugin assigns stable ids to h2 headings and turns the content cells
 * into anchor links, so every article gets a working reading-path table
 * without hand-written anchors.
 */

const TOC_HEADERS = new Set(['章节', 'Chapter', 'Section', 'Contents'])

function textContent(node) {
  if (node.type === 'text' || node.type === 'inlineCode') return node.value
  if (node.type === 'image') return node.alt || ''
  if (node.children) return node.children.map(textContent).join('')
  return ''
}

function slugify(value) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
}

function headingNumber(text) {
  const match = text.match(/^(\d+)(?:[.、]|\s)/)
  return match ? Number(match[1]) : null
}

function chapterNumber(label) {
  const match = label.match(/^第\s*(\d+)(?:\s*[-–]\s*\d+)?\s*节$/u)
  if (match) return Number(match[1])

  const english = label.match(/^(?:Chapter|Section)\s+(\d+)(?:\s*[-–]\s*\d+)?$/iu)
  return english ? Number(english[1]) : null
}

function findHeading(label, chapterLabel, headings) {
  const number = chapterNumber(chapterLabel)
  if (number !== null) return headings.find((heading) => heading.number === number)

  if (/^附录|^Appendix/iu.test(chapterLabel) || /^附录|^Appendix/iu.test(label)) {
    return headings.find((heading) => /^附录|^Appendix/iu.test(heading.text))
  }

  const normalized = label.trim()
  return headings.find((heading) => heading.text === normalized || heading.text.includes(normalized))
}

function walk(node, visit) {
  visit(node)
  if (node.children) {
    for (const child of node.children) walk(child, visit)
  }
}

export default function remarkTocLinks() {
  return (tree) => {
    const headings = []
    const usedSlugs = new Map()

    walk(tree, (node) => {
      if (node.type !== 'heading' || (node.depth !== 2 && node.depth !== 3)) return

      const text = textContent(node).trim()
      const base = slugify(text) || `section-${headings.length + 1}`
      let slug = base
      let suffix = 1
      while (usedSlugs.has(slug)) {
        slug = `${base}-${suffix++}`
      }
      usedSlugs.set(slug, true)

      node.data = {
        ...(node.data || {}),
        hProperties: {
          ...(node.data?.hProperties || {}),
          id: slug,
        },
      }

      headings.push({ text, number: headingNumber(text), slug, depth: node.depth })
    })

    walk(tree, (node) => {
      if (node.type !== 'table') return

      const header = node.children?.[0]
      const firstHeader = header?.children?.[0]
      if (!firstHeader || !TOC_HEADERS.has(textContent(firstHeader).trim())) return

      for (const row of node.children.slice(1)) {
        const chapterCell = row.children?.[0]
        const contentCell = row.children?.[1]
        if (!chapterCell || !contentCell || contentCell.children?.some((child) => child.type === 'link')) continue

        const chapterLabel = textContent(chapterCell).trim()
        const label = textContent(contentCell).trim()
        const target = findHeading(label, chapterLabel, headings.filter((heading) => heading.depth === 2))
        if (!target) continue

        contentCell.children = [
          {
            type: 'link',
            url: `#${target.slug}`,
            data: { hProperties: { className: ['toc-link'] } },
            children: contentCell.children,
          },
        ]
      }
    })
  }
}
