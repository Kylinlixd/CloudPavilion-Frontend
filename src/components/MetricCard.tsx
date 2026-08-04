type MetricCardProps = {
  label: string
  value: string | number
  note: string
  tone?: 'paper' | 'ink' | 'terracotta' | 'line'
}

export function MetricCard({ label, value, note, tone = 'paper' }: MetricCardProps) {
  return (
    <article className={`metric-card ${tone}`}>
      <p>{label}</p>
      <strong>{value}</strong>
      <span>{note}</span>
    </article>
  )
}
