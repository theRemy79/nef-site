import { withPayload } from '@payloadcms/next/withPayload'
import { initOpenNextCloudflareForDev } from '@opennextjs/cloudflare'

initOpenNextCloudflareForDev()

export default withPayload({
  trailingSlash: true,
  async redirects() {
    return [
      { source: '/admin-guide/:path*/', destination: '/admin/tools/field-guide/:path*/', permanent: false },
      { source: '/editor-guide/:path*/', destination: '/admin/tools/editor-handbook/', permanent: false },
      { source: '/advertising/', destination: '/admin/tools/advertising/', permanent: false },
      { source: '/examples/advertising-demo/', destination: '/admin/tools/examples/advertising/', permanent: false },
      { source: '/examples/destination-takeover/', destination: '/admin/tools/examples/destination-takeover/', permanent: false },
    ]
  },
  async headers() {
    return [{ source: '/admin/tools/:path*', headers: [
      { key: 'Cache-Control', value: 'private, no-store, max-age=0' },
      { key: 'X-Frame-Options', value: 'DENY' },
    ] }, { source: '/:path*', headers: [
      { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
      { key: 'X-Content-Type-Options', value: 'nosniff' },
    ] }]
  },
}, { devBundleServerPackages: false })
