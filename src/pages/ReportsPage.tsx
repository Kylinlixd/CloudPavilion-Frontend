import { useEffect, useRef, useState } from 'react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

import { BookCover } from '../components/BookCover'
import { ChartCard } from '../components/ChartCard'
import { EmptyState } from '../components/EmptyState'
import { SectionHeading } from '../components/SectionHeading'
import { Toast } from '../components/Toast'
import { useFamily } from '../context/FamilyContext'
import { apiClient } from '../lib/api'
import type { AnnualReport, Recommendation } from '../lib/types'

export function ReportsPage() {
  const { familyId } = useFamily()
  const [report, setReport] = useState<AnnualReport | null>(null)
  const [recommendations, setRecommendations] = useState<Recommendation[]>([])
  const [year, setYear] = useState(new Date().getFullYear())
  const [error, setError] = useState('')
  const activeRef = useRef(true)
  useEffect(() => {
    if (!familyId) return
    activeRef.current = true
    setReport(null)
    Promise.all([apiClient.get<AnnualReport>(`/reports/annual/?year=${year}`), apiClient.get<{ books: Recommendation[] }>('/reports/recommendations/')]).then(([nextReport, nextRecommendations]) => {
      if (!activeRef.current) return
      setReport(nextReport)
      setRecommendations(nextRecommendations.books)
    }).catch(() => {
      if (activeRef.current) setError('报告暂时无法生成，请确认家庭设置。')
    })
    return () => { activeRef.current = false }
  }, [familyId, year])
  if (!familyId) return <section className="page-section compact-page"><EmptyState title="先选择一个家庭" copy="顶部输入家庭 ID 后，报告会从借阅记录中生成。" /></section>
  return <section className="page-section reports-page">{error && <Toast message={error} tone="error" onClose={() => setError('')} />}<SectionHeading eyebrow="年度阅读报告" title="回头看，才知道读过多远。" copy="把这一年的借阅变成一张轻盈的阅读地图。" action={<label className="year-select">年度<select value={year} onChange={(event) => setYear(Number(event.target.value))}><option value={new Date().getFullYear()}>{new Date().getFullYear()}</option><option value={new Date().getFullYear() - 1}>{new Date().getFullYear() - 1}</option><option value={new Date().getFullYear() - 2}>{new Date().getFullYear() - 2}</option></select></label>} /><div className="report-summary"><div><span className="card-kicker">这一年借过</span><strong>{report?.total_loans ?? '—'}</strong><p>次借阅动作</p></div><div><span className="card-kicker">阅读节奏</span><strong>{report ? Math.round(report.total_loans / 12 * 10) / 10 : '—'}</strong><p>每月平均</p></div><div><span className="card-kicker">最常出现</span><strong>{report?.categories[0]?.['copy__book__category'] || '—'}</strong><p>借阅分类</p></div></div><div className="charts-grid"><ChartCard title="每月借阅" note={`${year} 年`}><ResponsiveContainer width="100%" height={260}><BarChart data={report?.monthly_distribution || []}><CartesianGrid vertical={false} stroke="#d5d8cb" /><XAxis dataKey="month" tickFormatter={(month) => `${month}月`} stroke="#777c70" /><YAxis allowDecimals={false} stroke="#777c70" /><Tooltip /><Bar dataKey="count" fill="#c65c3b" radius={[8, 8, 0, 0]} /></BarChart></ResponsiveContainer></ChartCard><ChartCard title="推荐给下一次阅读" note="仍然可借"><div className="recommendation-mini-list">{recommendations.slice(0, 4).map((book) => <article key={book.id}><BookCover title={book.title} category={book.category} seed={book.id} className="mini-cover" /><div><h3>{book.title}</h3><p>{book.author || '作者未录入'}</p></div></article>)}{!recommendations.length && <EmptyState title="还没有推荐" copy="完成几次借阅后，云阁会学会你的阅读方向。" />}</div></ChartCard></div></section>
}
