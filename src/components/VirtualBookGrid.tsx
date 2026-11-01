import { useLayoutEffect, useRef, useState } from 'react'
import { List, type RowComponentProps } from 'react-window'

import { BookCard } from './BookCard'
import type { Book } from '../lib/types'

type BookGridRowProps = {
  books: Book[]
  columnsPerRow: number
}

function BookGridRow({ index, style, books, columnsPerRow }: RowComponentProps<BookGridRowProps>) {
  const cards = []
  for (let i = 0; i < columnsPerRow; i++) {
    const bookIndex = index * columnsPerRow + i
    if (bookIndex >= books.length) break
    cards.push(<BookCard key={books[bookIndex].id} book={books[bookIndex]} />)
  }
  return (
    <div style={{ ...style, display: 'flex', gap: 20 }}>
      {cards}
    </div>
  )
}

export function VirtualBookGrid({ books }: { books: Book[] }) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [metrics, setMetrics] = useState({ columnsPerRow: 4, rowHeight: 500 })

  useLayoutEffect(() => {
    const container = containerRef.current
    if (!container) return

    const updateMetrics = () => {
      const width = container.clientWidth
      const columns = width < 720 ? 2 : width < 980 ? 3 : 4
      const gap = 20
      const cardWidth = (width - (columns - 1) * gap) / columns
      const imageHeight = cardWidth / 0.8
      const copyHeight = 150
      setMetrics({ columnsPerRow: columns, rowHeight: Math.ceil(imageHeight + copyHeight + gap) })
    }

    updateMetrics()
    const observer = new ResizeObserver(updateMetrics)
    observer.observe(container)
    return () => observer.disconnect()
  }, [])

  const { columnsPerRow, rowHeight } = metrics
  const rowCount = Math.ceil(books.length / columnsPerRow)

  return (
    <div ref={containerRef} className="virtual-book-grid">
      <List
        rowCount={rowCount}
        rowHeight={rowHeight}
        rowComponent={BookGridRow}
        rowProps={{ books, columnsPerRow }}
        scrollElement="window"
        overscanCount={2}
        defaultHeight={typeof window !== 'undefined' ? window.innerHeight : 800}
        style={{ width: '100%' }}
      />
    </div>
  )
}
