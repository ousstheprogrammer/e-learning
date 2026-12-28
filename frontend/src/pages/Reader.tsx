import { useEffect, useRef, useState } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import { ResourceCard, ResourceForm, VideoModal, ytSearchUrl, Res } from '../components/Resources'
import { api } from '../lib/api'
import { useAsync, Loading, ErrorBox, Icon, OriginBadge, SrcChip, useToast } from '../components/ui'
import { Plus, CirclePlay as Youtube, ArrowLeft, ArrowRight, Check, ListChecks, Layers, NotebookText, Bot, AlertTriangle, X, ChevronLeft, ChevronRight, Printer } from 'lucide-react'

const pad = (n: number) => String(n).padStart(3, '0')

function Gallery({ images }: { images: { deck: string; from: number; to: number }[] }) {
  const slides: string[] = []
  images.forEach(g => { for (let i = g.from; i <= g.to; i++) slides.push(`/slides/${g.deck}/${pad(i)}.jpg`) })
  const [open, setOpen] = useState<number | null>(null)
  useEffect(() => { if (open === null) return; const k = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(null); if (e.key === 'ArrowRight') setOpen(o => o! < slides.length - 1 ? o! + 1 : o); if (e.key === 'ArrowLeft') setOpen(o => o! > 0 ? o! - 1 : o) }; window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k) }, [open, slides.length])
  if (!slides.length) return null
  return (
    <section className="card p-5">
      <h2 className="font-bold flex items-center gap-2 mb-1"><Icon name="Images" className="w-5 h-5 text-brand" />Diapositives du professeur ({slides.length})</h2>
      <p className="text-xs text-muted mb-4">Schémas et légendes d'origine. Les images sont celles de vos supports de cours (usage pédagogique privé). Cliquez pour agrandir.</p>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">{slides.map((s, i) => (
        <button key={s} onClick={() => setOpen(i)} className="relative rounded-xl overflow-hidden border border-line bg-soft aspect-video group focus-visible:outline focus-visible:outline-2 focus-visible:outline-violet2-500">
          <img src={s} loading="lazy" alt={`Diapositive ${i + 1}`} className="w-full h-full object-cover group-hover:scale-105 transition" /><span className="absolute bottom-1 right-1 chip bg-night-900/80 text-white">{i + 1}</span></button>))}</div>
      {open !== null && <div className="fixed inset-0 z-50 bg-night-950/90 grid place-items-center p-4" onClick={() => setOpen(null)}>
        <button className="absolute top-4 right-4 text-white p-2" aria-label="Fermer"><X /></button>
        <button className="absolute left-3 top-1/2 text-white p-2 disabled:opacity-30" disabled={open === 0} onClick={e => { e.stopPropagation(); setOpen(open - 1) }} aria-label="Précédent"><ChevronLeft className="w-8 h-8" /></button>
        <img src={slides[open]} alt="" className="max-h-[88vh] max-w-full rounded-xl shadow-pop" onClick={e => e.stopPropagation()} />
        <button className="absolute right-3 top-1/2 text-white p-2 disabled:opacity-30" disabled={open === slides.length - 1} onClick={e => { e.stopPropagation(); setOpen(open + 1) }} aria-label="Suivant"><ChevronRight className="w-8 h-8" /></button>
        <div className="absolute bottom-4 text-white/80 text-sm">{open + 1} / {slides.length}</div></div>}
    </section>)
}

