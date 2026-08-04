import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest'

import { apiClient } from './api'

describe('apiClient', () => {
  const fetchMock = vi.fn()

  beforeEach(() => {
    vi.stubGlobal('fetch', fetchMock)
    localStorage.clear()
    fetchMock.mockReset()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('adds the access token and family context to protected requests', async () => {
    localStorage.setItem('cloudpavilion.access', 'access-token')
    localStorage.setItem('cloudpavilion.family', '7')
    fetchMock.mockResolvedValue(new Response(JSON.stringify({ id: 1 }), { status: 200 }))

    const result = await apiClient.get<{ id: number }>('/books/')

    expect(result).toEqual({ id: 1 })
    const [url, options] = fetchMock.mock.calls[0]
    expect(url).toBe('http://127.0.0.1:8000/api/v1/books/')
    expect(options.headers.get('Authorization')).toBe('Bearer access-token')
    expect(options.headers.get('X-Family-ID')).toBe('7')
  })

  it('refreshes once and retries when the access token expires', async () => {
    localStorage.setItem('cloudpavilion.access', 'expired')
    localStorage.setItem('cloudpavilion.refresh', 'refresh-token')
    fetchMock
      .mockResolvedValueOnce(new Response(JSON.stringify({ detail: '过期' }), { status: 401 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ access: 'new-access' }), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ ok: true }), { status: 200 }))

    await expect(apiClient.get<{ ok: boolean }>('/health/')).resolves.toEqual({ ok: true })
    expect(localStorage.getItem('cloudpavilion.access')).toBe('new-access')
    expect(fetchMock).toHaveBeenCalledTimes(3)
  })

  it('normalizes backend failures into ApiError', async () => {
    fetchMock.mockResolvedValue(new Response(JSON.stringify({ detail: '没有权限' }), { status: 403 }))

    await expect(apiClient.get('/audit-logs/')).rejects.toEqual(expect.objectContaining({ status: 403, message: '没有权限' }))
  })
})
