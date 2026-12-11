import { useState } from 'react'

const KEY = 'jds.admin.token'

/** El token se guarda solo durante la sesión del navegador. */
export function useAdminToken() {
  const [token, setTokenState] = useState<string>(() => {
    try {
      return sessionStorage.getItem(KEY) ?? ''
    } catch {
      return ''
    }
  })
  const setToken = (t: string) => {
    setTokenState(t)
    try {
      if (t) sessionStorage.setItem(KEY, t)
      else sessionStorage.removeItem(KEY)
    } catch {
      /* ignorar */
    }
  }
  return { token, setToken, logout: () => setToken('') }
}
