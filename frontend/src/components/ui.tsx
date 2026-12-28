import { createContext, useContext, useEffect, useRef, useState, useCallback, ReactNode, DependencyList } from 'react'
import * as Lucide from 'lucide-react'
import clsx from 'clsx'
import { ApiError } from '../lib/api'

export const Icon = ({ name, ...p }: { name?: string } & Lucide.LucideProps) => {
  const C = (Lucide as any)[name || 'BookOpen'] || Lucide.BookOpen
  return <C {...p} />
}

export function useAsync<T>(fn: () => Promise<T>, deps: DependencyList = []) {
  const [data, setData] = useState<T | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const run = useCallback(() => {
    setLoading(true); setError(null)
    return fn().then(d => { setData(d); return d }).catch((e: ApiError) => { setError(e.message); return null }).finally(() => setLoading(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
  useEffect(() => { run() }, [run])
  return { data, error, loading, reload: run, setData }
}

export const Spinner = ({ className }: { className?: string }) => <Lucide.Loader2 className={clsx('animate-spin text-brand', className || 'w-5 h-5')} />
export const Loading = ({ label = 'Chargement…' }: { label?: string }) => <div className="flex items-center justify-center gap-3 py-20 text-muted text-sm"><Spinner />{label}</div>
export const ErrorBox = ({ msg, retry }: { msg: string; retry?: () => void }) => (
  <div className="card p-6 text-center max-w-lg mx-auto my-10">
    <Lucide.CircleAlert className="w-8 h-8 text-rose-500 mx-auto mb-2" /><p className="text-sm mb-4">{msg}</p>
    {retry && <button className="btn-soft" onClick={retry}>Réessayer</button>}
  </div>
)
export const Empty = ({ icon = 'Inbox', title, text, action }: { icon?: string; title: string; text?: string; action?: ReactNode }) => (
  <div className="text-center py-14 px-6"><div className="w-14 h-14 rounded-2xl bg-soft grid place-items-center mx-auto mb-3 text-brand"><Icon name={icon} className="w-6 h-6" /></div>
    <h3 className="font-bold mb-1">{title}</h3>{text && <p className="text-sm text-muted max-w-md mx-auto mb-4">{text}</p>}{action}</div>
)

export const PageHeader = ({ title, sub, actions, back }: { title: ReactNode; sub?: ReactNode; actions?: ReactNode; back?: ReactNode }) => (
  <div className="flex flex-wrap items-end justify-between gap-4 mb-6 animate-up">
    <div className="min-w-0">{back}<h1 className="text-2xl sm:text-3xl font-extrabold">{title}</h1>{sub && <p className="text-muted mt-1 text-sm sm:text-base">{sub}</p>}</div>
    {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
  </div>
)

const useMounted = (v: number) => { const [x, setX] = useState(0); useEffect(() => { const t = setTimeout(() => setX(v), 60); return () => clearTimeout(t) }, [v]); return x }
export const Progress = ({ value, color, h = 'h-2' }: { value: number; color?: string; h?: string }) => {
  const w = useMounted(value)
  return (
    <div className={clsx('w-full rounded-full bg-soft overflow-hidden', h)} role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}>
      <div className="h-full rounded-full relative overflow-hidden" style={{ width: `${Math.max(0, Math.min(100, w))}%`, background: color || 'linear-gradient(90deg,#3b8bff,#7c5cff)', transition: 'width 1.1s cubic-bezier(.2,.7,.2,1)' }} />
    </div>
  )
}

export function useCountUp(to: number, dur = 1200) {
  const [n, setN] = useState(0)
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { setN(to); return }
    let raf = 0; const t0 = performance.now()
    const step = (t: number) => { const k = Math.min(1, (t - t0) / dur); setN(to * (1 - Math.pow(1 - k, 3))); if (k < 1) raf = requestAnimationFrame(step) }
    raf = requestAnimationFrame(step); return () => cancelAnimationFrame(raf)
  }, [to, dur])
  return n
}
export const CountUp = ({ to, suffix = '', format, decimals = 0 }: { to: number; suffix?: string; format?: (n: number) => string; decimals?: number }) => {
  const n = useCountUp(to)
  return <>{format ? format(Math.round(n)) : n.toFixed(decimals)}{suffix}</>
}

export function Ring({ value, size = 96, stroke = 10, label, color = '#7c5cff' }: { value: number; size?: number; stroke?: number; label?: ReactNode; color?: string }) {
  const r = (size - stroke) / 2, c = 2 * Math.PI * r; const val = useMounted(value)
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90"><circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgb(var(--soft))" strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - Math.min(100, val) / 100)} style={{ transition: 'stroke-dashoffset 1.4s cubic-bezier(.2,.7,.2,1)' }} /></svg>
      <div className="absolute inset-0 grid place-items-center text-center font-display font-extrabold">{label ?? `${Math.round(value)}%`}</div>
    </div>
  )
}

