import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'

import { apiClient } from '../lib/api'
import type { Family } from '../lib/types'
import { getFamilyId, setFamilyId } from '../lib/storage'

type FamilyContextValue = {
  family: Family | null
  familyId: string | null
  familyError: string | null
  setCurrentFamily: (family: Family) => void
  setCurrentFamilyId: (id: string) => void
  refreshFamily: () => Promise<void>
  clearError: () => void
}

const FamilyContext = createContext<FamilyContextValue | null>(null)

export function FamilyProvider({ children }: { children: ReactNode }) {
  const [family, setFamily] = useState<Family | null>(null)
  const [familyId, setFamilyIdState] = useState(() => getFamilyId())
  const [familyError, setFamilyError] = useState<string | null>(null)

  const setCurrentFamily = useCallback((next: Family) => {
    setFamily(next)
    setFamilyId(next.id)
    setFamilyIdState(String(next.id))
    setFamilyError(null)
  }, [])

  const setCurrentFamilyId = useCallback((id: string) => {
    const normalized = id.trim()
    if (!normalized) return
    // Basic format validation: must be a positive integer
    if (!/^\d+$/.test(normalized)) {
      setFamilyError('家庭ID必须是数字')
      return
    }
    setFamilyId(normalized)
    setFamilyIdState(normalized)
    setFamily(null)
    setFamilyError(null)
  }, [])

  const refreshFamily = useCallback(async () => {
    if (!familyId) return
    try {
      const result = await apiClient.get<Family[]>(`/families/`)
      const match = result.find((item) => String(item.id) === familyId)
      if (match) {
        setCurrentFamily(match)
      } else {
        // User is not a member of this family — do NOT silently fall back
        setFamilyError('您不是该家庭的成员')
      }
    } catch {
      setFamilyError('获取家庭信息失败')
    }
  }, [familyId, setCurrentFamily])

  const clearError = useCallback(() => setFamilyError(null), [])

  const value = useMemo(() => ({
    family, familyId, familyError,
    setCurrentFamily, setCurrentFamilyId, refreshFamily, clearError,
  }), [family, familyId, familyError, setCurrentFamily, setCurrentFamilyId, refreshFamily, clearError])

  return <FamilyContext.Provider value={value}>{children}</FamilyContext.Provider>
}

export function useFamily() {
  const value = useContext(FamilyContext)
  if (!value) throw new Error('useFamily must be used inside FamilyProvider')
  return value
}
