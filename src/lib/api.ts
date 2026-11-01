import { clearFamilyId, clearSession, getAccessToken, getFamilyId, getRefreshToken, setSession } from './storage'

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api/v1').replace(/\/$/, '')

export class ApiError extends Error {
  status: number
  payload: unknown

  constructor(status: number, message: string, payload: unknown = null) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.payload = payload
  }
}

function parsePayload(text: string) {
  if (!text) return null
  try {
    return JSON.parse(text)
  } catch {
    return text
  }
}

function messageFromPayload(payload: unknown, fallback: string) {
  if (payload && typeof payload === 'object' && 'detail' in payload) {
    const detail = payload.detail
    if (typeof detail === 'string') return detail
    if (Array.isArray(detail)) return detail.join(' ')
  }
  if (payload && typeof payload === 'object') {
    // DRF form errors: { field: [msg] }
    const messages: string[] = []
    for (const key of Object.keys(payload)) {
      const val = payload[key]
      if (Array.isArray(val)) messages.push(val.join(' '))
      else if (typeof val === 'string') messages.push(val)
    }
    if (messages.length) return messages.join(' ')
  }
  return fallback
}

// Single-flight refresh: prevents multiple concurrent 401s from triggering
// parallel refresh requests (which would fail with rotation enabled).
let refreshPromise: Promise<string | null> | null = null

async function refreshAccessTokenOnce(): Promise<string | null> {
  if (refreshPromise) return refreshPromise
  refreshPromise = doRefresh()
    .finally(() => { refreshPromise = null })
  return refreshPromise
}

async function doRefresh(): Promise<string | null> {
  const refresh = getRefreshToken()
  if (!refresh) return null
  try {
    const response = await fetchWithTimeout(`${API_BASE_URL}/auth/token/refresh/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh }),
    }, 15000)
    if (!response.ok) return null
    const payload = (await response.json()) as { access: string; refresh?: string }
    setSession(payload.access, payload.refresh || refresh)
    return payload.access
  } catch {
    return null
  }
}

// Unauthorized handler: clears session and notifies the app to redirect to login.
type UnauthorizedHandler = () => void
let unauthorizedHandler: UnauthorizedHandler | null = null

export function setUnauthorizedHandler(handler: UnauthorizedHandler) {
  unauthorizedHandler = handler
}

function handleUnauthorized() {
  clearSession()
  clearFamilyId()
  if (unauthorizedHandler) unauthorizedHandler()
}

function fetchWithTimeout(url: string, options: RequestInit, timeoutMs = 15000): Promise<Response> {
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), timeoutMs)
  return fetch(url, { ...options, signal: controller.signal })
    .finally(() => clearTimeout(timeout))
}

async function request<T>(path: string, options: RequestInit = {}, allowRefresh = true): Promise<T> {
  const headers = new Headers(options.headers)
  if (!headers.has('Content-Type') && options.body) headers.set('Content-Type', 'application/json')
  const access = getAccessToken()
  const familyId = getFamilyId()
  if (access) headers.set('Authorization', `Bearer ${access}`)
  if (familyId) headers.set('X-Family-ID', familyId)

  let response: Response
  try {
    response = await fetchWithTimeout(`${API_BASE_URL}${path}`, { ...options, headers })
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new ApiError(0, '请求超时，请检查网络后重试')
    }
    throw new ApiError(0, '网络连接失败，请检查网络')
  }

  if (response.status === 401 && allowRefresh && path !== '/auth/token/refresh/') {
    const newAccess = await refreshAccessTokenOnce()
    if (newAccess) {
      // Retry with new token
      const retryHeaders = new Headers(headers)
      retryHeaders.set('Authorization', `Bearer ${newAccess}`)
      try {
        response = await fetchWithTimeout(`${API_BASE_URL}${path}`, { ...options, headers: retryHeaders })
      } catch {
        throw new ApiError(0, '网络连接失败，请检查网络')
      }
    } else {
      // Refresh failed — clear session and notify
      handleUnauthorized()
    }
  }

  const payload = parsePayload(await response.text())
  if (!response.ok) {
    throw new ApiError(response.status, messageFromPayload(payload, `请求失败（${response.status}）`), payload)
  }
  return payload as T
}

export const apiClient = {
  get: <T>(path: string) => request<T>(path),
  post: <T>(path: string, body?: unknown) => request<T>(path, { method: 'POST', body: body === undefined ? undefined : JSON.stringify(body) }),
  patch: <T>(path: string, body: unknown) => request<T>(path, { method: 'PATCH', body: JSON.stringify(body) }),
  delete: <T>(path: string) => request<T>(path, { method: 'DELETE' }),
}

/**
 * Normalize an API list payload into an array.
 * Handles plain arrays, DRF-style { results: [...] } envelopes,
 * and null/undefined for defensive decoding.
 */
export function toList<T>(payload: T[] | { results: T[] } | null | undefined): T[] {
  if (Array.isArray(payload)) return payload
  if (payload?.results) return payload.results
  return []
}

export { API_BASE_URL }
