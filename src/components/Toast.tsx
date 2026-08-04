type ToastProps = {
  message: string
  tone?: 'success' | 'error'
  onClose?: () => void
}

export function Toast({ message, tone = 'success', onClose }: ToastProps) {
  return <div className={`toast ${tone}`} role="status"><span>{message}</span>{onClose && <button onClick={onClose} aria-label="关闭提示">×</button>}</div>
}
