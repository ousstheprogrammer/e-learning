import { Link } from 'react-router-dom'
import { api, fmtMin } from '../lib/api'
import { useAsync, Loading, ErrorBox, PageHeader, Progress, Ring, Stat, Empty } from '../components/ui'
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, BarChart, Bar, RadarChart, PolarGrid, PolarAngleAxis, Radar, Cell } from 'recharts'
import { Lightbulb, TrendingUp, TrendingDown } from 'lucide-react'

const tip = { contentStyle: { background: 'rgb(var(--card))', border: '1px solid rgb(var(--line))', borderRadius: 12, fontSize: 12, color: 'rgb(var(--text))' }, cursor: { fill: 'rgb(var(--soft))' } }
const axis = { tick: { fontSize: 11, fill: 'rgb(var(--muted))' }, tickLine: false, axisLine: false } as const
const Chart = ({ title, sub, children, h = 260 }: any) => <div className="card p-5"><h3 className="font-bold">{title}</h3>{sub && <p className="text-xs text-muted mb-3">{sub}</p>}<div style={{ height: h }} className="mt-3">{children}</div></div>
const col = (v: number | null) => v == null ? '#94a3b8' : v >= 80 ? '#10b981' : v >= 60 ? '#f59e0b' : '#f43f5e'

export default function Stats() {
  const { data: a, error, loading, reload } = useAsync<any>(() => api('/analytics'))
  const { data: c } = useAsync<any>(() => api('/cards/stats'))
  if (loading) return <Loading />
  if (error || !a) return <ErrorBox msg={error || ''} retry={reload} />
  const none = a.timeline.length === 0
  const radar = a.modules.map((m: any) => ({ m: m.short, Maîtrise: m.mastery ?? 0, Progression: m.progress }))
  return (
    <>
      <PageHeader title="Statistiques" sub="Votre progression réelle, calculée à partir de vos quiz, examens et flashcards." />
      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-3 mb-6">
        <div className="card p-4 flex items-center gap-4"><Ring value={a.mastery_global} size={72} stroke={8} /><div><div className="text-xs text-muted font-medium">Maîtrise globale</div><div className="text-sm text-muted">Taux de réussite aux questions</div></div></div>
        <Stat icon="Clock" label="Temps (14 derniers jours)" value={fmtMin(a.daily_minutes.reduce((s: number, d: any) => s + d.minutes, 0))} />
        <Stat icon="ListChecks" label="Sessions de test" value={a.timeline.length} tone="amber" />
        <Stat icon="Brain" label="Rétention flashcards" value={c?.retention == null ? '—' : `${c.retention}%`} sub={c ? `${c.mastered} maîtrisées / ${c.total}` : ''} tone="green" />
      </div>
      {a.recommendations.length > 0 && <div className="card p-5 mb-6 bg-gradient-to-br from-amber-500/5 to-violet2-500/5"><h3 className="font-bold flex items-center gap-2 mb-3"><Lightbulb className="w-5 h-5 text-amber-500" />Recommandations</h3><ul className="grid md:grid-cols-2 gap-2.5">{a.recommendations.map((r: any, i: number) => <li key={i}><Link to={r.chapter_id ? `/app/chapitre/${r.chapter_id}` : '/app/quiz'} className="block text-sm p-3 rounded-xl bg-card border border-line hover:border-violet2-400 transition">{r.text}</Link></li>)}</ul></div>}
      <div className="grid lg:grid-cols-2 gap-5 mb-5">
        <Chart title="Évolution des scores" sub="Résultat de chaque quiz / examen, et moyenne mobile">{none ? <Empty icon="LineChart" title="Pas encore de données" text="Faites un quiz pour voir votre courbe." /> :
          <ResponsiveContainer><LineChart data={a.timeline}><CartesianGrid stroke="rgb(var(--line))" strokeDasharray="3 3" vertical={false} /><XAxis dataKey="date" {...axis} /><YAxis domain={[0, 100]} unit="%" {...axis} /><Tooltip {...tip} formatter={(v: any) => `${v}%`} /><Line type="monotone" dataKey="pct" name="Score" stroke="#7c5cff" strokeWidth={3} dot={{ r: 4, fill: '#7c5cff' }} /><Line type="monotone" dataKey="avg" name="Moyenne" stroke="#3b8bff" strokeWidth={2} strokeDasharray="5 4" dot={false} /></LineChart></ResponsiveContainer>}</Chart>
        <Chart title="Temps d'étude quotidien" sub="Minutes par jour"><ResponsiveContainer><BarChart data={a.daily_minutes}><CartesianGrid stroke="rgb(var(--line))" strokeDasharray="3 3" vertical={false} /><XAxis dataKey="day" {...axis} /><YAxis {...axis} /><Tooltip {...tip} formatter={(v: any) => `${v} min`} /><Bar dataKey="minutes" name="Minutes" radius={[6, 6, 0, 0]} fill="#3b8bff" /></BarChart></ResponsiveContainer></Chart>
      </div>
      <div className="grid lg:grid-cols-2 gap-5 mb-5">
        <Chart title="Maîtrise par module" sub="Progression de lecture et réussite aux questions"><ResponsiveContainer><RadarChart data={radar} outerRadius="72%"><PolarGrid stroke="rgb(var(--line))" /><PolarAngleAxis dataKey="m" tick={{ fontSize: 11, fill: 'rgb(var(--muted))' }} /><Radar name="Maîtrise" dataKey="Maîtrise" stroke="#7c5cff" fill="#7c5cff" fillOpacity={.35} /><Radar name="Progression" dataKey="Progression" stroke="#3b8bff" fill="#3b8bff" fillOpacity={.2} /><Tooltip {...tip} /></RadarChart></ResponsiveContainer></Chart>
        <Chart title="Réussite par chapitre" sub="Uniquement les chapitres déjà testés" h={Math.max(260, a.chapters.filter((x: any) => x.success != null).length * 30 + 40)}>{a.chapters.some((x: any) => x.success != null) ?
          <ResponsiveContainer><BarChart data={a.chapters.filter((x: any) => x.success != null).sort((p: any, q: any) => p.success - q.success)} layout="vertical" margin={{ left: 10 }}><CartesianGrid stroke="rgb(var(--line))" strokeDasharray="3 3" horizontal={false} /><XAxis type="number" domain={[0, 100]} unit="%" {...axis} /><YAxis type="category" dataKey="title" width={150} {...axis} tickFormatter={(t: string) => t.length > 24 ? t.slice(0, 23) + '…' : t} /><Tooltip {...tip} formatter={(v: any) => `${v}%`} /><Bar dataKey="success" name="Réussite" radius={[0, 6, 6, 0]}>{a.chapters.filter((x: any) => x.success != null).sort((p: any, q: any) => p.success - q.success).map((x: any) => <Cell key={x.id} fill={col(x.success)} />)}</Bar></BarChart></ResponsiveContainer> : <Empty icon="BarChart3" title="Pas encore de données" />}</Chart>
      </div>
      <div className="grid lg:grid-cols-2 gap-5 mb-5">
        <div className="card p-5"><h3 className="font-bold flex items-center gap-2 mb-3 text-emerald-600 dark:text-emerald-300"><TrendingUp className="w-5 h-5" />Points forts</h3>{a.strengths.length ? <ul className="space-y-3">{a.strengths.map((s: any) => <li key={s.id}><Link to={`/app/chapitre/${s.id}`} className="block"><div className="flex justify-between text-sm mb-1"><span className="font-medium truncate pr-3">{s.title}</span><b>{s.success}%</b></div><Progress value={s.success} color="#10b981" /></Link></li>)}</ul> : <p className="text-sm text-muted">Répondez à quelques questions pour identifier vos points forts.</p>}</div>
        <div className="card p-5"><h3 className="font-bold flex items-center gap-2 mb-3 text-rose-600 dark:text-rose-300"><TrendingDown className="w-5 h-5" />À retravailler</h3>{a.weaknesses.length ? <ul className="space-y-3">{a.weaknesses.map((s: any) => <li key={s.id}><Link to={`/app/chapitre/${s.id}`} className="block"><div className="flex justify-between text-sm mb-1"><span className="font-medium truncate pr-3">{s.title}</span><b>{s.success}%</b></div><Progress value={s.success} color="#f43f5e" /></Link></li>)}</ul> : <p className="text-sm text-muted">Aucun point faible détecté pour l'instant.</p>}</div>
      </div>
      <div className="card p-5"><h3 className="font-bold mb-4">Progression par module</h3><div className="grid md:grid-cols-2 gap-5">{a.modules.map((m: any) => <div key={m.id}><div className="flex justify-between text-sm mb-1.5"><span className="font-semibold">{m.title}</span><span className="text-muted">{m.done}/{m.chapters} chap. · {fmtMin(m.minutes)}</span></div><Progress value={m.progress} color={m.color} /></div>)}</div></div>
    </>)
}
