import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'

import { ActionButton } from '../components/ActionButton'
import { BookCover } from '../components/BookCover'
import { EmptyState } from '../components/EmptyState'
import { SectionHeading } from '../components/SectionHeading'
import { Toast } from '../components/Toast'
import { apiClient, toList } from '../lib/api'
import type { Book, BookCopy } from '../lib/types'
import { useFamily } from '../context/FamilyContext'

export function BookDetailPage() {
  const { bookId } = useParams()
  const { familyId } = useFamily()
  const [book, setBook] = useState<Book | null>(null)
  const [copies, setCopies] = useState<BookCopy[]>([])
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [pending, setPending] = useState(false)

  useEffect(() => {
    if (!bookId || !familyId) return
    Promise.all([
      apiClient.get<Book>(`/books/${bookId}/`),
      apiClient.get<BookCopy[] | { results: BookCopy[] }>(`/book-copies/?search=${bookId}`),
    ]).then(([nextBook, nextCopies]) => {
      setBook(nextBook)
      setCopies(toList(nextCopies).filter((copy) => copy.book === Number(bookId)))
    }).catch(() => setError('这本书暂时无法打开。'))
  }, [bookId, familyId])

  async function checkout(copyId: number) {
    setPending(true)
    setNotice('')
    try {
      await apiClient.post('/loans/checkout/', { copy_id: copyId })
      setCopies((current) => current.map((copy) => copy.id === copyId ? { ...copy, status: 'borrowed' } : copy))
      setNotice('借出成功，记得在到期前归还。')
    } catch {
      setError('这本书现在无法借出，可能已经被其他家人带走。')
    } finally {
      setPending(false)
    }
  }

  async function reserve(copyId: number) {
    setPending(true)
    setNotice('')
    try {
      await apiClient.post('/reservations/', { copy_id: copyId })
      setNotice('已加入预约队列，轮到你时会提醒。')
    } catch {
      setError('预约没有完成，请稍后重试。')
    } finally {
      setPending(false)
    }
  }

  if (!familyId) return <section className="page-section compact-page"><EmptyState title="先选择一个家庭" copy="顶部输入家庭 ID 后，才可以查看实体副本。" /></section>
  if (!book) return <section className="page-section compact-page"><EmptyState title="正在翻开这本书" copy={error || '正在读取书籍详情…'} /></section>

  const available = copies.filter((copy) => copy.status === 'available')
  return (
    <section className="page-section book-detail-page">
      {error && <Toast message={error} tone="error" onClose={() => setError('')} />}
      {notice && <Toast message={notice} tone="success" onClose={() => setNotice('')} />}
      <Link className="back-link" to="/catalog">← 回到藏书</Link>
      <div className="book-detail-hero"><div className="book-detail-cover"><BookCover title={book.title} category={book.category} seed={book.id} /></div><div className="book-detail-copy"><span className="eyebrow ink">{book.category || '家庭藏书'}</span><h1>{book.title}</h1><p className="book-author">{book.author || '作者未录入'}</p><p className="book-description">{book.description || '这本书还没有留下介绍，先从书名开始认识它。'}</p><div className="book-facts"><span>{book.copy_count} 个实体副本</span><span>{book.publisher || '出版社未录入'}</span><span>{book.publish_date || '出版日期未录入'}</span></div></div></div>
      <div className="detail-lower"><div><SectionHeading title="实体副本" copy="每一本真实存在的书，都有自己的流转状态。" /> <div className="copy-list">{copies.length ? copies.map((copy) => <article className="copy-row" key={copy.id}><div><strong>{copy.barcode || `副本 ${copy.id}`}</strong><span>{copy.notes || '没有备注'}</span></div><span className={`status-pill ${copy.status}`}>{copy.status === 'available' ? '可借' : copy.status === 'borrowed' ? '借出中' : copy.status}</span><div>{copy.status === 'available' ? <ActionButton disabled={pending} onClick={() => checkout(copy.id)}>借出</ActionButton> : copy.status === 'borrowed' ? <ActionButton tone="quiet" disabled={pending} onClick={() => reserve(copy.id)}>预约</ActionButton> : null}</div></article>) : <EmptyState title="还没有实体副本" copy="先在书籍管理里添加一本真实拥有的书。" />}</div></div><aside className="detail-aside"><span className="card-kicker">这本书的下一步</span><h3>{available.length ? '现在可以带走。' : '现在已经有人在读。'}</h3><p>{available.length ? `${available.length} 个副本可以开始一次新的借阅。` : `《${book.title}》正在被阅读，加入预约队列，轮到你时云阁会提醒。`}</p>{available.length ? <ActionButton onClick={() => checkout(available[0].id)} disabled={pending}>借出一本 <span>→</span></ActionButton> : copies[0] && <ActionButton onClick={() => reserve(copies[0].id)} disabled={pending}>加入预约 <span>→</span></ActionButton>}</aside></div>
    </section>
  )
}
