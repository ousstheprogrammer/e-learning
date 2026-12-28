import { useState } from 'react'
import clsx from 'clsx'
import { api } from '../lib/api'
import { useAuth } from '../lib/auth'
import { useAsync, PageHeader, Field, useToast, Spinner, AiNotConfigured } from '../components/ui'
import { Sun, Moon, CheckCircle2 } from 'lucide-react'

export default function Settings() {
  const { user, update } = useAuth(); const toast = useToast()
  const { data: ai } = useAsync<any>(() => api('/ai/status'))
  const [name, setName] = useState(user!.name); const [goal, setGoal] = useState(user!.daily_goal_min); const [pw, setPw] = useState({ old: '', new: '' }); const [busy, setBusy] = useState(false)
  const save = async (p: any, msg = 'Enregistré') => { try { await update(p); toast(msg) } catch (e: any) { toast(e.message, 'err') } }
  const chpw = async (e: React.FormEvent) => { e.preventDefault(); setBusy(true); try { await api('/auth/password', { body: pw }); setPw({ old: '', new: '' }); toast('Mot de passe modifié') } catch (x: any) { toast(x.message, 'err') } finally { setBusy(false) } }
  return (
    <>
      <PageHeader title="Paramètres" sub="Profil, apparence et préférences d'apprentissage." />
      <div className="grid lg:grid-cols-2 gap-5 max-w-5xl">
        <div className="card p-5 space-y-4"><h3 className="font-bold">Profil</h3>
          <Field label="Nom"><input className="input" value={name} onChange={e => setName(e.target.value)} minLength={2} /></Field>
          <Field label="E-mail"><input className="input opacity-60" value={user!.email} disabled /></Field>
          <Field label={`Objectif quotidien : ${goal} min`}><input type="range" min={10} max={360} step={5} className="w-full accent-violet2-500" value={goal} onChange={e => setGoal(+e.target.value)} /></Field>
          <button className="btn-primary" onClick={() => save({ name, daily_goal_min: goal })}>Enregistrer</button></div>
        <div className="card p-5 space-y-5"><h3 className="font-bold">Préférences</h3>
          <Field label="Thème"><div className="grid grid-cols-2 gap-2">{[['light', 'Clair', Sun], ['dark', 'Sombre', Moon]].map(([k, l, I]: any) => <button key={k} onClick={() => save({ theme: k }, 'Thème appliqué')} className={clsx('flex items-center justify-center gap-2 py-3 rounded-xl border-2 font-semibold text-sm', user!.theme === k ? 'border-violet2-500 bg-violet2-500/10 text-brand' : 'border-line hover:bg-soft')}><I className="w-4 h-4" />{l}</button>)}</div></Field>
          <Field label="Langue d'explication par défaut"><div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-soft">{[['fr', 'Français'], ['ar', 'العربية']].map(([k, l]) => <button key={k} onClick={() => save({ lang: k })} className={clsx('py-2 rounded-lg text-sm font-semibold', user!.lang === k ? 'bg-card shadow-soft' : 'text-muted')}>{l}</button>)}</div></Field>
          <label className="flex items-start gap-3 cursor-pointer"><input type="checkbox" className="mt-1 w-4 h-4 accent-violet2-500" checked={user!.external_on} onChange={e => save({ external_on: e.target.checked })} /><span className="text-sm"><b>Autoriser les sources externes (PubMed)</b><br /><span className="text-muted text-xs">Le tuteur pourra proposer des compléments, toujours séparés du cours et référencés avec la date de consultation.</span></span></label></div>
        <form onSubmit={chpw} className="card p-5 space-y-4"><h3 className="font-bold">Mot de passe</h3>
          <Field label="Mot de passe actuel"><input type="password" className="input" required value={pw.old} onChange={e => setPw({ ...pw, old: e.target.value })} autoComplete="current-password" /></Field>
          <Field label="Nouveau mot de passe (8 caractères min.)"><input type="password" className="input" required minLength={8} value={pw.new} onChange={e => setPw({ ...pw, new: e.target.value })} autoComplete="new-password" /></Field>
          <button className="btn-soft" disabled={busy}>{busy ? <Spinner className="w-4 h-4" /> : 'Modifier'}</button></form>
        <div className="card p-5 space-y-3"><h3 className="font-bold">Service IA</h3>
          {ai?.configured ? <div className="text-sm space-y-1"><div className="flex items-center gap-2 text-emerald-600 font-semibold"><CheckCircle2 className="w-4 h-4" />Configuré</div><div className="text-muted">Fournisseur : {ai.provider} · Modèle : {ai.model}</div><div className="text-muted">Embeddings : {ai.embeddings ? 'actifs' : 'non configurés (recherche lexicale)'}</div></div> : ai && <AiNotConfigured missing={ai.missing} setup={ai.setup} />}</div>
      </div>
    </>)
}