export default function Reader() {
  const { id } = useParams(); const nav = useNavigate(); const toast = useToast()
  const { data: c, error, loading, reload, setData } = useAsync<any>(() => api(`/chapters/${id}`), [id])
  const secs = useRef(0)
  const [res, setRes] = useState<Res[]>([]); const [play, setPlay] = useState<Res | null>(null); const [rform, setRform] = useState(false); const [redit, setRedit] = useState<Res | null>(null)
  const loadRes = () => api(`/resources?chapter=${id}`).then(r => setRes(r.resources)).catch(() => {})
  useEffect(() => { loadRes() }, [id])
  useEffect(() => {
    secs.current = 0
    const flush = () => { const s = Math.min(secs.current, 3600); if (s >= 5) { secs.current = 0; api(`/chapters/${id}/progress`, { body: { seconds: s } }).catch(() => {}) } }
    const t = setInterval(() => { if (!document.hidden) secs.current += 1; if (secs.current >= 60) flush() }, 1000)
    return () => { clearInterval(t); flush() }
  }, [id])
  useEffect(() => { window.scrollTo({ top: 0 }) }, [id])
  if (loading) return <Loading />
  if (error || !c) return <ErrorBox msg={error || 'Chapitre introuvable'} retry={reload} />
  const idx = c.siblings.findIndex((s: any) => s.id === c.id)
  const prev = c.siblings[idx - 1], next = c.siblings[idx + 1]
  const toggleDone = async () => { const done = !c.done; try { await api(`/chapters/${c.id}/progress`, { body: { seconds: Math.min(secs.current, 3600), done } }); secs.current = 0; setData({ ...c, done }); toast(done ? 'Chapitre marqué comme terminé' : 'Chapitre rouvert') } catch (e: any) { toast(e.message, 'err') } }
  if (c.status === 'missing') return <div><Link to={`/app/modules/${c.module.id}`} className="text-sm text-muted inline-flex items-center gap-1 mb-4"><ArrowLeft className="w-4 h-4" />{c.module.title}</Link><div className="card p-8 border-dashed border-amber-400/60 bg-amber-500/5 text-center max-w-xl mx-auto"><AlertTriangle className="w-10 h-10 text-amber-500 mx-auto mb-3" /><h1 className="text-xl font-bold mb-2">{c.title}</h1><p className="text-sm text-muted">{c.note || c.summary}</p></div></div>
  return (
    <div className="grid xl:grid-cols-[1fr_260px] gap-6">
      <article className="min-w-0 space-y-5">
        <div className="animate-up">
          <Link to={`/app/modules/${c.module.id}`} className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-main mb-3"><ArrowLeft className="w-4 h-4" />{c.module.title}</Link>
          <div className="flex flex-wrap gap-2 mb-2"><OriginBadge origin="course" /><SrcChip src={c.src} />{c.status !== 'published' && <span className="chip bg-amber-500/10 text-amber-600">À valider</span>}</div>
          <h1 className="text-3xl font-extrabold mb-2">{c.title}</h1><p className="text-muted">{c.summary}</p>
          <div className="flex flex-wrap gap-2 mt-4 print:hidden">
            <Link to={`/app/quiz?module=${c.module.id}&chapter=${c.id}`} className="btn-soft"><ListChecks className="w-4 h-4" />QCM ({c.questions})</Link>
            <Link to={`/app/flashcards?module=${c.module.id}&chapter=${c.id}`} className="btn-soft"><Layers className="w-4 h-4" />Flashcards ({c.cards})</Link>
            <Link to={`/app/fiches?chapter=${c.id}`} className="btn-soft"><NotebookText className="w-4 h-4" />Fiche IA</Link>
            <Link to={`/app/tuteur?module=${c.module.id}&chapter=${c.id}`} className="btn-soft"><Bot className="w-4 h-4" />Poser une question</Link>
            <button onClick={() => window.print()} className="btn-ghost"><Printer className="w-4 h-4" />Imprimer</button>
          </div>
        </div>
        {c.note && <div className="rounded-2xl border border-amber-400/40 bg-amber-500/5 p-4 text-sm flex gap-3"><AlertTriangle className="w-5 h-5 text-amber-500 shrink-0" /><div><b>À vérifier.</b> {c.note}</div></div>}
        {c.sections.map((s: any, i: number) => (
          <section key={i} id={`s${i}`} className="card p-5 sm:p-6 scroll-mt-20">
            <div className="flex flex-wrap items-start justify-between gap-2 mb-3"><h2 className="text-lg font-bold">{s.title}</h2><SrcChip src={s.src} /></div>
            {s.points?.length > 0 && <ul className="space-y-2">{s.points.map((p: string, k: number) => <li key={k} className="flex gap-2.5 text-[15px] leading-relaxed"><span className="w-1.5 h-1.5 rounded-full bg-violet2-500 mt-2.5 shrink-0" />{p}</li>)}</ul>}
            {s.defs?.length > 0 && <div className="mt-4 space-y-2">{s.defs.map((d: any, k: number) => (
              <div key={k} className="rounded-xl bg-sky2-50 dark:bg-sky2-400/10 border border-sky2-200/60 dark:border-sky2-400/20 p-3.5"><div className="text-[11px] font-bold uppercase tracking-wide text-sky2-500 mb-0.5">Définition</div><div className="text-[15px]"><b>{d.term}</b> : {d.def}</div>{d.src && <div className="mt-1.5"><SrcChip src={d.src} /></div>}</div>))}</div>}
            {s.table && <div className="mt-4 overflow-x-auto rounded-xl border border-line"><table className="w-full text-sm"><thead className="bg-soft"><tr>{s.table.head.map((h: string) => <th key={h} className="text-left font-bold px-3 py-2.5 whitespace-nowrap">{h}</th>)}</tr></thead>
              <tbody>{s.table.rows.map((r: string[], k: number) => <tr key={k} className="border-t border-line">{r.map((x, j) => <td key={j} className={`px-3 py-2.5 align-top ${j === 0 ? 'font-semibold' : ''}`}>{x}</td>)}</tr>)}</tbody></table></div>}
            {s.note && <div className="mt-4 rounded-xl border border-amber-400/40 bg-amber-500/5 p-3 text-sm flex gap-2"><AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" /><span><b>Remarque.</b> {s.note}</span></div>}
          </section>))}
        {c.images?.length > 0 && <Gallery images={c.images} />}
        <section className="card p-5 sm:p-6 print:hidden">
          <div className="flex flex-wrap items-start justify-between gap-3 mb-1"><h2 className="font-bold flex items-center gap-2"><Icon name="CirclePlay" className="w-5 h-5 text-rose-500" />Ressources pour réviser</h2>
            <div className="flex gap-2"><a className="btn-soft !py-1.5 !text-xs" href={ytSearchUrl(`${c.title} ${c.module.title}`)} target="_blank" rel="noreferrer noopener"><Youtube className="w-4 h-4" />Chercher sur YouTube</a><button className="btn-primary !py-1.5 !text-xs" onClick={() => { setRedit(null); setRform(true) }}><Plus className="w-4 h-4" />Ajouter</button></div></div>
          <p className="text-xs text-muted mb-4">Compléments externes : ils ne font pas partie du cours de votre professeur.</p>
          {res.length === 0 ? <p className="text-sm text-muted">Aucune ressource pour ce chapitre. Cherchez une vidéo sur YouTube, puis collez son lien avec « Ajouter ».</p> :
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">{res.map(r => <ResourceCard key={r.id} r={r} compact onPlay={setPlay} onEdit={x => { setRedit(x); setRform(true) }} onDelete={async x => { if (confirm(`Supprimer « ${x.title} » ?`)) { await api(`/resources/${x.id}`, { method: 'DELETE' }); loadRes() } }} />)}</div>}
        </section>
        <VideoModal r={play} onClose={() => setPlay(null)} />
        <ResourceForm open={rform} onClose={() => setRform(false)} onSaved={loadRes} edit={redit} initial={{ module_id: c.module.id, chapter_id: c.id }} />
        <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
          {prev ? <Link to={`/app/chapitre/${prev.id}`} className="btn-soft"><ArrowLeft className="w-4 h-4" />Précédent</Link> : <span />}
          <button onClick={toggleDone} className={c.done ? 'btn-soft' : 'btn-primary'}><Check className="w-4 h-4" />{c.done ? 'Terminé · rouvrir' : 'Marquer comme terminé'}</button>
          {next ? <Link to={`/app/chapitre/${next.id}`} className="btn-soft">Suivant<ArrowRight className="w-4 h-4" /></Link> : <button className="btn-soft" onClick={() => nav(`/app/quiz?module=${c.module.id}`)}>Passer au QCM<ArrowRight className="w-4 h-4" /></button>}
        </div>
      </article>
      <aside className="hidden xl:block print:hidden"><div className="sticky top-20 space-y-4">
        <div className="card p-4"><div className="text-xs font-bold text-muted mb-2 uppercase tracking-wide">Dans ce chapitre</div><ul className="space-y-1">{c.sections.map((s: any, i: number) => <li key={i}><a href={`#s${i}`} className="block text-sm py-1 text-muted hover:text-brand leading-snug">{s.title}</a></li>)}</ul></div>
        <div className="card p-4"><div className="text-xs font-bold text-muted mb-2 uppercase tracking-wide">Chapitres</div><ul className="space-y-1">{c.siblings.filter((s: any) => s.status !== 'missing').map((s: any) => <li key={s.id}><Link to={`/app/chapitre/${s.id}`} className={`block text-sm py-1 leading-snug ${s.id === c.id ? 'text-brand font-bold' : 'text-muted hover:text-main'}`}>{s.title}</Link></li>)}</ul></div>
      </div></aside>
    </div>)
}
