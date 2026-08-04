type ChartCardProps = {
  title: string
  note?: string
  children: React.ReactNode
  className?: string
}

export function ChartCard({ title, note, children, className = '' }: ChartCardProps) {
  return (
    <article className={`chart-card ${className}`}>
      <div className="chart-card-heading"><h3>{title}</h3>{note && <span>{note}</span>}</div>
      {children}
    </article>
  )
}
