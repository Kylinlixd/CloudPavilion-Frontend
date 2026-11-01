/** Format a date string for display. Returns '—' for invalid/empty values. */
export function formatDate(value: string | null | undefined): string {
  if (!value || typeof value !== 'string') return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleDateString('zh-CN')
}

/** Format a datetime string for display. Returns '—' for invalid/empty values. */
export function formatDateTime(value: string | null | undefined): string {
  if (!value || typeof value !== 'string') return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleString('zh-CN')
}