export const OriginBadge = ({ origin, validated }: { origin?: string; validated?: boolean }) => {
  const map: Record<string, [string, string, string]> = {
    course: ['Cours du professeur', 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300', 'GraduationCap'],
    derived: [validated ? 'Dérivé du cours · validé' : 'Dérivé du cours · à valider', 'bg-sky2-400/15 text-sky2-500 dark:text-sky2-300', 'FileCheck2'],
    ai: ['Généré par IA · à valider', 'bg-violet2-500/10 text-violet2-600 dark:text-violet2-300', 'Sparkles'],
    external: ['Source externe', 'bg-amber-500/10 text-amber-700 dark:text-amber-300', 'Globe'],
  }
  const [t, cl, ic] = map[origin || 'course'] || map.course
  return <span className={clsx('chip', cl)}><Icon name={ic} className="w-3 h-3" />{t}</span>
}
export const SrcChip = ({ src }: { src?: string | null }) => src ? <span className="chip bg-soft text-muted"><Lucide.BookMarked className="w-3 h-3" />{src}</span> : null

export const diffLabel: Record<string, string> = { easy: 'Facile', medium: 'Moyen', hard: 'Difficile', mixed: 'Mixte' }
export const DiffChip = ({ d }: { d: string }) => <span className={clsx('chip', d === 'easy' ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-300' : d === 'hard' ? 'bg-rose-500/10 text-rose-600 dark:text-rose-300' : 'bg-amber-500/10 text-amber-600 dark:text-amber-300')}>{diffLabel[d] || d}</span>

export function Modal({ open, onClose, title, children, wide }: { open: boolean; onClose: () => void; title: string; children: ReactNode; wide?: boolean }) {
  useEffect(() => { if (!open) return; const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose(); window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k) }, [open, onClose])
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 grid place-items-center p-4 bg-night-950/60 backdrop-blur-sm" onMouseDown={onClose} role="dialog" aria-modal="true" aria-label={title}>
      <div className={clsx('card w-full max-h-[90vh] overflow-auto p-6 animate-pop', wide ? 'max-w-2xl' : 'max-w-md')} onMouseDown={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4"><h3 className="text-lg font-bold">{title}</h3><button className="btn-ghost !p-1.5" onClick={onClose} aria-label="Fermer"><Lucide.X className="w-5 h-5" /></button></div>
        {children}
      </div>
    </div>
  )
}

export const Field = ({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) => <div><label className="label">{label}</label>{children}{hint && <p className="text-[11px] text-muted mt-1">{hint}</p>}</div>

export function Tabs<T extends string>({ value, onChange, items }: { value: T; onChange: (v: T) => void; items: { id: T; label: string; icon?: string }[] }) {
  return <div className="inline-flex flex-wrap gap-1 p-1 rounded-xl bg-soft">{items.map(i => (
    <button key={i.id} onClick={() => onChange(i.id)} className={clsx('px-3.5 py-1.5 rounded-lg text-sm font-semibold transition flex items-center gap-1.5', value === i.id ? 'bg-card shadow-soft text-main' : 'text-muted hover:text-main')}>{i.icon && <Icon name={i.icon} className="w-4 h-4" />}{i.label}</button>))}</div>
}

export const Stat = ({ icon, label, value, sub, tone = 'brand' }: { icon: string; label: string; value: ReactNode; sub?: ReactNode; tone?: string }) => {
  const tones: Record<string, string> = { brand: 'from-sky2-400/20 to-violet2-500/20 text-brand', green: 'from-emerald-400/20 to-teal-400/20 text-emerald-600 dark:text-emerald-300', amber: 'from-amber-400/20 to-orange-400/20 text-amber-600 dark:text-amber-300', rose: 'from-rose-400/20 to-pink-400/20 text-rose-600 dark:text-rose-300' }
  return <div className="card p-4 flex items-center gap-3.5 hover:-translate-y-0.5 transition"><div className={clsx('w-11 h-11 rounded-xl grid place-items-center bg-gradient-to-br shrink-0', tones[tone])}><Icon name={icon} className="w-5 h-5" /></div>
    <div className="min-w-0"><div className="text-xs text-muted font-medium truncate">{label}</div><div className="text-xl font-extrabold font-display leading-tight">{value}</div>{sub && <div className="text-[11px] text-muted truncate">{sub}</div>}</div></div>
}

// ---- Toasts ----
type T = { id: number; msg: string; kind: 'ok' | 'err' }
const ToastCtx = createContext<(m: string, k?: 'ok' | 'err') => void>(() => {})
export const useToast = () => useContext(ToastCtx)
export function ToastProvider({ children }: { children: ReactNode }) {
  const [list, setList] = useState<T[]>([]); const n = useRef(0)
  const push = useCallback((msg: string, kind: 'ok' | 'err' = 'ok') => { const id = ++n.current; setList(l => [...l, { id, msg, kind }]); setTimeout(() => setList(l => l.filter(x => x.id !== id)), 4200) }, [])
  return <ToastCtx.Provider value={push}>{children}
    <div className="fixed bottom-20 lg:bottom-6 right-4 z-[60] space-y-2" aria-live="polite">{list.map(t => (
      <div key={t.id} className={clsx('card animate-pop px-4 py-3 text-sm font-medium flex items-center gap-2 max-w-sm', t.kind === 'err' ? 'border-rose-400/50' : 'border-emerald-400/50')}>
        {t.kind === 'err' ? <Lucide.CircleAlert className="w-4 h-4 text-rose-500 shrink-0" /> : <Lucide.CircleCheck className="w-4 h-4 text-emerald-500 shrink-0" />}{t.msg}</div>))}</div></ToastCtx.Provider>
}

export function Logo({ light, size = 36 }: { light?: boolean; size?: number }) {
  return <div className="flex items-center gap-2.5"><img src="/favicon.svg" width={size} height={size} alt="" className="rounded-xl shadow-md" />
    <div className="leading-none"><div className={clsx('font-display font-extrabold text-lg flex items-baseline gap-1.5', light ? 'text-white' : 'text-main')}>EduSmart<span className={clsx('text-[11px] font-semibold italic tracking-normal', light ? 'text-violet2-300' : 'text-brand')}>by zouini</span></div><div className={clsx('text-[10px] font-medium tracking-wide', light ? 'text-sky2-200' : 'text-muted')}>Your Intelligent Learning Platform</div></div></div>
}
export const AiNotConfigured = ({ missing, setup }: { missing?: string[]; setup?: string[] }) => (
  <div className="rounded-2xl border border-amber-400/40 bg-amber-500/5 p-4 text-sm">
    <div className="flex items-center gap-2 font-bold mb-1"><Lucide.KeyRound className="w-4 h-4 text-amber-500" />Service IA non configuré</div>
    <p className="text-muted mb-2">Aucune réponse n'est simulée. Pour activer cette fonction, définissez ces variables d'environnement côté serveur (jamais dans le navigateur), puis redémarrez l'API :</p>
    <pre className="text-xs bg-night-900 text-sky2-100 rounded-xl p-3 overflow-auto">{(setup && setup.length ? setup : ['LLM_PROVIDER=openai|anthropic', 'LLM_API_KEY=…', 'LLM_MODEL=…']).join('\n')}</pre>
    {missing && missing.length > 0 && <p className="text-xs text-muted mt-2">Manquant : <b>{missing.join(', ')}</b></p>}
  </div>
)
