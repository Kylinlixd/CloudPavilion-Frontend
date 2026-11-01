import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'

import { ActionButton } from '../components/ActionButton'
import { EmptyState } from '../components/EmptyState'
import { SectionHeading } from '../components/SectionHeading'
import { Toast } from '../components/Toast'
import { useFamily } from '../context/FamilyContext'
import { apiClient, toList } from '../lib/api'
import { formatDate } from '../lib/format'
import type { Loan } from '../lib/types'

export function LoansPage() {
  const { familyId } = useFamily()
  const [loans, setLoans] = useState<Loan[]>([])
  const [error, setError] = useState('')
  const [pending, setPending] = useState<number | null>(null)
  const activeRef = useRef(true)

  const load = useCallback(async () => {
    if (!familyId) return
    try {
      const data = await apiClient.get<Loan[] | { results: Loan[] }>('/loans/')
      if (activeRef.current) setLoans(toList(data))
    } catch {
      if (activeRef.current) setError('借阅记录暂时无法加载。')
    }
  }, [familyId])

  useEffect(() => {
    activeRef.current = true
    void load()
    return () => { activeRef.current = false }
  }, [load])

  async function act(id: number, action: 'return' | 'renew') {
    setPending(id)
    try { await apiClient.post(`/loans/${id}/${action}/`); await load() } catch { setError(action === 'return' ? '归还没有完成。' : '续借没有完成，可能已达到续借上限。') } finally { setPending(null) }
  }

  if (!familyId) return <section className="page-section compact-page"><EmptyState title="先选择一个家庭" copy="顶部输入家庭 ID 后，这里会显示借阅记录。" /></section>
  const active = loans.filter((loan) => loan.is_active)
  return <section className="page-section list-page">{error && <Toast message={error} tone="error" onClose={() => setError('')} />}<SectionHeading eyebrow="借阅记录" title="让书离开书架，也让归还变得简单。" copy={`${active.length} 本书正在家人之间流动。`} action={<Link className="secondary-button" to="/catalog">再借一本 <span>→</span></Link>} /><div className="loan-list">{loans.length ? loans.map((loan) => <article className={`loan-row ${loan.is_active ? 'active' : ''}`} key={loan.id}><div className="loan-title"><span className="loan-index">{String(loan.id).padStart(2, '0')}</span><div><h3>{loan.book_title}</h3><p>{loan.borrower_name} · {loan.is_active ? `应还 ${formatDate(loan.due_at)}` : loan.returned_at ? `已于 ${formatDate(loan.returned_at)} 归还` : '借阅结束'}</p></div></div><span className={`status-pill ${loan.is_active ? 'borrowed' : 'returned'}`}>{loan.is_active ? '借阅中' : '已归还'}</span>{loan.is_active && <div className="row-actions"><ActionButton tone="quiet" disabled={pending === loan.id} onClick={() => act(loan.id, 'renew')}>续借</ActionButton><ActionButton disabled={pending === loan.id} onClick={() => act(loan.id, 'return')}>归还</ActionButton></div>}</article>) : <EmptyState title="还没有借阅" copy="去藏书里带走第一本书，阅读会从这里开始。" action={<Link className="primary-button" to="/catalog">打开藏书 <span>→</span></Link>} />}</div></section>
}
