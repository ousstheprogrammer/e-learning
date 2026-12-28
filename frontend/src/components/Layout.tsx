import { NavLink, Outlet, useNavigate, Navigate, useLocation } from 'react-router-dom'
import { useState } from 'react'
import clsx from 'clsx'
import { useAuth } from '../lib/auth'
import { Icon, Logo, Loading } from './ui'
import { Moon, Sun, LogOut, Menu, X } from 'lucide-react'

const NAV = [
  { to: '/app', end: true, label: 'Tableau de bord', icon: 'LayoutDashboard' },
  { to: '/app/modules', label: 'Modules', icon: 'Library' },
  { to: '/app/fiches', label: 'Fiches de révision', icon: 'NotebookText' },
  { to: '/app/tuteur', label: 'Tuteur IA', icon: 'Bot' },
  { to: '/app/quiz', label: 'QCM & Quiz', icon: 'ListChecks' },
  { to: '/app/examens', label: 'Examens blancs', icon: 'Timer' },
  { to: '/app/flashcards', label: 'Flashcards', icon: 'Layers' },
  { to: '/app/ressources', label: 'Ressources & vidéos', icon: 'CirclePlay' },
  { to: '/app/metier-sage-femme', label: 'Métier : sage-femme', icon: 'Baby' },
  { to: '/app/planning', label: 'Planning', icon: 'CalendarDays' },
  { to: '/app/stats', label: 'Statistiques', icon: 'ChartNoAxesCombined' },
  { to: '/app/documents', label: 'Mes documents', icon: 'FileUp' },
]
const MOBILE = [NAV[0], NAV[1], NAV[4], NAV[6], NAV[3]]

export default function Layout() {
  const { user, loading, logout, update } = useAuth()
  const [open, setOpen] = useState(false)
  const nav = useNavigate(); const loc = useLocation()
  if (loading) return <Loading />
  if (!user) return <Navigate to="/login" state={{ from: loc.pathname }} replace />
  const dark = user.theme === 'dark'
  const items = user.role === 'admin' ? [...NAV, { to: '/app/admin', label: 'Administration', icon: 'ShieldCheck' }] : NAV
  const link = (n: any, onClick?: () => void) => (
    <NavLink key={n.to} to={n.to} end={n.end} onClick={onClick} className={({ isActive }) => clsx('flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition', isActive ? 'bg-white/12 text-white shadow-inner' : 'text-sky2-200/80 hover:bg-white/8 hover:text-white')}>
      <Icon name={n.icon} className="w-[18px] h-[18px]" />{n.label}</NavLink>)
  const side = (close?: () => void) => (
    <div className="h-full flex flex-col bg-gradient-to-b from-night-900 to-night-950 p-4">
      <div className="px-2 py-3 mb-4"><Logo light /></div>
      <nav className="flex-1 space-y-1 overflow-auto">{items.map(n => link(n, close))}</nav>
      <div className="border-t border-white/10 pt-3 mt-3 space-y-1">
        {link({ to: '/app/parametres', label: 'Paramètres', icon: 'Settings' }, close)}
        <div className="flex items-center gap-3 px-3 py-2"><div className="w-8 h-8 rounded-full bg-gradient-to-br from-sky2-400 to-violet2-500 grid place-items-center text-white text-sm font-bold">{user.name[0]?.toUpperCase()}</div>
          <div className="min-w-0 flex-1"><div className="text-sm font-semibold text-white truncate">{user.name}</div><div className="text-[11px] text-sky2-200/70 truncate">{user.role === 'admin' ? 'Administrateur' : 'Étudiant'}</div></div>
          <button onClick={() => { logout(); nav('/') }} className="text-sky2-200/70 hover:text-white p-1.5" title="Se déconnecter" aria-label="Se déconnecter"><LogOut className="w-4 h-4" /></button></div>
      </div>
    </div>)
  return (
    <div className="min-h-full flex">
      <aside className="hidden lg:block w-64 shrink-0 fixed inset-y-0 left-0 z-30">{side()}</aside>
      {open && <div className="lg:hidden fixed inset-0 z-50 flex"><div className="w-72 max-w-[85%] animate-up">{side(() => setOpen(false))}</div><div className="flex-1 bg-night-950/60" onClick={() => setOpen(false)} /></div>}
      <div className="flex-1 lg:pl-64 min-w-0 flex flex-col">
        <header className="sticky top-0 z-20 bg-app/80 backdrop-blur border-b border-line px-4 sm:px-8 h-14 flex items-center gap-3">
          <button className="lg:hidden btn-ghost !p-2" onClick={() => setOpen(o => !o)} aria-label="Menu">{open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}</button>
          <div className="lg:hidden"><Logo size={28} /></div><div className="flex-1" />
          <button className="btn-ghost !p-2" onClick={() => update({ theme: dark ? 'light' : 'dark' })} aria-label="Changer de thème" title={dark ? 'Mode clair' : 'Mode sombre'}>{dark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}</button>
        </header>
        <main className="flex-1 px-4 sm:px-8 py-6 pb-28 lg:pb-10 max-w-[1280px] w-full mx-auto"><Outlet /></main>
      </div>
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-card/95 backdrop-blur border-t border-line grid grid-cols-5 px-1 pb-[env(safe-area-inset-bottom)]">
        {MOBILE.map(n => <NavLink key={n.to} to={n.to} end={(n as any).end} className={({ isActive }) => clsx('flex flex-col items-center gap-0.5 py-2 text-[10px] font-semibold', isActive ? 'text-brand' : 'text-muted')}><Icon name={n.icon} className="w-5 h-5" />{n.label.split(' ')[0]}</NavLink>)}
      </nav>
    </div>
  )
}
