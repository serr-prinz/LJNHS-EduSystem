import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { apiPost, onSessionExpired, API_URL } from './api.js'

describe('apiPost', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn())
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('POSTs stringified JSON to API_URL with the exact pinned Content-Type header', async () => {
    fetch.mockResolvedValue(new Response(JSON.stringify({ ok: true }), { status: 200 }))

    await apiPost({ action: 'login', username: 'u' })

    expect(fetch).toHaveBeenCalledTimes(1)
    const [url, init] = fetch.mock.calls[0]
    expect(url).toBe(API_URL)
    expect(init.method).toBe('POST')
    expect(init.headers['Content-Type']).toBe('text/plain;charset=utf-8')
    expect(init.body).toBe(JSON.stringify({ action: 'login', username: 'u' }))
  })

  it('returns parsed JSON on success', async () => {
    fetch.mockResolvedValue(
      new Response(JSON.stringify({ ok: true, token: 't' }), { status: 200 }),
    )

    const data = await apiPost({ action: 'login' })

    expect(data).toEqual({ ok: true, token: 't' })
  })

  it('on HTTP 401 calls the session-expiry handler and throws the exact expiry message', async () => {
    const handler = vi.fn()
    onSessionExpired(handler)

    fetch.mockResolvedValue(
      new Response(JSON.stringify({ message: 'Token expired' }), { status: 401 }),
    )

    await expect(apiPost({ action: 'profile', token: 't' })).rejects.toThrow(
      'Your session has expired. Please sign in again.',
    )
    expect(handler).toHaveBeenCalledTimes(1)
  })

  it.each([
    'Your session has expired. Please sign in again.',
    'Your session is invalid. Please sign in again.',
  ])('on a 200 error envelope carrying the real backend message %j, triggers session expiry', async (realMessage) => {
    const handler = vi.fn()
    onSessionExpired(handler)

    fetch.mockResolvedValue(
      new Response(
        JSON.stringify({ status: 'error', message: realMessage }),
        { status: 200 },
      ),
    )

    await expect(apiPost({ action: 'dashboard_updates', token: 't' })).rejects.toThrow(
      'Your session has expired. Please sign in again.',
    )
    expect(handler).toHaveBeenCalledTimes(1)
  })

  it('on a 200 response whose message matches session-expired, behaves the same as 401', async () => {
    const handler = vi.fn()
    onSessionExpired(handler)

    fetch.mockResolvedValue(
      new Response(
        JSON.stringify({ success: false, message: 'Session token expired' }),
        { status: 200 },
      ),
    )

    await expect(apiPost({ action: 'dashboard_updates', token: 't' })).rejects.toThrow(
      'Your session has expired. Please sign in again.',
    )
    expect(handler).toHaveBeenCalledTimes(1)
  })

  it('on other non-ok responses throws the server message', async () => {
    fetch.mockResolvedValue(
      new Response(JSON.stringify({ message: 'Invalid credentials' }), { status: 400 }),
    )

    await expect(apiPost({ action: 'login' })).rejects.toThrow('Invalid credentials')
  })

  it('on non-ok without a message throws a generic error', async () => {
    fetch.mockResolvedValue(new Response('{}', { status: 500 }))

    await expect(apiPost({ action: 'x' })).rejects.toThrow(/failed/i)
  })

  it('on HTTP 200 with status error in the body throws the body message', async () => {
    fetch.mockResolvedValue(
      new Response(JSON.stringify({ status: 'error', message: 'Sheet is unavailable' }), {
        status: 200,
      }),
    )

    await expect(apiPost({ action: 'dashboard_updates', token: 't' })).rejects.toThrow(
      'Sheet is unavailable',
    )
  })
})
