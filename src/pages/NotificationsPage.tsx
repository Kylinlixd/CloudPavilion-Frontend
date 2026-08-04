import { useCallback, useEffect, useState } from 'react'

import { ActionButton } from '../components/ActionButton'
import { EmptyState } from '../components/EmptyState'
import { SectionHeading } from '../components/SectionHeading'
import { Toast } from '../components/Toast'
import { useFamily } from '../context/FamilyContext'
import { apiClient } from '../lib/api'
import type { Notification } from '../lib/types'

function toList<T>(payload: T[] | { results: T[] }) { return Array.isArray(payload) ? payload : payload.results }

export function NotificationsPage() {
  const { familyId } = useFamily()
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [error, setError] = useState('')
  const load = useCallback(async () => { if (familyId) setNotifications(toList(await apiClient.get<Notification[] | { results: Notification[] }>('/notifications/'))) }, [familyId])
  useEffect(() => { void load().catch(() => setError('通知暂时无法加载。')) }, [load])
  async function markRead(id: number) { try { const updated = await apiClient.post<Notification>(`/notifications/${id}/mark-read/`); setNotifications((current) => current.map((item) => item.id === id ? updated : item)) } catch { setError('通知状态没有更新。') } }
  async function markAllRead() { try { await apiClient.post('/notifications/mark-all-read/'); setNotifications((current) => current.map((item) => ({ ...item, is_read: true }))) } catch { setError('通知状态没有更新。') } }
  if (!familyId) return <section className="page-section compact-page"><EmptyState title="先选择一个家庭" copy="顶部输入家庭 ID 后，通知会在这里安静地出现。" /></section>
  const unread = notifications.filter((item) => !item.is_read).length
  return <section className="page-section list-page">{error && <Toast message={error} tone="error" onClose={() => setError('')} />}<SectionHeading eyebrow="通知" title="重要的事，不必反复记住。" copy={`${unread} 条通知还没有读过。`} action={unread ? <ActionButton tone="quiet" onClick={() => void markAllRead()}>全部标为已读</ActionButton> : undefined} /><div className="notification-list">{notifications.length ? notifications.map((notification) => <article className={`notification-row ${notification.is_read ? 'read' : ''}`} key={notification.id}><span className="notification-type">{notification.notification_type}</span><div><h3>{notification.title}</h3><p>{notification.content}</p><span>{new Date(notification.created_at).toLocaleString('zh-CN')}</span></div>{!notification.is_read && <button className="text-button" onClick={() => void markRead(notification.id)}>标为已读</button>}</article>) : <EmptyState title="现在没有新消息" copy="借阅到期、预约变化和家庭动态会在这里提醒你。" />}</div></section>
}
