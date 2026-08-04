import { FormEvent, useEffect, useState } from 'react'

import { ActionButton } from '../components/ActionButton'
import { EmptyState } from '../components/EmptyState'
import { SectionHeading } from '../components/SectionHeading'
import { Toast } from '../components/Toast'
import { useFamily } from '../context/FamilyContext'
import { apiClient } from '../lib/api'
import type { Family, Membership } from '../lib/types'

function toList<T>(payload: T[] | { results: T[] }) { return Array.isArray(payload) ? payload : payload.results }

export function SettingsPage() {
  const { family, familyId, setCurrentFamily, refreshFamily } = useFamily()
  const [members, setMembers] = useState<Membership[]>([])
  const [familyName, setFamilyName] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  useEffect(() => { if (!familyId) return; void Promise.all([refreshFamily(), apiClient.get<Membership[] | { results: Membership[] }>('/memberships/')]).then(([, nextMembers]) => setMembers(toList(nextMembers))).catch(() => setError('家庭设置暂时无法加载。')) }, [familyId, refreshFamily])
  async function createFamily(event: FormEvent<HTMLFormElement>) { event.preventDefault(); setSaving(true); try { const created = await apiClient.post<Family>('/families/', { name: familyName }); setCurrentFamily(created); setFamilyName('') } catch { setError('家庭创建没有完成。') } finally { setSaving(false) } }
  return <section className="page-section settings-page">{error && <Toast message={error} tone="error" onClose={() => setError('')} />}<SectionHeading eyebrow="家庭设置" title="让书房适合你们的生活。" copy="管理当前家庭、成员角色和进入方式。" /><div className="settings-grid"><article className="settings-card family-settings"><span className="card-kicker">当前家庭</span><h3>{family?.name || (familyId ? `家庭 ${familyId}` : '还没有选择家庭')}</h3><p>{family?.description || '一个让书本自由流动的空间。'}</p><div className="settings-facts"><span>{family?.member_count ?? members.length} 位成员</span><span>家庭 ID {familyId || '—'}</span></div></article><article className="settings-card"><span className="card-kicker">创建新家庭</span><h3>从一个名字开始。</h3><form className="stack-form compact" onSubmit={createFamily}><label>家庭名称<input value={familyName} onChange={(event) => setFamilyName(event.target.value)} placeholder="例如：周末阅读会" required /></label><ActionButton disabled={saving}>{saving ? '创建中…' : '创建家庭'}</ActionButton></form></article></div><div className="members-section"><SectionHeading title="家庭成员" copy="角色决定谁可以管理家庭藏书和借阅规则。" /><div className="member-list">{members.length ? members.map((member) => <article className="member-row" key={member.id}><div className="avatar-small">{(member.user_detail.nickname || member.user_detail.username).slice(0, 1).toUpperCase()}</div><div><h3>{member.user_detail.nickname || member.user_detail.username}</h3><p>{member.user_detail.email || '未留下邮箱'}</p></div><span className="role-pill">{member.role}</span></article>) : <EmptyState title="暂时没有成员资料" copy="确认家庭 ID 正确后再试一次。" />}</div></div></section>
}
