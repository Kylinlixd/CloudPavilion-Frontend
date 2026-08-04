import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'

import { apiClient } from '../lib/api'
import type { Dashboard, Loan, Recommendation } from '../lib/types'
import { useFamily } from '../context/FamilyContext'
import { BookCover } from '../components/BookCover'
import { EmptyState } from '../components/EmptyState'
import { MetricCard } from '../components/MetricCard'
import { SectionHeading } from '../components/SectionHeading'
import { Toast } from '../components/Toast'

gsap.registerPlugin(ScrollTrigger)

function toList<T>(payload: T[] | { results: T[] } | null | undefined) {
  return Array.isArray(payload) ? payload : payload?.results || []
}

export function DashboardPage() {
  const { familyId } = useFamily()
  const pageRef = useRef<HTMLElement>(null)
  const [dashboard, setDashboard] = useState<Dashboard | null>(null)
  const [recommendations, setRecommendations] = useState<Recommendation[]>([])
  const [loans, setLoans] = useState<Loan[]>([])
  const [error, setError] = useState('')
  const [carouselIndex, setCarouselIndex] = useState(0)

  useEffect(() => {
    if (!familyId) return
    let active = true
    Promise.all([
      apiClient.get<Dashboard>('/reports/dashboard/'),
      apiClient.get<{ books: Recommendation[] }>('/reports/recommendations/'),
      apiClient.get<Loan[] | { results: Loan[] }>('/loans/'),
    ]).then(([nextDashboard, nextRecommendations, nextLoans]) => {
      if (!active) return
      setDashboard(nextDashboard)
      setRecommendations(nextRecommendations.books)
      setLoans(toList(nextLoans))
    }).catch(() => {
      if (active) setError('工作台暂时无法读取，请确认家庭 ID 后重试。')
    })
    return () => { active = false }
  }, [familyId])

  useGSAP(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const context = gsap.context(() => {
      gsap.from('.hero-reveal', { opacity: 0, y: 30, duration: 1, stagger: 0.12, ease: 'power3.out' })
      gsap.utils.toArray<HTMLElement>('.scrub-word').forEach((word, index) => {
        gsap.to(word, {
          opacity: 1,
          scrollTrigger: { trigger: word, start: 'top 86%', end: 'top 58%', scrub: true },
          delay: index * 0.01,
        })
      })
      gsap.utils.toArray<HTMLElement>('.scroll-image').forEach((image) => {
        gsap.fromTo(image, { scale: 0.8, opacity: 0.2 }, {
          scale: 1,
          opacity: 1,
          scrollTrigger: { trigger: image, start: 'top 90%', end: 'bottom 20%', scrub: true },
        })
      })
    }, pageRef)
    return () => context.revert()
  }, { scope: pageRef, dependencies: [dashboard, recommendations] })

  const activeLoan = loans.find((loan) => loan.is_active)
  const currentRecommendation = recommendations.length ? recommendations[carouselIndex % recommendations.length] : null
  const statusCounts = dashboard?.books.by_status || {}
  const storyWords = '一本书在家里流转，就像一束光从一个房间走到另一个房间。'.split('')

  const dashboardNote = useMemo(() => {
    if (!familyId) return '输入家庭 ID，打开属于你们的书房。'
    if (!dashboard) return '正在整理最近的阅读痕迹。'
    return `${dashboard.books.titles} 个书名，正在组成你们家的阅读地图。`
  }, [dashboard, familyId])

  if (!familyId) {
    return <section className="page-section compact-page"><EmptyState title="先选择一个家庭" copy="在顶部输入家庭 ID，云阁才能为你加载藏书和借阅记录。" /></section>
  }

  return (
    <main ref={pageRef} className="dashboard-page overflow-x-hidden">
      {error && <Toast tone="error" message={error} onClose={() => setError('')} />}
      <section className="dashboard-hero page-section">
        <div className="hero-copy">
          <span className="eyebrow hero-reveal">云阁家庭书房</span>
          <h1 className="hero-reveal">让每一本书，回到 <span className="inline-book-image" aria-hidden="true" /> 家人的日常里。</h1>
          <p className="hero-lede hero-reveal">{dashboardNote}</p>
          <div className="hero-actions hero-reveal"><Link className="primary-button" to="/catalog">去藏书里看看 <span>→</span></Link><Link className="secondary-button" to="/loans">查看借阅 <span>↗</span></Link></div>
        </div>
        <div className="hero-visual hero-reveal" aria-hidden="true"><div className="hero-visual-image" /><div className="hero-visual-note">今天适合打开一本<br /><strong>还没有读完的书。</strong></div></div>
      </section>

      <section className="page-section bento-section">
        <SectionHeading eyebrow="书房一眼可见" title="让流动的书，也有清晰的位置。" copy="从实体副本到正在发生的借阅，所有重要变化都在这里留下痕迹。" />
        <div className="bento-grid">
          <MetricCard tone="ink" label="书名" value={dashboard?.books.titles ?? '—'} note="去重后的藏书标题" />
          <MetricCard tone="terracotta" label="实体副本" value={dashboard?.books.copies ?? '—'} note="家里真实拥有的书" />
          <article className="bento-card status-card"><div><span className="card-kicker">当前流通</span><strong>{statusCounts.borrowed || 0}</strong><p>本书在家人手中</p></div><Link to="/loans">打开借阅 <span>→</span></Link></article>
          <article className="bento-card popular-card"><span className="card-kicker">最常被打开</span><h3>{dashboard?.popular_books[0]?.title || '等待第一本热门书'}</h3><p>{dashboard?.popular_books[0] ? `${dashboard.popular_books[0].borrow_count} 次借阅` : '每一次借阅都会让这里更准确。'}</p></article>
          <article className="bento-card activity-card"><span className="card-kicker">你正在读</span><h3>{activeLoan?.book_title || '还没有进行中的借阅'}</h3><p>{activeLoan ? `应还日期 ${new Date(activeLoan.due_at).toLocaleDateString('zh-CN')}` : '去藏书里挑一本带走。'}</p><Link to={activeLoan ? '/loans' : '/catalog'}>{activeLoan ? '管理借阅' : '浏览藏书'} <span>→</span></Link></article>
          <article className="bento-card circle-card"><span className="circle-number">{statusCounts.available || 0}</span><div><span className="card-kicker">可借实体</span><p>现在就能离开书架的故事</p></div></article>
        </div>
      </section>

      <section className="page-section story-section">
        <div className="story-statement" aria-label="云阁理念">{storyWords.map((word, index) => <span className="scrub-word" key={`${word}-${index}`}>{word}</span>)}</div>
        <div className="story-support"><span className="story-line" /><p>云阁不替家人决定读什么，只把下一次打开书的距离，变得更短。</p></div>
      </section>

      <section className="page-section recommendation-section">
        <SectionHeading title="下一本，已经在等你。" copy="根据你们的借阅记录，挑出仍然可借的书。" action={<Link className="text-button" to="/catalog">查看全部 <span>→</span></Link>} />
        <div className="recommendation-layout">
          <div className="recommendation-copy"><span className="card-kicker">适合今天</span><h3>{currentRecommendation?.title || '给书架一点时间'}</h3><p>{currentRecommendation ? `${currentRecommendation.author || '作者未录入'} · ${currentRecommendation.category || '未分类'}` : '创建家庭并添加藏书后，这里会出现个性化推荐。'}</p><div className="carousel-controls"><button aria-label="上一本" onClick={() => setCarouselIndex(Math.max(0, carouselIndex - 1))}>←</button><span>{recommendations.length ? `${(carouselIndex % recommendations.length) + 1} / ${recommendations.length}` : '—'}</span><button aria-label="下一本" onClick={() => setCarouselIndex(carouselIndex + 1)}>→</button></div></div>
          <div className="recommendation-cover scroll-image"><BookCover title={currentRecommendation?.title || '未完待续'} category={currentRecommendation?.category || '云阁'} seed={currentRecommendation?.id || 48} /></div>
          <div className="recommendation-note"><span className="quote-mark">“</span><p>读书不必从头开始，有时只要从今天开始。</p></div>
        </div>
      </section>

      <section className="page-section action-section"><div><span className="eyebrow">把下一次借阅放进日程</span><h2>书架已经准备好了。</h2></div><Link className="light-button" to="/catalog">添加一本书 <span>↗</span></Link></section>
      <footer className="site-footer"><span>云阁 CloudPavilion</span><span>家庭图书馆后端 API · `/api/v1/`</span><Link to="/settings">家庭设置 →</Link></footer>
    </main>
  )
}
