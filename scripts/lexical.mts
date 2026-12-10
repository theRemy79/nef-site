export type Block = { tag: string; parts: [string, string | null][] }

export function archiveBody(lines: string[]) {
  return lexical(lines.map(line => {
    const heading = /^(#{2,3}) (.+)$/.exec(line)
    return heading
      ? { tag: `h${heading[1].length}`, parts: [[heading[2], null]] }
      : { tag: 'p', parts: [[line, null]] }
  }))
}

function editorialURL(raw: string | null) {
  if (!raw) return null
  const normalized = raw.trim().replaceAll(' ', '%20')
  if (/^\/(?![\/\\])[\w./%~-]*(?:[?#][\w.%=&~-]*)?$/.test(normalized)) return normalized
  try {
    const url = new URL(normalized)
    if (['http:', 'https:'].includes(url.protocol) && url.hostname.includes('.') &&
      !url.username && !url.password) return url.href
    if (['tel:', 'mailto:'].includes(url.protocol)) return url.href
  } catch {}
  return null
}

export function lexical(blocks: Block[]) {
  const element = { direction: null, format: '', indent: 0, version: 1 }
  return { root: { ...element, type: 'root', children: blocks.map(block => ({
    ...element, type: block.tag === 'p' ? 'paragraph' : 'heading',
    ...(block.tag !== 'p' ? { tag: block.tag === 'h1' ? 'h2' : block.tag } : { textFormat: 0, textStyle: '' }),
    children: block.parts.map(([text, rawURL]) => {
      const url = editorialURL(rawURL)
      const node = { type: 'text', version: 1, text, detail: 0, format: 0, mode: 'normal', style: '' }
      return url ? { ...element, type: 'link', fields: { url, linkType: 'custom', newTab: false }, children: [node] } : node
    }),
  })) } }
}
