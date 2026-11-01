import { useEffect, useState } from 'react'

type ToastProps = {
  message: string
  tone?: 'success' | 'error'
  onClose?: () => void
  duration?: number
}

export function Toast({ message, tone = 'success', onClose, duration = 4000 }: ToastProps) {
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    if (duration <= 0) return
    const timer = setTimeout(() => {
      setVisible(false)
      onClose?.()
    }, duration)
    return () => clearTimeout(timer)
  }, [duration, onClose])

  if (!visible) return null

  const role = tone === 'error' ? 'alert' : 'status'
  return (
    <div className={`toast ${tone}`} role={role}>
      <span>{message}</span>
      <button onClick={() => { setVisible(false); onClose?.() }} aria-label="关闭提示">×</button>
    </div>
  )
}
