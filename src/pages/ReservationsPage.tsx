import { useEffect, useState } from 'react'

import { ActionButton } from '../components/ActionButton'
import { EmptyState } from '../components/EmptyState'
import { SectionHeading } from '../components/SectionHeading'
import { Toast } from '../components/Toast'
import { useFamily } from '../context/FamilyContext'
import { apiClient } from '../lib/api'
import type { Reservation } from '../lib/types'

function toList<T>(payload: T[] | { results: T[] }) { return Array.isArray(payload) ? payload : payload.results }

export function ReservationsPage() {
  const { familyId } = useFamily()
  const [reservations, setReservations] = useState<Reservation[]>([])
  const [error, setError] = useState('')
  const [pending, setPending] = useState<number | null>(null)
  useEffect(() => { if (familyId) void apiClient.get<Reservation[] | { results: Reservation[] }>('/reservations/').then((data) => setReservations(toList(data))).catch(() => setError('预约记录暂时无法加载。')) }, [familyId])
  async function cancel(id: number) { setPending(id); try { await apiClient.post(`/reservations/${id}/cancel/`); setReservations((current) => current.map((item) => item.id === id ? { ...item, status: 'cancelled' } : item)) } catch { setError('取消预约没有完成。') } finally { setPending(null) } }
  if (!familyId) return <section className="page-section compact-page"><EmptyState title="先选择一个家庭" copy="顶部输入家庭 ID 后，这里会显示预约队列。" /></section>
  return <section className="page-section list-page">{error && <Toast message={error} tone="error" onClose={() => setError('')} />}<SectionHeading eyebrow="预约队列" title="等一本书回到手边。" copy="有人正在阅读的书，可以先排进你的下一次阅读。" /><div className="loan-list reservation-list">{reservations.length ? reservations.map((reservation) => <article className="loan-row active" key={reservation.id}><div className="loan-title"><span className="loan-index">{String(reservation.id).padStart(2, '0')}</span><div><h3>实体副本 #{reservation.copy}</h3><p>创建于 {new Date(reservation.created_at).toLocaleDateString('zh-CN')}</p></div></div><span className={`status-pill ${reservation.status}`}>{reservation.status === 'active' ? '等待中' : reservation.status}</span>{reservation.status === 'active' && <ActionButton tone="quiet" disabled={pending === reservation.id} onClick={() => cancel(reservation.id)}>取消预约</ActionButton>}</article>) : <EmptyState title="预约队列是空的" copy="书架上的故事还在等你选择。" />}</div></section>
}
