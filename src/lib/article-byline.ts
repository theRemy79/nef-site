import { getPayload } from 'payload'
import config from '../payload.config'

export async function articleByline(id: number) {
  const payload = await getPayload({ config })
  // Read the private account association server-side and expose only byline fields.
  const article = await payload.findByID({
    collection: 'articles', id, depth: 0, overrideAccess: true,
    disableErrors: true, select: { authorAccount: true },
  })
  const accountID = article?.authorAccount
  if (typeof accountID !== 'number') return undefined

  const account = await payload.findByID({
    collection: 'users', id: accountID, depth: 0, overrideAccess: true,
    disableErrors: true, select: { role: true, bylineName: true, authorImage: true },
  })
  const name = typeof account?.bylineName === 'string' ? account.bylineName.trim() : ''
  if (!account || !name || (account.role !== 'admin' && account.role !== 'editor')) return undefined

  const image = typeof account.authorImage === 'number' ? await payload.findByID({
    collection: 'media', id: account.authorImage, depth: 0, overrideAccess: false, disableErrors: true,
  }) : undefined
  return {
    name,
    portrait: typeof image?.mimeType === 'string' && image.mimeType.startsWith('image/') &&
      typeof image.url === 'string' ? image.url : undefined,
  }
}
