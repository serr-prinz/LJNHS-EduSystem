export const API_URL =
  'https://script.google.com/macros/s/AKfycbyHonmhUU4pj6_zFAH-HNtNtY_gu8tKEuSIgLzHV7QOfBqlyGu4zXihdIqnFooMsp0b/exec'

const EXPIRY_RE = /session (has )?(token )?(expired|invalid)|session is invalid/i
export const SESSION_EXPIRED_MESSAGE = 'Your session has expired. Please sign in again.'

let expiryHandler = null

export function onSessionExpired(fn) {
  expiryHandler = fn
}

export async function apiPost(payload) {
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(payload),
  })

  let data = {}
  try {
    data = await response.json()
  } catch {
    data = {}
  }

  if (response.status === 401 || (data.message && EXPIRY_RE.test(data.message))) {
    if (expiryHandler) expiryHandler()
    throw new Error(SESSION_EXPIRED_MESSAGE)
  }

  if (!response.ok) {
    throw new Error(data.message || `Request failed (HTTP ${response.status})`)
  }

  if (data.status === 'error') {
    throw new Error(data.message || 'Request failed')
  }

  return data
}
