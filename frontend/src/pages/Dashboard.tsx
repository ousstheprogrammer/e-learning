import { Link } from 'react-router-dom'
import { api, fmtMin, ago } from '../lib/api'
import { useAuth } from '../lib/auth'
import { useAsync, Loading, ErrorBox, Icon, Progress, Ring, Stat, Empty, CountUp } from '../components/ui'
import { VideoModal, Res } from '../components/Resources'
import { useState } from 'react'
import { ArrowRight, Play, Flame, CalendarClock, Lightbulb, History, Target, CheckCircle2 } from 'lucide-react'
import { ModuleCard } from './Modules'

const KIND: Record<string, string> = { quiz: 'ListChecks', exam: 'Timer', final: 'Trophy', cards: 'Layers', read: 'BookOpen', generate: 'Sparkles', tutor: 'Bot' }

export default function Dashboard() {
  const { user } = useAuth()
  const { data: d, error, loading, reload } = useAsync<any>(() => api('/dashboard'))
  const { data: rs } = useAsync<{ resources: Res[] }>(() => api('/resources?limit=4'))
  const [play, setPlay] = useState<Res | null>(null)
  const st = (i: number) => ({ animationDelay: `${i * 80}ms` })
  if (loading) return <Loading />
  if (error || !d) return <ErrorBox msg={error || 'Erreur'} retry={reload} />
  const goalPct = Math.min(100, Math.round(100 * d.minutes_today / d.goal_min))
  const h = new Date().getHours()
  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-night-900 via-night-700 to-violet2-600 text-white p-6 sm:p-8 animate-up">
        <div className="absolute inset-0 hero-grid opacity-50" /><div className="absolute -right-20 -top-20 w-72 h-72 rounded-full bg-sky2-400/30 blur-3xl animate-float" /><div className="absolute -left-16 -bottom-24 w-72 h-72 rounded-full bg-violet2-400/30 blur-3xl animate-float-slow" />
        <div className="relative flex flex-wrap items-center justify-between gap-6">
          <div className="max-w-xl"><p className="text-sky2-200 text-sm font-semibold mb-1">{h < 18 ? 'Bonjour' : 'Bonsoir'} 👋</p>
            <h1 className="text-3xl sm:text-4xl font-extrabold mb-2">{user?.name.split(' ')[0]}, on révise ?</h1>
            <p className="text-sky2-100/85 mb-5 text-sm sm:text-base">{d.continue ? <>Reprenez là où vous vous êtes arrêté·e : <b>{d.continue.title}</b>.</> : 'Choisissez un module pour commencer votre première session.'}</p>
            <Link to={d.continue ? `/app/chapitre/${d.continue.chapter_id}` : '/app/modules'} className="btn bg-white text-night-900 hover:bg-sky2-100 !px-5 !py-3 relative overflow-hidden animate-glow"><Play className="w-4 h-4" />Continuer mes révisions<span className="absolute inset-y-0 w-10 bg-gradient-to-r from-transparent via-violet2-300/50 to-transparent animate-shine pointer-events-none" /></Link></div>
          <div className="flex items-center gap-5 bg-white/10 backdrop-blur rounded-2xl p-4 border border-white/15">
            <Ring value={goalPct} size={92} color="#8cc3ff" label={<span className="text-lg text-white"><CountUp to={goalPct} suffix="%" /></span>} />
            <div><div className="flex items-center gap-1.5 text-sm font-bold"><Target className="w-4 h-4 text-sky2-300" />Objectif du jour</div><div className="text-sky2-100/85 text-sm">{fmtMin(d.minutes_today)} / {fmtMin(d.goal_min)}</div>
              {goalPct >= 100 && <div className="text-emerald-300 text-xs font-semibold flex items-center gap-1 mt-1"><Flame className="w-3.5 h-3.5 animate-wiggle" />Objectif atteint !</div>}</div></div>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3">
        {[
          <Stat icon="Library" label="Modules" value={<CountUp to={d.modules_count} />} />,
          <Stat icon="TrendingUp" label="Progression" value={<CountUp to={d.progress} suffix="%" />} tone="green" />,
          <Stat icon="BookCheck" label="Chapitres lus" value={<><CountUp to={d.chapters_done} />/{d.chapters_total}</>} />,
          <Stat icon="ListChecks" label="Quiz réalisés" value={<CountUp to={d.quizzes} />} tone="amber" />,
          <Stat icon="Trophy" label="Moy. examens" value={d.exams_count ? <CountUp to={d.avg_exam} suffix="%" /> : '—'} sub={`${d.exams_count} examen(s)`} tone="rose" />,
          <Stat icon="Clock" label="Temps total" value={<CountUp to={d.minutes_total} format={fmtMin} />} />,
        ].map((x, i) => <div key={i} className="animate-up" style={st(i + 2)}>{x}</div>)}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <section className="card p-5 animate-up" style={st(8)}>
            <div className="flex items-center justify-between mb-4"><h2 className="font-bold flex items-center gap-2"><Lightbulb className="w-5 h-5 text-amber-500" />Recommandations intelligentes</h2></div>
            {d.recommendations.length === 0 ? <p className="text-sm text-muted">Faites un premier quiz : les recommandations apparaîtront selon vos résultats.</p> :
              <ul className="space-y-2.5">{d.recommendations.map((r: any, i: number) => (
                <li key={i}><Link to={r.chapter_id ? `/app/chapitre/${r.chapter_id}` : '/app/quiz'} className="flex items-start gap-3 p-3 rounded-xl bg-soft hover:bg-line/60 transition group">
                  <div className="w-8 h-8 rounded-lg bg-card grid place-items-center text-brand shrink-0"><Icon name={r.kind === 'weak' ? 'TriangleAlert' : r.kind === 'cards' ? 'Layers' : 'Lightbulb'} className="w-4 h-4" /></div>
                  <span className="text-sm flex-1">{r.text}</span><ArrowRight className="w-4 h-4 text-muted group-hover:translate-x-1 transition mt-1" /></Link></li>))}</ul>}
          </section>
          <section className="card p-5 animate-up" style={st(9)}>
            <div className="flex items-center justify-between mb-4"><h2 className="font-bold flex items-center gap-2"><Icon name="CirclePlay" className="w-5 h-5 text-rose-500" />Ressources pour réviser</h2><Link to="/app/ressources" className="text-sm text-brand font-semibold">Tout voir</Link></div>
            {rs && rs.resources.length > 0 ? <ul className="grid sm:grid-cols-2 gap-3">{rs.resources.map((r, i) => (
              <li key={r.id} className="animate-up" style={st(10 + i)}><button onClick={() => (r.kind === 'video' && r.yt_id ? setPlay(r) : window.open(r.url, '_blank', 'noopener,noreferrer'))} className="w-full flex gap-3 p-2.5 rounded-xl bg-soft hover:bg-line/60 transition text-left group">
                <div className="w-24 h-16 rounded-lg overflow-hidden bg-card shrink-0 relative grid place-items-center text-brand">{r.thumb ? <><img src={r.thumb} alt="" loading="lazy" className="w-full h-full object-cover" /><span className="absolute inset-0 grid place-items-center bg-night-950/20 group-hover:bg-night-950/40 transition"><Play className="w-5 h-5 text-white fill-white" /></span></> : <Icon name={r.kind === 'pdf' ? 'FileText' : 'Link2'} className="w-6 h-6" />}</div>
                <div className="min-w-0"><div className="text-sm font-semibold leading-snug line-clamp-2">{r.title}</div><div className="text-xs text-muted truncate mt-0.5">{r.source || 'Source externe'}</div></div></button></li>))}</ul>
              : <p className="text-sm text-muted">Pas encore de ressources. <Link to="/app/ressources" className="text-brand font-semibold">Ajoutez une vidéo YouTube ou un lien</Link> pour réviser autrement.</p>}
          </section>
          <section>
            <div className="flex items-center justify-between mb-3"><h2 className="font-bold">Mes modules</h2><Link to="/app/modules" className="text-sm text-brand font-semibold">Tout voir</Link></div>
            <div className="grid sm:grid-cols-2 gap-4">{d.modules.map((m: any, i: number) => <div key={m.id} className="animate-up" style={st(11 + i)}><ModuleCard m={m} /></div>)}</div>
          </section>
        </div>
        <div className="space-y-6">
          <section className="card p-5 animate-up" style={st(8)}>
            <h2 className="font-bold flex items-center gap-2 mb-3"><CalendarClock className="w-5 h-5 text-rose-500" />Examens à venir</h2>
            {d.exams.length === 0 ? <div className="text-sm text-muted">Aucun examen planifié. <Link className="text-brand font-semibold" to="/app/planning">Ajouter une date</Link></div> :
              <ul className="space-y-3">{d.exams.map((e: any) => (
                <li key={e.id} className="flex items-center gap-3"><div className={`w-14 h-14 rounded-xl grid place-items-center text-center shrink-0 ${e.days <= 7 ? 'bg-rose-500/10 text-rose-600 dark:text-rose-300 animate-pulse' : 'bg-soft text-brand'}`}><div><div className="font-display font-extrabold text-xl leading-none"><CountUp to={Math.max(0, e.days)} /></div><div className="text-[10px] font-semibold">jours</div></div></div>
                  <div className="min-w-0"><div className="font-semibold text-sm truncate">{e.title}</div><div className="text-xs text-muted">{new Date(e.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })}</div></div></li>))}</ul>}
          </section>
          <section className="card p-5 animate-up" style={st(9)}>
            <h2 className="font-bold flex items-center gap-2 mb-3"><CheckCircle2 className="w-5 h-5 text-emerald-500" />Au programme aujourd'hui</h2>
            {d.today_plan.length === 0 ? <div className="text-sm text-muted">Rien de prévu. <Link className="text-brand font-semibold" to="/app/planning">Générer un planning</Link></div> :
              <ul className="space-y-2">{d.today_plan.map((p: any) => <li key={p.id}><Link to={p.chapter_id ? `/app/chapitre/${p.chapter_id}` : '/app/planning'} className="flex items-center gap-2.5 text-sm p-2 rounded-lg hover:bg-soft">
                <span className={`w-2 h-2 rounded-full ${p.done ? 'bg-emerald-500' : 'bg-violet2-500'}`} /><span className={`flex-1 ${p.done ? 'line-through text-muted' : ''}`}>{p.title}</span><span className="text-xs text-muted">{p.minutes} min</span></Link></li>)}</ul>}
          </section>
          <section className="card p-5 animate-up" style={st(10)}>
            <h2 className="font-bold flex items-center gap-2 mb-3"><History className="w-5 h-5 text-sky2-500" />Activité récente</h2>
            {d.activities.length === 0 ? <Empty icon="Activity" title="Pas encore d'activité" /> :
              <ul className="space-y-3">{d.activities.map((a: any, i: number) => <li key={i} className="flex gap-3 text-sm"><div className="w-8 h-8 rounded-lg bg-soft grid place-items-center text-brand shrink-0"><Icon name={KIND[a.kind] || 'Activity'} className="w-4 h-4" /></div><div className="min-w-0"><div className="truncate">{a.label}</div><div className="text-xs text-muted">{ago(a.at)}</div></div></li>)}</ul>}
          </section>
        </div>
      </div>
      {d.cards_due > 0 && <Link to="/app/flashcards" className="card p-4 flex items-center gap-4 hover:shadow-pop transition"><div className="w-11 h-11 rounded-xl bg-violet2-500/10 grid place-items-center text-violet2-500"><Icon name="Layers" /></div><div className="flex-1"><b>{d.cards_due} flashcards</b> à réviser <span className="text-muted text-sm">— quelques minutes suffisent.</span></div><ArrowRight className="w-5 h-5 text-muted" /></Link>}
      <VideoModal r={play} onClose={() => setPlay(null)} />
    </div>
  )
}
