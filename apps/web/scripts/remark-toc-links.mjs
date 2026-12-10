/**
 * Remark plugin: stable heading ids.
 *
 * The article table of contents reads the rendered h2/h3 ids. IDs are also
 * useful for deep links even when the reader has JavaScript disabled.
 */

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

function walk(node, visit) {
  visit(node)
  if (node.children) {
    for (const child of node.children) walk(child, visit)
  }
}

export default function remarkHeadingIds() {
  return (tree) => {
    const headings = []
    const usedSlugs = new Set()

    walk(tree, (node) => {
      if (node.type !== 'heading' || (node.depth !== 2 && node.depth !== 3)) return

      const text = textContent(node).trim()
      const base = slugify(text) || `section-${headings.length + 1}`
      let slug = base
      let suffix = 1
      while (usedSlugs.has(slug)) {
        slug = `${base}-${suffix++}`
      }
      usedSlugs.add(slug)

      node.data = {
        ...(node.data || {}),
        hProperties: {
          ...(node.data?.hProperties || {}),
          id: slug,
        },
      }

      headings.push(slug)
    })
  }
}
