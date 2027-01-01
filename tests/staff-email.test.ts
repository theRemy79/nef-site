import assert from 'node:assert/strict'
import test from 'node:test'
import { staffEmail } from '../src/lib/staff-email'

const message = {
  to: 'user@example.org', subject: 'Reset password',
  html: '<a href="https://fishing.northeastmediagroup.com/admin/reset/example">Reset</a>',
}

test('sends Payload reset links intact from the verified site domain', async () => {
  let calls = 0
  await staffEmail('re_example', async (url, options) => {
    calls++
    assert.equal(url, 'https://api.resend.com/emails')
    assert.equal(options?.redirect, 'manual')
    assert.equal(new Headers(options?.headers).get('Authorization'), 'Bearer re_example')
    assert.deepEqual(JSON.parse(String(options?.body)), {
      ...message, from: 'New England Fishing <accounts@mail.mynortheastguide.com>',
    })
    return Response.json({ id: 'example' })
  }).sendEmail(message)
  assert.equal(calls, 1)
})

test('rejects missing credentials and multiple recipients and hides provider details', async () => {
  const send = async () => new Response('private', { status: 403 })
  await assert.rejects(staffEmail(undefined, send).sendEmail(message), /not configured/)
  const adapter = staffEmail('re_example', send)
  await assert.rejects(adapter.sendEmail({ ...message, to: 'one@example.org,two@example.org' }), /Invalid/)
  await assert.rejects(adapter.sendEmail(message), { message: 'Staff email delivery failed (HTTP 403)' })
})

test('rejects redirects without forwarding the key or reset link', async () => {
  const adapter = staffEmail('re_example', async () => Response.redirect('https://example.org/', 307))
  await assert.rejects(adapter.sendEmail(message), /HTTP 307/)
})
