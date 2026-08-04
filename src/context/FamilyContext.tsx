import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'

import { apiClient } from '../lib/api'
import type { Family } from '../lib/types'
import { getFamilyId, setFamilyId } from '../lib/storage'

type FamilyContextValue = {
  family: Family | null
  familyId: string | null
  setCurrentFamily: (family: Family) => void
  setCurrentFamilyId: (id: string) => void
  refreshFamily: () => Promise<void>
}

const FamilyContext = createContext<FamilyContextValue | null>(null)

export function FamilyProvider({ children }: { children: ReactNode }) {
  const [family, setFamily] = useState<Family | null>(null)
  const [familyId, setFamilyIdState] = useState(() => getFamilyId())

  const setCurrentFamily = useCallback((next: Family) => {
    setFamily(next)
    setFamilyId(next.id)
    setFamilyIdState(String(next.id))
  }, [])

  const setCurrentFamilyId = useCallback((id: string) => {
    const normalized = id.trim()
    if (!normalized) return
    setFamilyId(normalized)
    setFamilyIdState(normalized)
    setFamily(null)
  }, [])

  const refreshFamily = useCallback(async () => {
    if (!familyId) return
    const result = await apiClient.get<Family[]>(`/families/`)
    const current = result.find((item) => String(item.id) === familyId) || result[0]
    if (current) setCurrentFamily(current)
  }, [familyId, setCurrentFamily])

  const value = useMemo(() => ({ family, familyId, setCurrentFamily, setCurrentFamilyId, refreshFamily }), [family, familyId, setCurrentFamily, setCurrentFamilyId, refreshFamily])
  return <FamilyContext.Provider value={value}>{children}</FamilyContext.Provider>
}

export function useFamily() {
  const value = useContext(FamilyContext)
  if (!value) throw new Error('useFamily must be used inside FamilyProvider')
  return value
}
