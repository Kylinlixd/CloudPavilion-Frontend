import { ButtonHTMLAttributes } from 'react'

type ActionButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  tone?: 'primary' | 'quiet' | 'danger'
}

export function ActionButton({ children, tone = 'primary', className = '', ...props }: ActionButtonProps) {
  return <button className={`action-button ${tone} ${className}`} {...props}>{children}</button>
}
