import { isClaimsApiEnabled } from './claimsService'

const TOKEN_KEYS = ['accessToken', 'access_token', 'authToken', 'jwtToken', 'jwt', 'token']
const baseUrl = (import.meta.env.VITE_CLAIMS_API_BASE_URL || '').trim().replace(/\/+$/, '')

function readToken() {
  for (const key of TOKEN_KEYS) {
    const stored = localStorage.getItem(key)
    if (!stored) continue
    let token = stored
    try {
      const parsed = JSON.parse(stored)
      if (typeof parsed === 'string') token = parsed
      else if (parsed && typeof parsed === 'object') token = parsed.accessToken || parsed.access_token || parsed.token || ''
    } catch {
      token = stored
    }
    if (typeof token === 'string' && token.trim()) return token.trim().replace(/^Bearer\s+/i, '')
  }
  return ''
}


export async function getCurrentUser() {
  const token = readToken()
  if (!isClaimsApiEnabled || !token) return null
  const response = await fetch(`${baseUrl}/api/auth/me`, {
    headers: { Accept: 'application/json', Authorization: `Bearer ${token}` },
  })
  if (!response.ok) return null
  return response.json()
}