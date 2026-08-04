import { getAccessToken, getFamilyId, getRefreshToken, setSession } from './storage'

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
  if (payload && typeof payload === 'object' && 'detail' in payload && typeof payload.detail === 'string') {
    return payload.detail
  }
  return fallback
}

async function refreshAccessToken() {
  const refresh = getRefreshToken()
  if (!refresh) return null
  const response = await fetch(`${API_BASE_URL}/auth/token/refresh/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refresh }),
  })
  if (!response.ok) return null
  const payload = (await response.json()) as { access: string; refresh?: string }
  setSession(payload.access, payload.refresh || refresh)
  return payload.access
}

async function request<T>(path: string, options: RequestInit = {}, allowRefresh = true): Promise<T> {
  const headers = new Headers(options.headers)
  if (!headers.has('Content-Type') && options.body) headers.set('Content-Type', 'application/json')
  const access = getAccessToken()
  const familyId = getFamilyId()
  if (access) headers.set('Authorization', `Bearer ${access}`)
  if (familyId) headers.set('X-Family-ID', familyId)

  const response = await fetch(`${API_BASE_URL}${path}`, { ...options, headers })
  if (response.status === 401 && allowRefresh && path !== '/auth/token/refresh/') {
    const newAccess = await refreshAccessToken()
    if (newAccess) return request<T>(path, options, false)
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

export { API_BASE_URL }
