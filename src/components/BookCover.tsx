import { useState } from 'react'

type BookCoverProps = {
  title: string
  category?: string
  seed?: string | number
  className?: string
}

export function BookCover({ title, category, seed = title, className = '' }: BookCoverProps) {
  const [imgError, setImgError] = useState(false)
  const [imgLoaded, setImgLoaded] = useState(false)

  return (
    <div className={`book-cover ${className}`}>
      {!imgError && (
        <img
          src={`https://picsum.photos/seed/book-${seed}/720/960`}
          alt={title}
          loading="lazy"
          onLoad={() => setImgLoaded(true)}
          onError={() => setImgError(true)}
          style={{
            opacity: imgLoaded ? 1 : 0,
            transition: 'opacity 0.3s ease',
            width: '100%',
            height: '100%',
            objectFit: 'cover',
          }}
        />
      )}
      {imgError && <div className="book-cover-placeholder" />}
      <div className="book-cover-shade" />
      <div className="book-cover-text">
        <span>{category || '家庭书房'}</span>
        <strong>{title}</strong>
      </div>
    </div>
  )
}
