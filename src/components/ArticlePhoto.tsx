import type { SerializedUploadNode } from '@payloadcms/richtext-lexical'

export default function ArticlePhoto({ node }: { node: SerializedUploadNode }) {
  const image = node.value
  if (typeof image !== 'object' || !image?.url) return null
  const alignment = node.fields?.alignment
  const placement = alignment === 'left' || alignment === 'right' ? ` article-photo--${alignment}` : ''
  const caption = typeof node.fields?.caption === 'string' ? node.fields.caption : undefined
  return <figure className={`article-photo${placement}`}>
    <img src={image.url} alt={typeof image.alt === 'string' ? image.alt : ''} loading="lazy" />
    {caption && <figcaption>{caption}</figcaption>}
  </figure>
}
