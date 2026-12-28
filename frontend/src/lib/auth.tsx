import { createContext, useContext, useEffect, useState, ReactNode, useCallback } from 'react'
import { api, tokenStore } from './api'

export type User = { id: number; email: string; name: string; role: 'student' | 'admin'; lang: string; theme: 'light' | 'dark'; daily_goal_min: number; external_on: boolean }
type Ctx = { user: User | null; loading: boolean; login: (e: string, p: string) => Promise<void>; register: (n: string, e: string, p: string) => Promise<void>; logout: () => void; update: (p: Partial<User>) => Promise<void> }
const C = createContext<Ctx>(null as any)
export const useAuth = () => useContext(C)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(!!tokenStore.get())
  const applyTheme = (t: string) => document.documentElement.classList.toggle('dark', t === 'dark')
  useEffect(() => {
    applyTheme(localStorage.getItem('edusmart.theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'))
    if (tokenStore.get()) api<User>('/auth/me').then(u => { setUser(u); applyTheme(u.theme); localStorage.setItem('edusmart.theme', u.theme) }).catch(() => tokenStore.clear()).finally(() => setLoading(false))
    const out = () => setUser(null); window.addEventListener('edusmart:logout', out); return () => window.removeEventListener('edusmart:logout', out)
  }, [])
  const done = (r: { token: string; user: User }) => { tokenStore.set(r.token); setUser(r.user); applyTheme(r.user.theme); localStorage.setItem('edusmart.theme', r.user.theme) }
  const login = async (email: string, password: string) => done(await api('/auth/login', { body: { email, password } }))
  const register = async (name: string, email: string, password: string) => done(await api('/auth/register', { body: { name, email, password } }))
  const logout = () => { tokenStore.clear(); setUser(null) }
  const update = useCallback(async (p: Partial<User>) => {
    if (p.theme) { applyTheme(p.theme); localStorage.setItem('edusmart.theme', p.theme) }
    setUser(await api<User>('/auth/me', { method: 'PATCH', body: p }))
  }, [])
  return <C.Provider value={{ user, loading, login, register, logout, update }}>{children}</C.Provider>
}
