import { apiPost } from './api.js'

const TOKEN_KEY = 'edusystem_token'
const USER_KEY = 'edusystem_user'

export const LOGIN_FAILED_MESSAGE =
  'Sign-in failed. Check your username, password, and account type.'

export function parseTokenClaims(token) {
  try {
    // Backend token shape: base64url(claims) + '.' + base64url(HMAC) — the claims are part 0.
    const parts = token.split('.')
    if (parts.length !== 2) return null
    const payload = parts[0]
    const json = decodeURIComponent(
      escape(atob(payload.replace(/-/g, '+').replace(/_/g, '/'))),
    )
    return JSON.parse(json)
  } catch {
    return null
  }
}

export function sessionValid(claims) {
  if (!claims || typeof claims.expiresAt !== 'number') return false
  return claims.expiresAt * 1000 > Date.now()
}

export async function login({ username, password, role }) {
  const data = await apiPost({ action: 'login', username, password, role })
  if (data && data.status === 'success') {
    localStorage.setItem(TOKEN_KEY, data.token)
    localStorage.setItem(USER_KEY, JSON.stringify(data.user))
    return data.user
  }
  throw new Error(LOGIN_FAILED_MESSAGE)
}

export function restoreSession() {
  let token = null
  let user = null
  try {
    token = localStorage.getItem(TOKEN_KEY)
    user = JSON.parse(localStorage.getItem(USER_KEY))
  } catch {
    token = null
    user = null
  }
  if (token && user && sessionValid(parseTokenClaims(token))) {
    return { token, user }
  }
  signOut()
  return null
}

export function signOut() {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(USER_KEY)
}

export function roleOf(user) {
  const normalized = String(user.role || user.roleLabel || '')
    .toLowerCase()
    .replace(/[\s_-]+/g, '')
  const isStudent = normalized === 'student'
  const isMainAdmin = !!user.isMainAdmin
  const isAdminLevel = normalized === 'admin' || isMainAdmin
  return { isStudent, isAdminLevel, isMainAdmin, roleLabel: user.roleLabel || user.role }
}
