export const storageKeys = {
  access: 'cloudpavilion.access',
  refresh: 'cloudpavilion.refresh',
  family: 'cloudpavilion.family',
} as const

export function getAccessToken() {
  return localStorage.getItem(storageKeys.access)
}

export function getRefreshToken() {
  return localStorage.getItem(storageKeys.refresh)
}

export function setSession(access: string, refresh: string) {
  localStorage.setItem(storageKeys.access, access)
  localStorage.setItem(storageKeys.refresh, refresh)
}

export function clearSession() {
  localStorage.removeItem(storageKeys.access)
  localStorage.removeItem(storageKeys.refresh)
}

export function getFamilyId() {
  return localStorage.getItem(storageKeys.family)
}

export function setFamilyId(id: number | string) {
  localStorage.setItem(storageKeys.family, String(id))
}

export function clearFamilyId() {
  localStorage.removeItem(storageKeys.family)
}
