import { Component, type ReactNode } from 'react'

interface Props { children: ReactNode }
interface State { hasError: boolean }

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false }

  static getDerivedStateFromError(): State {
    return { hasError: true }
  }

  componentDidCatch(error: Error) {
    console.error('Unhandled render error:', error)
  }

  handleReset = () => {
    this.setState({ hasError: false })
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="page-section">
          <div className="empty-state">
            <span className="eyebrow">出错了</span>
            <h2>页面出现了意外</h2>
            <p>刷新页面或返回工作台继续操作。</p>
            <button className="primary-button" onClick={() => { this.handleReset(); window.location.href = '/' }}>
              返回工作台
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}
