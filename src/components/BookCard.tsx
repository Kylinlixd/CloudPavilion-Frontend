import { memo } from 'react'
import { Link } from 'react-router-dom'

import type { Book } from '../lib/types'
import { BookCover } from './BookCover'

export const BookCard = memo(function BookCard({ book }: { book: Book }) {
  return (
    <Link className="book-card" to={`/catalog/${book.id}`}>
      <div className="book-card-image"><BookCover title={book.title} category={book.category} seed={book.id} /></div>
      <div className="book-card-copy">
        <span>{book.category || '未分类'}</span>
        <h3>{book.title}</h3>
        <p>{book.author || '作者未录入'}</p>
        <strong>{book.copy_count} 个实体副本</strong>
      </div>
    </Link>
  )
})
