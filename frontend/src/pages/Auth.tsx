import { useState, FormEvent, lazy, Suspense } from 'react'
import { Link, useNavigate, Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../lib/auth'
import { Logo, Spinner, Icon } from '../components/ui'
import { Eye, EyeOff } from 'lucide-react'

const Scene3D = lazy(() => import('../components/Scene3D'))

function Shell({ title, sub, children, foot }: any) {
  return (
    <div className="min-h-full grid lg:grid-cols-2">
      <div className="hidden lg:flex flex-col justify-between p-12 text-white bg-gradient-to-br from-night-950 via-night-800 to-[#3b2a9a] relative overflow-hidden">
        <div className="absolute inset-0 hero-grid opacity-40" /><div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[520px] h-[520px] rounded-full bg-violet2-500/25 blur-3xl" />
        <div className="absolute inset-x-0 top-24 bottom-64"><Suspense fallback={null}><Scene3D /></Suspense></div>
        <Link to="/" className="relative z-10"><Logo light /></Link>
        <div className="relative z-10"><h2 className="text-4xl font-extrabold leading-tight mb-4">Vos cours,<br />enfin interactifs.</h2>
          <ul className="space-y-3 text-sky2-100/90">{['Fiches, QCM et flashcards tirés de vos supports', 'Chaque notion renvoyée à sa page source', 'Examens blancs et planning de révision'].map(t => <li key={t} className="flex gap-2.5 items-center"><Icon name="CircleCheck" className="w-5 h-5 text-emerald-300" />{t}</li>)}</ul></div>
      </div>
      <div className="flex items-center justify-center p-6">
        <div className="w-full max-w-md animate-up">
          <Link to="/" className="lg:hidden block mb-8"><Logo /></Link>
          <h1 className="text-3xl font-extrabold mb-1.5">{title}</h1><p className="text-muted mb-7">{sub}</p>{children}<div className="mt-6 text-sm text-muted text-center">{foot}</div>
        </div>
      </div>
    </div>)
}
function Pw({ value, onChange, id, autoComplete }: any) {
  const [s, setS] = useState(false)
  return <div className="relative"><input id={id} className="input pr-11" type={s ? 'text' : 'password'} value={value} onChange={e => onChange(e.target.value)} required autoComplete={autoComplete} minLength={8} />
    <button type="button" onClick={() => setS(x => !x)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted" aria-label="Afficher le mot de passe">{s ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}</button></div>
}

export function Login() {
  const { user, login } = useAuth(); const nav = useNavigate(); const loc: any = useLocation()
  const [email, setEmail] = useState(''); const [pw, setPw] = useState(''); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false)
  if (user) return <Navigate to="/app" replace />
  const go = async (e: FormEvent) => { e.preventDefault(); setErr(''); setBusy(true); try { await login(email, pw); nav(loc.state?.from || '/app') } catch (x: any) { setErr(x.message) } finally { setBusy(false) } }
  return <Shell title="Bon retour 👋" sub="Connectez-vous pour reprendre vos révisions." foot={<>Pas encore de compte ? <Link to="/register" className="text-brand font-semibold">Créer un compte</Link></>}>
    <form onSubmit={go} className="space-y-4">
      <div><label className="label" htmlFor="em">Adresse e-mail</label><input id="em" className="input" type="email" value={email} onChange={e => setEmail(e.target.value)} required autoComplete="email" /></div>
      <div><label className="label" htmlFor="pw">Mot de passe</label><Pw id="pw" value={pw} onChange={setPw} autoComplete="current-password" /></div>
      {err && <div className="text-sm text-rose-600 dark:text-rose-300 bg-rose-500/10 rounded-xl px-3 py-2" role="alert">{err}</div>}
      <button className="btn-primary w-full !py-3" disabled={busy}>{busy ? <Spinner className="w-4 h-4 text-white" /> : 'Se connecter'}</button>
    </form></Shell>
}
export function Register() {
  const { user, register } = useAuth(); const nav = useNavigate()
  const [name, setName] = useState(''); const [email, setEmail] = useState(''); const [pw, setPw] = useState(''); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false)
  if (user) return <Navigate to="/app" replace />
  const go = async (e: FormEvent) => { e.preventDefault(); setErr(''); setBusy(true); try { await register(name, email, pw); nav('/app') } catch (x: any) { setErr(x.message) } finally { setBusy(false) } }
  return <Shell title="Créer votre compte" sub="Gratuit, en moins d'une minute." foot={<>Déjà inscrit ? <Link to="/login" className="text-brand font-semibold">Se connecter</Link></>}>
    <form onSubmit={go} className="space-y-4">
      <div><label className="label" htmlFor="nm">Nom complet</label><input id="nm" className="input" value={name} onChange={e => setName(e.target.value)} required minLength={2} autoComplete="name" /></div>
      <div><label className="label" htmlFor="em">Adresse e-mail</label><input id="em" className="input" type="email" value={email} onChange={e => setEmail(e.target.value)} required autoComplete="email" /></div>
      <div><label className="label" htmlFor="pw">Mot de passe (8 caractères minimum)</label><Pw id="pw" value={pw} onChange={setPw} autoComplete="new-password" /></div>
      {err && <div className="text-sm text-rose-600 dark:text-rose-300 bg-rose-500/10 rounded-xl px-3 py-2" role="alert">{err}</div>}
      <button className="btn-primary w-full !py-3" disabled={busy}>{busy ? <Spinner className="w-4 h-4 text-white" /> : 'Créer mon compte'}</button>
    </form></Shell>
}
