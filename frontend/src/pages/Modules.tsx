import { Link, useParams } from 'react-router-dom'
import { api, fmtMin } from '../lib/api'
import { useAsync, Loading, ErrorBox, Icon, Progress, PageHeader, OriginBadge } from '../components/ui'
import { ArrowLeft, Play, ListChecks, Layers, Clock, CircleDashed, Check, AlertTriangle, FileText, Target } from 'lucide-react'

export function ModuleCard({ m }: { m: any }) {
  return (
    <Link to={`/app/modules/${m.id}`} className="card p-5 block hover:-translate-y-1 hover:shadow-pop transition group animate-up">
      <div className="flex items-start gap-3.5 mb-4">
        <div className="w-12 h-12 rounded-2xl grid place-items-center text-white shadow-md shrink-0" style={{ background: `linear-gradient(135deg, ${m.color}, ${m.color}aa)` }}><Icon name={m.icon} className="w-6 h-6" /></div>
        <div className="min-w-0"><h3 className="font-bold leading-snug">{m.title}</h3><p className="text-xs text-muted mt-0.5 line-clamp-2">{m.short}</p></div></div>
      <div className="flex items-center justify-between text-xs text-muted mb-1.5"><span>{m.done}/{m.chapters} chapitres</span><span className="font-bold text-main">{m.progress}%</span></div>
      <Progress value={m.progress} color={m.color} />
      <div className="flex gap-4 mt-4 text-xs text-muted"><span className="flex items-center gap-1"><ListChecks className="w-3.5 h-3.5" />{m.questions} QCM</span><span className="flex items-center gap-1"><Layers className="w-3.5 h-3.5" />{m.cards} cartes</span>{m.has_missing && <span className="flex items-center gap-1 text-amber-600 dark:text-amber-300 ml-auto"><AlertTriangle className="w-3.5 h-3.5" />Partiel</span>}</div>
    </Link>)
}

