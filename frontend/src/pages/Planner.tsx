import { useMemo, useState } from 'react'
import clsx from 'clsx'
import { api, fmtDay } from '../lib/api'
import { useAsync, Loading, ErrorBox, PageHeader, Field, Modal, Icon, useToast, Spinner, Empty } from '../components/ui'
import { ChevronLeft, ChevronRight, Plus, Trash2, Wand2, Pencil, Flag } from 'lucide-react'
import { Link } from 'react-router-dom'

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const DAYS = ['L', 'M', 'M', 'J', 'V', 'S', 'D']; const DAYN = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche']

export default function Planner() {
  const toast = useToast()
  const { data, error, loading, reload } = useAsync<any>(() => api('/planner'))
  const { data: mods } = useAsync<any[]>(() => api('/modules'))
  const [cur, setCur] = useState(() => { const d = new Date(); d.setDate(1); return d }); const [day, setDay] = useState(iso(new Date()))
  const [examOpen, setExamOpen] = useState(false); const [genOpen, setGenOpen] = useState(false); const [item, setItem] = useState<any>(null)
  const [ex, setEx] = useState({ module_id: '', title: '', date: '', priority: false }); const [gen, setGen] = useState({ daily_minutes: 60, priority_modules: [] as string[], rest_days: [] as number[] }); const [busy, setBusy] = useState(false)
  const byDay = useMemo(() => { const m: Record<string, any[]> = {}; data?.items.forEach((x: any) => (m[x.date] ||= []).push(x)); return m }, [data])
  const exams = useMemo(() => { const m: Record<string, any[]> = {}; data?.exams.forEach((x: any) => (m[x.date] ||= []).push(x)); return m }, [data])
  if (loading && !data) return <Loading />
  if (error || !data) return <ErrorBox msg={error || ''} retry={reload} />
  const first = (cur.getDay() + 6) % 7; const dim = new Date(cur.getFullYear(), cur.getMonth() + 1, 0).getDate()
  const cells = [...Array(first).fill(null), ...Array.from({ length: dim }, (_, i) => iso(new Date(cur.getFullYear(), cur.getMonth(), i + 1)))]
  const act = async (fn: () => Promise<any>, ok?: string) => { setBusy(true); try { await fn(); await reload(); ok && toast(ok) } catch (e: any) { toast(e.message, 'err') } finally { setBusy(false) } }
  const addExam = () => act(async () => { await api('/planner/exams', { body: ex }); setExamOpen(false); setEx({ module_id: '', title: '', date: '', priority: false }) }, 'Examen ajouté')
  const generate = () => act(async () => { const r = await api('/planner/generate', { body: gen }); setGenOpen(false); toast(`${r.created} séances planifiées`) })
  const saveItem = () => act(async () => { if (item.id) await api(`/planner/items/${item.id}`, { method: 'PATCH', body: { date: item.date, title: item.title, minutes: +item.minutes } }); else await api('/planner/items', { body: { date: item.date, title: item.title, minutes: +item.minutes, kind: 'custom' } }); setItem(null) }, 'Enregistré')
  const sel = byDay[day] || []; const selEx = exams[day] || []; const total = sel.reduce((a, x) => a + x.minutes, 0); const today = iso(new Date())
  return (
    <>
      <PageHeader title="Planning de révision" sub="Vos examens, un plan généré selon vos faiblesses, et modifiable à la main." actions={<><button className="btn-soft" onClick={() => setExamOpen(true)}><Flag className="w-4 h-4" />Ajouter un examen</button><button className="btn-primary" onClick={() => setGenOpen(true)}><Wand2 className="w-4 h-4" />Générer mon planning</button></>} />
      <div className="grid xl:grid-cols-[1fr_380px] gap-6 items-start">
        <div className="card p-5">
          <div className="flex items-center justify-between mb-4"><h2 className="font-bold text-lg capitalize">{cur.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}</h2><div className="flex gap-1"><button className="btn-ghost !p-2" aria-label="Mois précédent" onClick={() => setCur(new Date(cur.getFullYear(), cur.getMonth() - 1, 1))}><ChevronLeft className="w-5 h-5" /></button><button className="btn-ghost !py-2 !text-xs" onClick={() => { const d = new Date(); setCur(new Date(d.getFullYear(), d.getMonth(), 1)); setDay(iso(d)) }}>Aujourd'hui</button><button className="btn-ghost !p-2" aria-label="Mois suivant" onClick={() => setCur(new Date(cur.getFullYear(), cur.getMonth() + 1, 1))}><ChevronRight className="w-5 h-5" /></button></div></div>
          <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-bold text-muted mb-1.5">{DAYS.map((d, i) => <div key={i}>{d}</div>)}</div>
          <div className="grid grid-cols-7 gap-1.5">{cells.map((c, i) => { if (!c) return <div key={i} />; const its = byDay[c] || [], e = exams[c] || []; const mins = its.reduce((a, x) => a + x.minutes, 0); const dn = its.length && its.every(x => x.done)
            return <button key={c} onClick={() => setDay(c)} className={clsx('aspect-square sm:aspect-[5/4] rounded-xl border-2 p-1.5 text-left flex flex-col transition relative', day === c ? 'border-violet2-500 bg-violet2-500/10' : 'border-transparent bg-soft hover:bg-line/60', c === today && 'ring-2 ring-sky2-400/60')}>
              <span className={clsx('text-sm font-bold', c === today && 'text-brand')}>{+c.slice(8)}</span>
              {e.length > 0 && <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 rounded-full bg-rose-500" title={e[0].title} />}
              {its.length > 0 && <span className="mt-auto text-[10px] font-semibold text-muted leading-tight">{mins} min{dn ? ' ✓' : ''}</span>}</button> })}</div>
          <div className="flex gap-4 mt-4 text-xs text-muted"><span className="flex items-center gap-1.5"><i className="w-2.5 h-2.5 rounded-full bg-rose-500" />Examen</span><span>Durée prévue par jour</span></div>
        </div>
        <div className="space-y-5">
          <div className="card p-5">
            <div className="flex items-start justify-between mb-3"><div><h3 className="font-bold capitalize">{fmtDay(day)}</h3><p className="text-xs text-muted">{sel.length} séance(s) · {total} min</p></div><button className="btn-soft !py-1.5 !px-3" onClick={() => setItem({ date: day, title: '', minutes: 30 })}><Plus className="w-4 h-4" />Ajouter</button></div>
            {selEx.map(e => <div key={e.id} className="rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-300 p-3 text-sm font-semibold mb-2 flex items-center gap-2"><Flag className="w-4 h-4" />Examen : {e.title}</div>)}
            {sel.length === 0 ? <p className="text-sm text-muted py-4 text-center">Rien de prévu ce jour-là.</p> : <ul className="space-y-2">{sel.map(x => <li key={x.id} className="flex items-center gap-3 p-2.5 rounded-xl bg-soft group">
              <input type="checkbox" checked={x.done} className="w-5 h-5 accent-violet2-500 shrink-0" aria-label="Fait" onChange={() => act(() => api(`/planner/items/${x.id}`, { method: 'PATCH', body: { done: !x.done } }))} />
              <div className="min-w-0 flex-1">{x.chapter_id ? <Link to={`/app/chapitre/${x.chapter_id}`} className={clsx('text-sm font-medium hover:text-brand block truncate', x.done && 'line-through text-muted')}>{x.title}</Link> : <div className={clsx('text-sm font-medium truncate', x.done && 'line-through text-muted')}>{x.title}</div>}<div className="text-xs text-muted">{x.minutes} min{x.manual ? ' · manuel' : ''}</div></div>
              <button className="text-muted hover:text-brand p-1" aria-label="Modifier" onClick={() => setItem({ ...x })}><Pencil className="w-4 h-4" /></button><button className="text-muted hover:text-rose-500 p-1" aria-label="Supprimer" onClick={() => act(() => api(`/planner/items/${x.id}`, { method: 'DELETE' }))}><Trash2 className="w-4 h-4" /></button></li>)}</ul>}
          </div>
          <div className="card p-5"><h3 className="font-bold mb-3">Mes examens</h3>{data.exams.length === 0 ? <p className="text-sm text-muted">Ajoutez la date de vos examens pour que le plan s'adapte.</p> : <ul className="space-y-2">{data.exams.map((e: any) => <li key={e.id} className="flex items-center gap-3 text-sm"><div className={clsx('w-12 h-12 rounded-xl grid place-items-center text-center shrink-0', e.days <= 7 ? 'bg-rose-500/10 text-rose-500' : 'bg-soft text-brand')}><div><div className="font-display font-extrabold leading-none">{Math.max(0, e.days)}</div><div className="text-[9px] font-semibold">jours</div></div></div><div className="min-w-0 flex-1"><div className="font-semibold truncate">{e.title}{e.priority && <span className="chip bg-amber-500/15 text-amber-600 ml-2">Prioritaire</span>}</div><div className="text-xs text-muted">{new Date(e.date + 'T00:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })} · {mods?.find(m => m.id === e.module_id)?.title}</div></div><button className="text-muted hover:text-rose-500 p-1" aria-label="Supprimer l'examen" onClick={() => act(() => api(`/planner/exams/${e.id}`, { method: 'DELETE' }), 'Examen supprimé')}><Trash2 className="w-4 h-4" /></button></li>)}</ul>}</div>
        </div>
      </div>

      <Modal open={examOpen} onClose={() => setExamOpen(false)} title="Ajouter un examen"><form className="space-y-4" onSubmit={e => { e.preventDefault(); addExam() }}>
        <Field label="Module"><select className="input" required value={ex.module_id} onChange={e => { const m = mods?.find(m => m.id === e.target.value); setEx({ ...ex, module_id: e.target.value, title: ex.title || (m ? `Examen ${m.title}` : '') }) }}><option value="">Choisir…</option>{mods?.map(m => <option key={m.id} value={m.id}>{m.title}</option>)}</select></Field>
        <Field label="Intitulé"><input className="input" required minLength={2} value={ex.title} onChange={e => setEx({ ...ex, title: e.target.value })} /></Field>
        <Field label="Date"><input type="date" className="input" required min={today} value={ex.date} onChange={e => setEx({ ...ex, date: e.target.value })} /></Field>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="accent-violet2-500 w-4 h-4" checked={ex.priority} onChange={e => setEx({ ...ex, priority: e.target.checked })} />Module prioritaire (plus de temps dans le plan)</label>
        <button className="btn-primary w-full" disabled={busy}>{busy ? <Spinner className="w-4 h-4 text-white" /> : 'Ajouter'}</button></form></Modal>
      <Modal open={genOpen} onClose={() => setGenOpen(false)} title="Générer mon planning" wide><div className="space-y-4">
        {data.exams.length === 0 ? <Empty icon="Flag" title="Ajoutez d'abord un examen" text="Le plan est construit à rebours depuis la date de vos examens." action={<button className="btn-primary" onClick={() => { setGenOpen(false); setExamOpen(true) }}>Ajouter un examen</button>} /> : <>
          <Field label={`Temps de révision par jour : ${gen.daily_minutes} min`}><input type="range" min={15} max={480} step={15} className="w-full accent-violet2-500" value={gen.daily_minutes} onChange={e => setGen({ ...gen, daily_minutes: +e.target.value })} /></Field>
          <Field label="Modules prioritaires"><div className="flex flex-wrap gap-2">{mods?.map(m => <button key={m.id} type="button" onClick={() => setGen(g => ({ ...g, priority_modules: g.priority_modules.includes(m.id) ? g.priority_modules.filter(x => x !== m.id) : [...g.priority_modules, m.id] }))} className={clsx('px-3 py-1.5 rounded-full text-xs font-semibold border', gen.priority_modules.includes(m.id) ? 'bg-violet2-500 border-violet2-500 text-white' : 'border-line hover:bg-soft')}>{m.title}</button>)}</div></Field>
          <Field label="Jours de repos"><div className="flex flex-wrap gap-2">{DAYN.map((d, i) => <button key={d} type="button" onClick={() => setGen(g => ({ ...g, rest_days: g.rest_days.includes(i) ? g.rest_days.filter(x => x !== i) : [...g.rest_days, i] }))} className={clsx('px-3 py-1.5 rounded-full text-xs font-semibold border', gen.rest_days.includes(i) ? 'bg-night-700 border-night-700 text-white' : 'border-line hover:bg-soft')}>{d}</button>)}</div></Field>
          <p className="text-xs text-muted">Le plan donne plus de temps aux chapitres faibles ou peu travaillés, termine par un examen blanc et des flashcards, et remplace les séances générées précédentes (vos ajouts manuels sont conservés).</p>
          <button className="btn-primary w-full" onClick={generate} disabled={busy}>{busy ? <Spinner className="w-4 h-4 text-white" /> : <Wand2 className="w-4 h-4" />}Générer</button></>}</div></Modal>
      <Modal open={!!item} onClose={() => setItem(null)} title={item?.id ? 'Modifier la séance' : 'Nouvelle séance'}>{item && <form className="space-y-4" onSubmit={e => { e.preventDefault(); saveItem() }}>
        <Field label="Titre"><input className="input" required minLength={2} value={item.title} onChange={e => setItem({ ...item, title: e.target.value })} /></Field>
        <div className="grid grid-cols-2 gap-3"><Field label="Date"><input type="date" className="input" required value={item.date} onChange={e => setItem({ ...item, date: e.target.value })} /></Field><Field label="Durée (min)"><input type="number" min={0} max={720} className="input" value={item.minutes} onChange={e => setItem({ ...item, minutes: e.target.value })} /></Field></div>
        <button className="btn-primary w-full" disabled={busy}>Enregistrer</button></form>}</Modal>
    </>)
}
