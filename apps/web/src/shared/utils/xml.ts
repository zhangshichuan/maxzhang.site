/**
 * Escape text for XML text nodes and attribute values.
 */
export function escapeXml(value: string): string {
  return value.replace(/[<>&'"]/g, (match) => {
    switch (match) {
      case '<':
        return '&lt;'
      case '>':
        return '&gt;'
      case '&':
        return '&amp;'
      case "'":
        return '&apos;'
      case '"':
        return '&quot;'
      default:
        return match
    }
  })
}
