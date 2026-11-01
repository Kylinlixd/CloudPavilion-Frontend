import { FormEvent, useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'

import { ApiError } from '../lib/api'
import { useAuth } from '../context/AuthContext'
import { useFamily } from '../context/FamilyContext'

export function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { login, isAuthenticated } = useAuth()
  const { setCurrentFamilyId } = useFamily()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [familyId, setFamilyId] = useState('')
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)

  // Redirect to home if already authenticated
  if (isAuthenticated) return <Navigate to="/" replace />

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setPending(true)
    try {
      await login(username, password)
      if (familyId.trim()) setCurrentFamilyId(familyId)
      const destination = (location.state as { from?: string } | null)?.from || '/'
      // Open redirect prevention: only allow internal paths
      navigate(destination.startsWith('/') ? destination : '/', { replace: true })
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : '登录失败，请检查账号和密码')
    } finally {
      setPending(false)
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-art" aria-label="云阁介绍">
        <div className="auth-art-wash" />
        <div className="auth-art-copy">
          <span className="eyebrow">A library for living together</span>
          <h1>让每一本书，回到家人的日常里。</h1>
          <p>云阁把藏书、借阅和阅读记忆放在同一个安静的角落。</p>
        </div>
      </section>
      <section className="auth-panel">
        <div className="auth-panel-inner">
          <span className="brand-mark large">Y</span>
          <p className="eyebrow ink">Welcome back</p>
          <h2>进入你的家庭书房</h2>
          <p className="auth-intro">登录后可以查看藏书、管理借阅，并继续上次没有读完的故事。</p>
          <form className="stack-form" onSubmit={handleSubmit}>
            <label>用户名<input value={username} onChange={(event) => setUsername(event.target.value)} autoComplete="username" required /></label>
            <label>密码<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" required /></label>
            <label>家庭 ID <span className="field-hint">可稍后在顶部切换</span><input value={familyId} onChange={(event) => setFamilyId(event.target.value)} inputMode="numeric" placeholder="例如 1" /></label>
            {error && <p className="form-error" role="alert">{error}</p>}
            <button className="primary-button full" disabled={pending} type="submit">{pending ? '正在进入…' : '进入云阁'} <span>→</span></button>
          </form>
          <p className="auth-note">还没有家庭？登录后可以在设置页创建或加入家庭。</p>
        </div>
      </section>
    </main>
  )
}
