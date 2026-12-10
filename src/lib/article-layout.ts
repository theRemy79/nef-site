import type { SerializedListItemNode, SerializedListNode, SerializedParagraphNode, SerializedTextNode } from '@payloadcms/richtext-lexical'
import type { Story } from './editorial'

type ArticleBody = NonNullable<Story['body']>
type Node = ArticleBody['root']['children'][number] & { children?: Node[]; text?: string }

function* descendants(nodes: Node[]): Generator<Node> {
  for (const node of nodes) {
    yield node
    if (node.children) yield* descendants(node.children)
  }
}

export function readingTime(body: Story['body']) {
  const words = Array.from(descendants(body?.root.children ?? []))
    .flatMap(node => node.text?.match(/[\p{L}\p{N}]+(?:[’'-][\p{L}\p{N}]+)*/gu) ?? [])
    .length
  return words ? `${Math.ceil(words / 225)} min read` : undefined
}

const properNames = [
  'Acme Kastmaster', 'Aquinnah', 'Block Island', 'Bomber Long-A', 'Buzzards Bay',
  'Cape Cod', 'Chris-Craft', 'Church Cove', 'Connecticut', 'Cordell Pencil Popper',
  'Creek Chub Striper Strike', 'Edgartown', 'Fall River', 'Four Mile River',
  'Galilee', 'Gloucester', 'Great Island', 'Greenville', 'Kennebec', 'Kineo',
  'Long Island Sound', 'Maine', 'Marblehead', 'Mayflower II', 'Menemsha',
  'Moosehead Lake', 'Narragansett Bay', 'New England', 'New Hampshire', 'New Haven',
  'New London', 'Newport', 'North Hero', 'Old Saybrook', 'Penobscot', 'Plymouth',
  'Point Judith', 'Portland', 'Rhode Island', 'Rockland', 'Salt Water Sportsman',
  'Santini Tube Lure', 'SPRO', 'Storm Wildeye Swim Shad', 'Vermont', 'Wellfleet',
  'Winnipesaukee', 'Winnie Salmon Charters', 'Woods Hole', 'Yo-Zuri Crystal Minnow',
  'CT', 'DIY', 'GPS', 'NH', 'NOAA', 'RI', 'TV', 'VHF',
].sort((a, b) => b.length - a.length)
const namesByLowercase = new Map(properNames.map(name => [name.toLowerCase(), name]))
const knownNames = new RegExp(`\\b(?:${properNames.join('|')})\\b`, 'gi')

function sentenceCase(title: string) {
  return title.toLowerCase()
    .replace(knownNames, name => namesByLowercase.get(name.toLowerCase()) ?? name)
    .replace(/\p{L}/u, letter => letter.toUpperCase())
}

export function articleOutline(body: ArticleBody | undefined) {
  const used = new Set<string>()
  const headings = []
  for (const node of descendants(body?.root.children ?? [])) {
    if (node.type !== 'heading') continue
    const heading = node as Node & { tag: string }
    const title = Array.from(descendants(node.children ?? []), child => child.text ?? '').join('').trim()
    if (!title) continue
    const slug = title.normalize('NFKD').toLowerCase().replace(/\p{M}/gu, '')
      .replace(/['’]/g, '').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || 'section'
    const base = `section-${slug}`
    let id = base
    for (let suffix = 2; used.has(id); suffix++) id = `${base}-${suffix}`
    used.add(id)
    headings.push({ id, title: sentenceCase(title), level: Number(heading.tag.slice(1)), node })
  }
  return headings
}

const bullet = /^•\s+/

export function articleLayout(body: ArticleBody): ArticleBody {
  const children: Node[] = []
  let items: SerializedListItemNode[] | undefined

  for (const node of body.root.children) {
    const paragraph = node.type === 'paragraph' ? node as SerializedParagraphNode : undefined
    const [first, ...rest] = paragraph?.children ?? []
    const text = first?.type === 'text' ? first as SerializedTextNode : undefined
    if (!paragraph || !text || !bullet.test(text.text)) {
      items = undefined
      children.push(node)
      continue
    }

    if (!items) {
      items = []
      const list: SerializedListNode = {
        type: 'list', version: 1, tag: 'ul', listType: 'bullet', start: 1,
        direction: paragraph.direction, format: '', indent: 0, children: items,
      }
      children.push(list)
    }
    items.push({
      type: 'listitem', version: 1, value: items.length + 1, checked: undefined,
      direction: paragraph.direction, format: paragraph.format, indent: paragraph.indent,
      children: [{ ...text, text: text.text.replace(bullet, '') } as SerializedTextNode, ...rest],
    })
  }

  return { ...body, root: { ...body.root, children } }
}
