type BookCoverProps = {
  title: string
  category?: string
  seed?: string | number
  className?: string
}

export function BookCover({ title, category, seed = title, className = '' }: BookCoverProps) {
  return (
    <div className={`book-cover ${className}`} style={{ backgroundImage: `url(https://picsum.photos/seed/book-${seed}/720/960)` }}>
      <div className="book-cover-shade" />
      <div className="book-cover-text">
        <span>{category || '家庭书房'}</span>
        <strong>{title}</strong>
      </div>
    </div>
  )
}
