import { createHash } from 'node:crypto'

/** Weak-style quoted ETag derived from the response body. */
export function weakEtag(value: string): string {
  return '"' + createHash('sha1').update(value).digest('base64url') + '"'
}

/** Whether an If-None-Match request header matches the given ETag. */
export function matchesIfNoneMatch(request: Request | undefined, etag: string): boolean {
  const header = request?.headers.get('if-none-match')
  if (!header) return false
  return header.split(',').some((raw) => {
    const value = raw.trim()
    return value === '*' || value === etag || value === 'W/' + etag
  })
}
