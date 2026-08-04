import { Link } from 'react-router-dom'

export function NotFoundPage() {
  return (
    <section className="empty-page">
      <p className="eyebrow ink">云阁</p>
      <h1>这页还没有被放上书架。</h1>
      <p>回到工作台，继续整理你的家庭书房。</p>
      <Link className="primary-button" to="/">回到工作台 <span>→</span></Link>
    </section>
  )
}
