export function videoURL(input?: string) {
  if (!input) return
  input = input.trim()
  if (/^[a-zA-Z0-9_-]{11}$/.test(input)) return 'https://www.youtube-nocookie.com/embed/' + input
  try {
    const url = new URL(input)
    if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) return
    const id = url.hostname === 'youtu.be' ? url.pathname.slice(1) :
      ['youtube.com', 'www.youtube.com', 'www.youtube-nocookie.com'].includes(url.hostname) ?
        url.pathname.match(/^\/(?:embed|shorts)\/([\w-]{11})\/?$/)?.[1] ?? url.searchParams.get('v') : null
    if (id && /^[a-zA-Z0-9_-]{11}$/.test(id)) return 'https://www.youtube-nocookie.com/embed/' + id
  } catch {}
}
