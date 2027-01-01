import type { PayloadEmailAdapter } from 'payload'

const sender = 'accounts@mail.mynortheastguide.com'
const brand = 'New England Fishing'

// Payload builds the reset URL from serverURL and the configured admin route.
export function staffEmail(key: string | undefined, send = fetch): ReturnType<PayloadEmailAdapter> {
  return {
    name: 'resend',
    defaultFromAddress: sender,
    defaultFromName: brand,
    async sendEmail({ to, subject, html }) {
      if (!key?.startsWith('re_')) throw Error('Staff email is not configured')
      if (typeof to !== 'string' || !/^[^\s<>@,;]+@[^\s<>@,;]+\.[^\s<>@,;]+$/.test(to) ||
          typeof html !== 'string' || !subject) throw Error('Invalid staff email')
      const response = await send('https://api.resend.com/emails', {
        method: 'POST',
        redirect: 'manual',
        signal: AbortSignal.timeout(10000),
        headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
        body: JSON.stringify({ from: brand + ' <' + sender + '>', to, subject, html }),
      })
      if (!response.ok) throw Error('Staff email delivery failed (HTTP ' + response.status + ')')
    },
  }
}