export function Modules() {
  const { data, error, loading, reload } = useAsync<any[]>(() => api('/modules'))
  return <><PageHeader title="Bibliothèque de modules" sub="Vos supports de cours, organisés par module et par chapitre." />
    {loading ? <Loading /> : error ? <ErrorBox msg={error} retry={reload} /> : <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">{data!.map(m => <ModuleCard key={m.id} m={m} />)}</div>}</>
}

export function ModuleDetail() {
  const { id } = useParams()
  const { data: m, error, loading, reload } = useAsync<any>(() => api(`/modules/${id}`), [id])
  if (loading) return <Loading />
  if (error || !m) return <ErrorBox msg={error || 'Introuvable'} retry={reload} />
  const real = m.chapter_list.filter((c: any) => c.status !== 'missing')
  const next = real.find((c: any) => !c.done && c.status === 'published') || real[0]
  return (
    <div>
      <Link to="/app/modules" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-main mb-3"><ArrowLeft className="w-4 h-4" />Modules</Link>
      <div className="relative overflow-hidden rounded-3xl text-white p-6 sm:p-8 mb-6 animate-up" style={{ background: `linear-gradient(135deg, #0b1437, ${m.color})` }}>
        <div className="absolute inset-0 hero-grid opacity-40" />
        <div className="relative flex flex-wrap gap-6 justify-between items-end">
          <div className="max-w-2xl"><div className="w-14 h-14 rounded-2xl bg-white/15 backdrop-blur grid place-items-center mb-4"><Icon name={m.icon} className="w-7 h-7" /></div>
            <h1 className="text-3xl font-extrabold mb-2">{m.title}</h1><p className="text-white/80 text-sm sm:text-base">{m.description}</p><p className="text-white/60 text-xs mt-2">{m.teacher}</p></div>
          <div className="flex flex-col gap-3 min-w-[240px]">
            <div><div className="flex justify-between text-xs mb-1.5 text-white/80"><span>Progression</span><span className="font-bold">{m.progress}%</span></div><Progress value={m.progress} color="#fff" /></div>
            <div className="flex gap-2">
              {next && <Link to={`/app/chapitre/${next.id}`} className="btn bg-white text-night-900 hover:bg-sky2-100 flex-1"><Play className="w-4 h-4" />Commencer la révision</Link>}
            </div>
            <div className="flex gap-2"><Link to={`/app/quiz?module=${m.id}`} className="btn bg-white/15 text-white hover:bg-white/25 flex-1 !py-2"><ListChecks className="w-4 h-4" />QCM</Link><Link to={`/app/flashcards?module=${m.id}`} className="btn bg-white/15 text-white hover:bg-white/25 flex-1 !py-2"><Layers className="w-4 h-4" />Cartes</Link></div>
          </div>
        </div>
      </div>
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-3">
          <h2 className="font-bold text-lg">Chapitres</h2>
          {m.chapter_list.map((c: any, i: number) => c.status === 'missing' ? (
            <div key={c.id} className="card p-4 border-dashed border-amber-400/60 bg-amber-500/5"><div className="flex gap-3"><AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" /><div><div className="font-bold text-sm">{c.title}</div><p className="text-sm text-muted mt-1">{c.note || c.summary}</p></div></div></div>
          ) : (
            <Link key={c.id} to={`/app/chapitre/${c.id}`} className="card p-4 flex gap-4 items-center hover:shadow-pop hover:-translate-y-0.5 transition">
              <div className={`w-10 h-10 rounded-xl grid place-items-center font-display font-extrabold shrink-0 ${c.done ? 'bg-emerald-500/15 text-emerald-600' : 'bg-soft text-brand'}`}>{c.done ? <Check className="w-5 h-5" /> : i + 1}</div>
              <div className="min-w-0 flex-1"><div className="font-semibold leading-snug">{c.title}</div><div className="text-xs text-muted mt-0.5 line-clamp-1">{c.summary}</div>
                <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2 text-[11px] text-muted"><span className="flex items-center gap-1"><Clock className="w-3 h-3" />~{c.minutes} min</span><span>{c.questions} QCM</span><span>{c.cards} cartes</span>{c.success != null && <span className="font-semibold">Réussite {c.success}%</span>}</div></div>
              {c.status !== 'published' && <span className="chip bg-amber-500/10 text-amber-600">{c.status === 'draft' ? 'Brouillon' : c.status}</span>}
            </Link>))}
          {m.missing?.length > 0 && <div className="card p-4 border-dashed border-amber-400/60 bg-amber-500/5 text-sm"><div className="font-bold flex items-center gap-2 mb-2"><AlertTriangle className="w-4 h-4 text-amber-500" />Supports non fournis</div><ul className="list-disc pl-5 text-muted space-y-1">{m.missing.map((x: string) => <li key={x}>{x}</li>)}</ul><p className="mt-2 text-xs text-muted">Ces parties ne sont pas inventées. Importez le support correspondant dans « Mes documents » pour qu'il soit exploitable.</p></div>}
        </div>
        <div className="space-y-5">
          <div className="card p-5"><h3 className="font-bold flex items-center gap-2 mb-3"><Target className="w-4 h-4 text-brand" />Objectifs d'apprentissage</h3><ul className="space-y-2 text-sm">{m.objectives.map((o: string) => <li key={o} className="flex gap-2"><Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />{o}</li>)}</ul></div>
          <div className="card p-5"><h3 className="font-bold flex items-center gap-2 mb-3"><FileText className="w-4 h-4 text-brand" />Documents sources</h3><ul className="space-y-2 text-sm">{m.docs.map((d: any) => <li key={d.name} className="flex gap-2 items-start"><FileText className="w-4 h-4 text-muted mt-0.5 shrink-0" /><span className="break-all">{d.name}</span></li>)}</ul><div className="mt-3"><OriginBadge origin="course" /></div></div>
          <div className="card p-5 text-sm"><div className="flex justify-between py-1"><span className="text-muted">Temps passé</span><b>{fmtMin(Math.round(m.seconds / 60))}</b></div><div className="flex justify-between py-1"><span className="text-muted">Questions</span><b>{m.questions}</b></div><div className="flex justify-between py-1"><span className="text-muted">Flashcards</span><b>{m.cards}</b></div></div>
        </div>
      </div>
    </div>)
}
