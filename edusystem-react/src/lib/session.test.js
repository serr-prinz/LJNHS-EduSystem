// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { parseTokenClaims, sessionValid, login, restoreSession, signOut, roleOf } from './session.js'

function makeToken(claims) {
  const b64 = (obj) =>
    btoa(unescape(encodeURIComponent(JSON.stringify(obj))))
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '')
  // Real backend shape: base64url(claims) + '.' + base64url(HMAC) — two parts, no JWT header.
  return `${b64(claims)}.sig`
}

const FUTURE = Math.floor(Date.now() / 1000) + 3600
const PAST = Math.floor(Date.now() / 1000) - 3600

describe('parseTokenClaims', () => {
  it('parses a hand-built token with known claims including a UTF-8 name', () => {
    const claims = { sub: 'jdelacruz', name: 'José Dela Cruz', role: 'student', expiresAt: FUTURE }
    expect(parseTokenClaims(makeToken(claims))).toEqual(claims)
  })

  it('returns null on garbage input', () => {
    expect(parseTokenClaims('not-a-token')).toBeNull()
    expect(parseTokenClaims('')).toBeNull()
  })
})

describe('sessionValid', () => {
  it('is false for null claims or past expiry', () => {
    expect(sessionValid(null)).toBe(false)
    expect(sessionValid({ expiresAt: PAST })).toBe(false)
  })

  it('is true for future expiry', () => {
    expect(sessionValid({ expiresAt: FUTURE })).toBe(true)
  })
})

describe('login', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('on success stores token and user and returns the user', async () => {
    const user = { username: 'jdelacruz', role: 'student', roleLabel: 'Student' }
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ status: 'success', token: 'tok123', user }), { status: 200 }),
    ))

    const result = await login({ username: 'jdelacruz', password: 'pw', role: 'student' })

    expect(result).toEqual(user)
    expect(localStorage.getItem('edusystem_token')).toBe('tok123')
    expect(JSON.parse(localStorage.getItem('edusystem_user'))).toEqual(user)
  })

  it('sends the exact login payload', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ status: 'success', token: 't', user: {} }), { status: 200 }),
    ))

    await login({ username: 'u', password: 'p', role: 'admin' })

    expect(JSON.parse(fetch.mock.calls[0][1].body)).toEqual({
      action: 'login', username: 'u', password: 'p', role: 'admin',
    })
  })

  it('propagates the backend failure message and stores no token', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ status: 'error', message: 'Invalid credentials' }), { status: 200 }),
    ))

    await expect(login({ username: 'u', password: 'p', role: 'student' })).rejects.toThrow(
      'Invalid credentials',
    )
    expect(localStorage.getItem('edusystem_token')).toBeNull()
  })
})

describe('restoreSession', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('returns { token, user } when a valid token is stored', () => {
    const user = { username: 'a', role: 'admin', roleLabel: 'Admin' }
    localStorage.setItem('edusystem_token', makeToken({ sub: 'a', expiresAt: FUTURE }))
    localStorage.setItem('edusystem_user', JSON.stringify(user))

    expect(restoreSession()).toEqual({
      token: makeToken({ sub: 'a', expiresAt: FUTURE }),
      user,
    })
  })

  it('clears storage and returns null for an expired stored token', () => {
    localStorage.setItem('edusystem_token', makeToken({ sub: 'a', expiresAt: PAST }))
    localStorage.setItem('edusystem_user', JSON.stringify({ username: 'a' }))

    expect(restoreSession()).toBeNull()
    expect(localStorage.getItem('edusystem_token')).toBeNull()
    expect(localStorage.getItem('edusystem_user')).toBeNull()
  })

  it('returns null when nothing is stored', () => {
    expect(restoreSession()).toBeNull()
  })
})

describe('signOut', () => {
  it('clears both keys', () => {
    localStorage.setItem('edusystem_token', 't')
    localStorage.setItem('edusystem_user', '{}')

    signOut()

    expect(localStorage.getItem('edusystem_token')).toBeNull()
    expect(localStorage.getItem('edusystem_user')).toBeNull()
  })
})

describe('roleOf', () => {
  it('student via role: lowercase + stripped', () => {
    const r = roleOf({ role: 'Student' })
    expect(r.isStudent).toBe(true)
    expect(r.isAdminLevel).toBe(false)
    expect(r.isMainAdmin).toBe(false)
  })

  it('student via roleLabel when role is missing', () => {
    expect(roleOf({ roleLabel: 'Main Admin' }).isStudent).toBe(false)
    expect(roleOf({ role: '', roleLabel: 'Student' }).isStudent).toBe(true)
  })

  it('admin level for role admin', () => {
    const r = roleOf({ role: 'admin', roleLabel: 'Admin' })
    expect(r.isAdminLevel).toBe(true)
    expect(r.isMainAdmin).toBe(false)
  })

  it('main admin is both admin level and main admin', () => {
    const r = roleOf({ role: 'main_admin', isMainAdmin: true })
    expect(r.isMainAdmin).toBe(true)
    expect(r.isAdminLevel).toBe(true)
  })
})
