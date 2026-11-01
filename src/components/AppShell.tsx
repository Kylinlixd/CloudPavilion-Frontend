import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'

import { useAuth } from '../context/AuthContext'
import { useFamily } from '../context/FamilyContext'

const links = [
  { to: '/', label: '工作台', end: true },
  { to: '/catalog', label: '藏书' },
  { to: '/loans', label: '借阅' },
  { to: '/reservations', label: '预约' },
  { to: '/reports', label: '报告' },
]

export function AppShell() {
  const navigate = useNavigate()
  const { logout } = useAuth()
  const { family, familyId, setCurrentFamilyId } = useFamily()
  const [familyInput, setFamilyInput] = useState(familyId || '')

  // Keep input synced with actual familyId when it changes externally
  useEffect(() => {
    setFamilyInput(familyId || '')
  }, [familyId])

  async function handleLogout() {
    await logout()
    navigate('/login', { replace: true })
  }

  function handleFamilySubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmed = familyInput.trim()
    if (!/^\d+$/.test(trimmed)) return
    setCurrentFamilyId(trimmed)
    navigate('/')
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <NavLink className="brand-lockup" to="/">
          <span className="brand-mark">Y</span>
          <span>
            <strong>云阁</strong>
            <small>CloudPavilion</small>
          </span>
        </NavLink>
        <nav className="main-nav" aria-label="主导航">
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.end} className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
              {link.label}
            </NavLink>
          ))}
        </nav>
        <div className="topbar-actions">
          <NavLink className="notification-link" to="/notifications" aria-label="通知">
            <span className="notification-dot" />
            通知
          </NavLink>
          <NavLink className="avatar-button" to="/settings" aria-label="设置">CP</NavLink>
        </div>
      </header>

      <div className="family-strip">
        <form className="family-picker" onSubmit={handleFamilySubmit}>
          <span className="family-caption">当前家庭</span>
          <span className="family-name">{family?.name || (familyId ? `家庭 ${familyId}` : '尚未选择')}</span>
          <label className="family-id-input">
            <span className="sr-only">家庭 ID</span>
            <input value={familyInput} onChange={(event) => setFamilyInput(event.target.value)} placeholder="输入家庭 ID" inputMode="numeric" />
          </label>
          <button className="text-button" type="submit">切换</button>
        </form>
        <button className="logout-button" onClick={handleLogout}>退出登录</button>
      </div>

      <main className="page-frame"><Outlet /></main>
    </div>
  )
}
