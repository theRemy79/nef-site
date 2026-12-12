import ArticleImageDialog from './ArticleImageDialog'
import type { SerializedUploadNode } from '@payloadcms/richtext-lexical'

export default function ArticlePhoto({ node }: { node: SerializedUploadNode }) {
  const image = node.value
  if (typeof image !== 'object' || typeof image?.url !== 'string' || !image.url) return null
  const alignment = node.fields?.alignment
  const placement = alignment === 'left' || alignment === 'right' ? ` article-photo--${alignment}` : ''
  const caption = typeof node.fields?.caption === 'string' ? node.fields.caption : undefined
  return <figure className={`article-photo${placement}`}>
    <ArticleImageDialog src={image.url} alt={typeof image.alt === 'string' ? image.alt : ''} caption={caption} />
    {caption && <figcaption>{caption}</figcaption>}
  </figure>
}
