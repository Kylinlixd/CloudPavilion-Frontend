type EmptyStateProps = {
  title: string
  copy: string
  action?: React.ReactNode
}

export function EmptyState({ title, copy, action }: EmptyStateProps) {
  return (
    <div className="empty-state">
      <span className="empty-state-line" />
      <h3>{title}</h3>
      <p>{copy}</p>
      {action}
    </div>
  )
}
