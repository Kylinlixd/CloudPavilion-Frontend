import { FormEvent, useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

import { ActionButton } from '../components/ActionButton'
import { BookCard } from '../components/BookCard'
import { EmptyState } from '../components/EmptyState'
import { SectionHeading } from '../components/SectionHeading'
import { Toast } from '../components/Toast'
import { useFamily } from '../context/FamilyContext'
import { apiClient } from '../lib/api'
import type { Book } from '../lib/types'

function toList<T>(payload: T[] | { results: T[] }) {
  return Array.isArray(payload) ? payload : payload.results
}

export function CatalogPage() {
  const { familyId } = useFamily()
  const [books, setBooks] = useState<Book[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [newTitle, setNewTitle] = useState('')
  const [newAuthor, setNewAuthor] = useState('')
  const [saving, setSaving] = useState(false)

  const loadBooks = useCallback(async () => {
    if (!familyId) return
    setLoading(true)
    try {
      const query = search.trim() ? `?search=${encodeURIComponent(search.trim())}` : ''
      setBooks(toList(await apiClient.get<Book[] | { results: Book[] }>(`/books/${query}`)))
    } catch {
      setError('藏书暂时无法加载。')
    } finally {
      setLoading(false)
    }
  }, [familyId, search])

  useEffect(() => {
    const timer = window.setTimeout(() => { void loadBooks() }, 240)
    return () => window.clearTimeout(timer)
  }, [loadBooks])

  async function createBook(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaving(true)
    try {
      await apiClient.post('/books/', { title: newTitle, author: newAuthor })
      setNewTitle('')
      setNewAuthor('')
      setShowForm(false)
      await loadBooks()
    } catch {
      setError('新书没有保存成功，请稍后重试。')
    } finally {
      setSaving(false)
    }
  }

  if (!familyId) return <section className="page-section compact-page"><EmptyState title="先选择一个家庭" copy="顶部输入家庭 ID 后，藏书会出现在这里。" /></section>

  return (
    <section className="page-section catalog-page">
      {error && <Toast message={error} tone="error" onClose={() => setError('')} />}
      <SectionHeading eyebrow="家庭藏书" title="每一本，都有自己的位置。" copy="搜索书名、作者或分类，找到下一本要打开的书。" action={<ActionButton onClick={() => setShowForm((value) => !value)}>{showForm ? '收起' : '添加一本书'} <span>＋</span></ActionButton>} />
      {showForm && <form className="inline-create-form" onSubmit={createBook}><label>书名<input value={newTitle} onChange={(event) => setNewTitle(event.target.value)} required /></label><label>作者<input value={newAuthor} onChange={(event) => setNewAuthor(event.target.value)} /></label><ActionButton disabled={saving}>{saving ? '保存中…' : '保存书名'}</ActionButton></form>}
      <div className="catalog-toolbar"><label className="search-field"><span>⌕</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="搜索书名、作者或分类" /></label><span className="result-count">{loading ? '正在整理…' : `${books.length} 个书名`}</span></div>
      {loading ? <div className="book-grid loading-grid">{[1, 2, 3, 4].map((item) => <div className="skeleton-book" key={item} />)}</div> : books.length ? <div className="book-grid">{books.map((book) => <BookCard book={book} key={book.id} />)}</div> : <EmptyState title="书架还是空的" copy="添加第一本书，让家庭阅读地图开始生长。" action={<Link className="primary-button" to="#add" onClick={() => setShowForm(true)}>添加第一本书 <span>→</span></Link>} />}
    </section>
  )
}
