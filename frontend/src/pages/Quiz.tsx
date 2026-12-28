import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import clsx from 'clsx'
import { api, fmtDate, fmtMin } from '../lib/api'
import { useAsync, Loading, PageHeader, Field, Icon, Spinner, Progress, Ring, OriginBadge, SrcChip, DiffChip, Tabs, Empty, useToast, diffLabel } from '../components/ui'
import { Check, X, Flag, ChevronLeft, ChevronRight, Clock, RotateCcw, Trophy, AlertTriangle, Eye, Play, Crown } from 'lucide-react'

type Q = any
const TYPES: Record<string, string> = { single: 'Choix unique', multi: 'Choix multiple', tf: 'Vrai / Faux', fill: 'Texte à compléter', match: 'Association', open: 'Question ouverte' }
const shuffleArr = <T,>(a: T[]) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]] } return b }
const clock = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`

// ======================= Question =======================
function QuestionView({ q, value, onChange, locked, check }: { q: Q; value: any; onChange: (v: any) => void; locked: boolean; check?: any }) {
  const perm = useMemo(() => (Array.isArray(q.options) && (q.type === 'single' || q.type === 'multi') ? shuffleArr(q.options.map((_: any, i: number) => i)) : q.options?.map?.((_: any, i: number) => i)), [q.id])
  const correctIdx: number[] | null = null
  void correctIdx
  const ok = check?.correct
  if (q.type === 'single' || q.type === 'multi') {
    const sel: number[] = q.type === 'single' ? (value == null ? [] : [value]) : value || []
    const toggle = (i: number) => { if (locked) return; if (q.type === 'single') onChange(i); else onChange(sel.includes(i) ? sel.filter(x => x !== i) : [...sel, i]) }
    return <div className="space-y-2.5">{q.type === 'multi' && <p className="text-xs font-semibold text-violet2-500">Plusieurs réponses possibles</p>}{perm.map((i: number, k: number) => (
      <button key={i} type="button" onClick={() => toggle(i)} aria-pressed={sel.includes(i)} className={clsx('w-full text-left flex items-start gap-3 rounded-xl border-2 px-4 py-3 transition', sel.includes(i) ? 'border-violet2-500 bg-violet2-500/10' : 'border-line hover:border-violet2-300 hover:bg-soft', locked && 'cursor-default')}>
        <span className={clsx('w-6 h-6 shrink-0 grid place-items-center text-xs font-bold border-2 mt-px', q.type === 'single' ? 'rounded-full' : 'rounded-md', sel.includes(i) ? 'bg-violet2-500 border-violet2-500 text-white' : 'border-line text-muted')}>{sel.includes(i) ? <Check className="w-3.5 h-3.5" /> : String.fromCharCode(65 + k)}</span>
        <span className="text-[15px]">{q.options[i]}</span></button>))}</div>
  }
  if (q.type === 'tf') return <div className="grid grid-cols-2 gap-3">{[true, false].map(v => (
    <button key={String(v)} type="button" onClick={() => !locked && onChange(v)} aria-pressed={value === v} className={clsx('rounded-xl border-2 py-5 font-bold text-lg transition', value === v ? 'border-violet2-500 bg-violet2-500/10 text-brand' : 'border-line hover:bg-soft')}>{v ? 'Vrai' : 'Faux'}</button>))}</div>
  if (q.type === 'fill') return <input className="input !text-base !py-3" placeholder="Votre réponse…" value={value || ''} disabled={locked} onChange={e => onChange(e.target.value)} autoFocus aria-label="Réponse" />
  if (q.type === 'match') {
    const pairs: [string, string][] = value || []; const get = (l: string) => pairs.find(p => p[0] === l)?.[1] || ''
    const set = (l: string, r: string) => onChange([...pairs.filter(p => p[0] !== l), [l, r]])
    return <div className="space-y-2.5">{q.options.left.map((l: string) => (
      <div key={l} className="grid sm:grid-cols-[1fr_1.2fr] gap-2 items-center rounded-xl border border-line p-3"><span className="font-semibold text-sm">{l}</span>
        <select className="input" value={get(l)} disabled={locked} onChange={e => set(l, e.target.value)} aria-label={`Associer ${l}`}><option value="">— choisir —</option>{q.options.right.map((r: string) => <option key={r} value={r}>{r}</option>)}</select></div>))}</div>
  }
  if (q.type === 'open') return <div className="space-y-3">
    <textarea className="input min-h-[120px]" placeholder="Rédigez votre réponse, puis comparez-la au corrigé…" value={value?.text || ''} disabled={locked} onChange={e => onChange({ text: e.target.value, self: value?.self ?? false })} />
    {check && <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/30 p-3.5 text-sm"><div className="font-bold text-emerald-700 dark:text-emerald-300 mb-1">Réponse attendue</div><div className="whitespace-pre-line">{typeof check.answer === 'string' ? check.answer : JSON.stringify(check.answer)}</div></div>}
    {check && <div><p className="text-xs text-muted mb-2">Auto-évaluation : votre réponse couvre-t-elle l'essentiel ?</p><div className="flex gap-2">
      <button type="button" className={clsx('btn flex-1', value?.self === true ? 'bg-emerald-500 text-white' : 'btn-soft')} onClick={() => onChange({ text: value?.text || '', self: true })}><Check className="w-4 h-4" />Oui</button>
      <button type="button" className={clsx('btn flex-1', value?.self === false && value?.rated ? 'bg-rose-500 text-white' : 'btn-soft')} onClick={() => onChange({ text: value?.text || '', self: false, rated: true })}><X className="w-4 h-4" />Pas tout à fait</button></div></div>}
  </div>
  return <p className="text-sm text-muted">Type de question non pris en charge.</p>
}

const answered = (q: Q, v: any) => v != null && v !== '' && !(Array.isArray(v) && v.length === 0) && !(q.type === 'open' && !v.rated && !v.self && !v.text) && !(q.type === 'match' && v.filter((p: any) => p[1]).length < 1)

// ======================= Runner =======================
function Runner({ questions, immediate, limitS, onFinish, label }: { questions: Q[]; immediate: boolean; limitS: number; onFinish: (ans: Record<number, any>, dur: number) => void; label: string }) {
  const [i, setI] = useState(0); const [ans, setAns] = useState<Record<number, any>>({}); const [checks, setChecks] = useState<Record<number, any>>({}); const [flag, setFlag] = useState<Set<number>>(new Set())
  const [busy, setBusy] = useState(false); const [left, setLeft] = useState(limitS); const start = useRef(Date.now()); const done = useRef(false); const [confirm, setConfirm] = useState(false)
  const q = questions[i]; const chk = checks[q.id]; const locked = immediate && !!chk && q.type !== 'open'
  const finish = () => { if (done.current) return; done.current = true; onFinish(ans, Math.round((Date.now() - start.current) / 1000)) }
  useEffect(() => { if (!limitS) return; const t = setInterval(() => setLeft(l => l - 1), 1000); return () => clearInterval(t) }, [limitS])
  useEffect(() => { if (limitS && left <= 0) finish() }, [left])
  useEffect(() => { const b = (e: BeforeUnloadEvent) => { if (!done.current) { e.preventDefault() } }; window.addEventListener('beforeunload', b); return () => window.removeEventListener('beforeunload', b) }, [])
  const verify = async () => { setBusy(true); try { const r = await api('/quiz/check', { body: { question_id: q.id, answer: ans[q.id] ?? null } }); setChecks(c => ({ ...c, [q.id]: r })) } finally { setBusy(false) } }
  const nAns = questions.filter(x => answered(x, ans[x.id])).length
  const canCheck = answered(q, ans[q.id]) || q.type === 'open'
  return (
    <div className="grid lg:grid-cols-[1fr_250px] gap-5">
      <div className="space-y-4">
        <div className="card p-4 flex items-center gap-4"><div className="min-w-0 flex-1"><div className="flex justify-between text-xs text-muted mb-1.5"><span className="font-semibold truncate">{label}</span><span>Question {i + 1} / {questions.length}</span></div><Progress value={100 * (i + 1) / questions.length} /></div>
          {limitS > 0 && <div className={clsx('flex items-center gap-1.5 font-display font-extrabold text-lg tabular-nums px-3 py-1.5 rounded-xl', left < 60 ? 'bg-rose-500/10 text-rose-500 animate-pulse' : 'bg-soft')}><Clock className="w-4 h-4" />{clock(Math.max(0, left))}</div>}</div>
        <div className="card p-5 sm:p-7 animate-up" key={q.id}>
          <div className="flex flex-wrap items-center gap-2 mb-4"><span className="chip bg-soft text-muted">{TYPES[q.type]}</span><DiffChip d={q.difficulty} /><OriginBadge origin={q.origin} validated={q.validated} /></div>
          <h2 className="text-lg sm:text-xl font-bold leading-snug mb-5">{q.prompt}</h2>
          {q.image && <img src={q.image} alt="" className="max-h-72 rounded-xl border border-line mb-5" />}
          <QuestionView q={q} value={ans[q.id]} onChange={v => setAns(a => ({ ...a, [q.id]: v }))} locked={locked} check={chk} />
          {chk && q.type !== 'open' && <div className={clsx('mt-5 rounded-xl p-4 text-sm border', chk.correct ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-rose-500/10 border-rose-500/30')}>
            <div className={clsx('font-bold flex items-center gap-2 mb-1', chk.correct ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-600 dark:text-rose-300')}>{chk.correct ? <><Check className="w-4 h-4" />Bonne réponse</> : <><X className="w-4 h-4" />Réponse incorrecte</>}</div>
            {!chk.correct && <div className="mb-1.5"><b>Réponse attendue :</b> {Array.isArray(chk.answer) ? chk.answer.join(' ; ') : String(chk.answer)}</div>}
            <div className="text-muted">{chk.explanation}</div>{chk.src && <div className="mt-2"><SrcChip src={chk.src} /></div>}</div>}
          {!chk && q.type === 'open' && <button type="button" className="btn-soft mt-4" disabled={busy} onClick={verify}><Eye className="w-4 h-4" />Afficher le corrigé</button>}
          {chk && q.type === 'open' && chk.explanation && <div className="mt-4 text-sm text-muted">{chk.explanation}{chk.src && <div className="mt-2"><SrcChip src={chk.src} /></div>}</div>}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button className="btn-soft" disabled={i === 0} onClick={() => setI(i - 1)}><ChevronLeft className="w-4 h-4" />Précédent</button>
          <div className="flex gap-2">
            <button className={clsx('btn-ghost', flag.has(q.id) && '!text-amber-500')} onClick={() => setFlag(f => { const n = new Set(f); n.has(q.id) ? n.delete(q.id) : n.add(q.id); return n })}><Flag className="w-4 h-4" />{flag.has(q.id) ? 'Marquée' : 'Marquer'}</button>
            {immediate && !chk && q.type !== 'open' && <button className="btn-primary" disabled={!canCheck || busy} onClick={verify}>{busy ? <Spinner className="w-4 h-4 text-white" /> : <Check className="w-4 h-4" />}Valider</button>}
          </div>
          {i < questions.length - 1 ? <button className="btn-primary" onClick={() => setI(i + 1)}>Suivant<ChevronRight className="w-4 h-4" /></button> : <button className="btn bg-emerald-600 text-white hover:bg-emerald-500" onClick={() => setConfirm(true)}><Trophy className="w-4 h-4" />Terminer</button>}
        </div>
      </div>
      <aside className="card p-4 h-fit lg:sticky lg:top-20"><div className="text-xs font-bold text-muted uppercase tracking-wide mb-3">Navigation · {nAns}/{questions.length}</div>
        <div className="grid grid-cols-6 lg:grid-cols-5 gap-1.5">{questions.map((x, k) => (
          <button key={x.id} onClick={() => setI(k)} aria-label={`Question ${k + 1}`} className={clsx('aspect-square rounded-lg text-xs font-bold relative border-2 transition', k === i ? 'border-violet2-500 text-brand' : 'border-transparent', answered(x, ans[x.id]) ? (immediate && checks[x.id] ? (checks[x.id].correct ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300' : 'bg-rose-500/20 text-rose-600') : 'bg-violet2-500/20') : 'bg-soft text-muted')}>{k + 1}{flag.has(x.id) && <Flag className="w-2.5 h-2.5 absolute -top-1 -right-1 text-amber-500 fill-amber-500" />}</button>))}</div>
        <button className="btn-soft w-full mt-4 !text-xs" onClick={() => setConfirm(true)}>Terminer maintenant</button></aside>
      {confirm && <div className="fixed inset-0 z-50 grid place-items-center p-4 bg-night-950/60 backdrop-blur-sm"><div className="card p-6 max-w-sm w-full animate-pop"><h3 className="font-bold text-lg mb-2">Terminer et corriger ?</h3>
        <p className="text-sm text-muted mb-5">{nAns < questions.length ? <><b className="text-amber-500">{questions.length - nAns} question(s) sans réponse</b> compteront comme fausses.</> : 'Toutes les questions ont une réponse.'}{flag.size > 0 && ` ${flag.size} marquée(s) à revoir.`}</p>
        <div className="flex gap-2"><button className="btn-soft flex-1" onClick={() => setConfirm(false)}>Continuer</button><button className="btn-primary flex-1" onClick={finish}>Terminer</button></div></div></div>}
    </div>)
}

// ======================= Results =======================
function Results({ r, onRetry, onBack, mode }: { r: any; onRetry: () => void; onBack: () => void; mode: string }) {
  const [filter, setFilter] = useState<'all' | 'wrong'>('wrong')
  const list = r.details.filter((d: any) => filter === 'all' || !d.correct)
  const tone = r.pct >= 80 ? '#10b981' : r.pct >= 60 ? '#f59e0b' : '#f43f5e'
  return (
    <div className="space-y-6 animate-up">
      <div className="card p-6 sm:p-8 flex flex-wrap items-center gap-8">
        <Ring value={r.pct} size={140} stroke={13} color={tone} label={<div><div className="text-3xl">{r.pct}%</div><div className="text-[11px] text-muted font-semibold">{r.score}/{r.total}</div></div>} />
        <div className="flex-1 min-w-[220px]"><h2 className="text-2xl font-extrabold mb-1">{r.pct >= 80 ? 'Excellent travail !' : r.pct >= 60 ? 'Bon résultat, continuez' : 'Il reste du travail, et c\'est précieux de le savoir'}</h2>
          <p className="text-muted text-sm mb-4">{mode === 'quiz' ? 'Quiz' : mode === 'final' ? 'Examen final' : 'Examen blanc'} · Note indicative <b className="text-main">{r.note20}/20</b> · Durée {clock(r.duration_s)}</p>
          <div className="flex flex-wrap gap-2"><button className="btn-primary" onClick={onRetry}><RotateCcw className="w-4 h-4" />Recommencer</button><button className="btn-soft" onClick={onBack}>Nouvelle configuration</button></div></div></div>
      <div className="grid md:grid-cols-2 gap-5">
        <div className="card p-5"><h3 className="font-bold mb-4">Résultats par chapitre</h3><div className="space-y-3.5">{r.chapters.map((c: any) => (
          <div key={c.chapter_id}><div className="flex justify-between text-sm mb-1"><Link to={`/app/chapitre/${c.chapter_id}`} className="font-medium hover:text-brand truncate pr-3">{c.title}</Link><span className="font-bold shrink-0">{c.correct}/{c.total}</span></div><Progress value={c.pct} color={c.level === 'mastered' ? '#10b981' : c.level === 'medium' ? '#f59e0b' : '#f43f5e'} /></div>))}</div>
          <div className="flex gap-4 mt-4 text-xs text-muted"><span className="flex items-center gap-1.5"><i className="w-2.5 h-2.5 rounded-full bg-emerald-500" />Maîtrisé ≥ 80%</span><span className="flex items-center gap-1.5"><i className="w-2.5 h-2.5 rounded-full bg-amber-500" />À consolider</span><span className="flex items-center gap-1.5"><i className="w-2.5 h-2.5 rounded-full bg-rose-500" />À reprendre</span></div></div>
        <div className="card p-5"><h3 className="font-bold mb-3 flex items-center gap-2"><AlertTriangle className="w-4 h-4 text-amber-500" />Programme de révision</h3>
          {r.program.length === 0 ? <p className="text-sm text-muted">Aucun chapitre faible, vous maîtrisez cette sélection.</p> : <ul className="space-y-2.5">{r.program.map((p: any, i: number) => <li key={p.chapter_id}><Link to={`/app/chapitre/${p.chapter_id}`} className="flex gap-3 p-3 rounded-xl bg-soft hover:bg-line/60 transition"><span className="w-6 h-6 rounded-full bg-card grid place-items-center text-xs font-bold text-brand shrink-0">{i + 1}</span><span className="text-sm"><b>{p.title}</b><br /><span className="text-muted">{p.advice}</span></span></Link></li>)}</ul>}
          {r.mastered.length > 0 && <div className="mt-4 pt-4 border-t border-line text-sm"><div className="font-semibold text-emerald-600 dark:text-emerald-300 mb-1.5">Chapitres maîtrisés</div>{r.mastered.map((c: any) => <span key={c.chapter_id} className="chip bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 mr-1.5 mb-1.5">{c.title}</span>)}</div>}</div></div>
      <div><div className="flex items-center justify-between mb-3"><h3 className="font-bold text-lg">Correction détaillée</h3><Tabs value={filter} onChange={setFilter} items={[{ id: 'wrong', label: `Erreurs (${r.details.filter((d: any) => !d.correct).length})` }, { id: 'all', label: 'Tout' }]} /></div>
        {list.length === 0 ? <div className="card"><Empty icon="PartyPopper" title="Aucune erreur !" text="Toutes vos réponses sont correctes." /></div> : <div className="space-y-3">{list.map((d: any) => (
          <div key={d.question_id} className={clsx('card p-4 border-l-4', d.correct ? 'border-l-emerald-500' : 'border-l-rose-500')}>
            <div className="flex gap-2 items-start"><div className={clsx('w-6 h-6 rounded-full grid place-items-center shrink-0 mt-0.5', d.correct ? 'bg-emerald-500 text-white' : 'bg-rose-500 text-white')}>{d.correct ? <Check className="w-3.5 h-3.5" /> : <X className="w-3.5 h-3.5" />}</div><div className="font-semibold">{d.prompt}</div></div>
            <div className="ml-8 mt-2 text-sm space-y-1.5"><div><span className="text-muted">Bonne réponse : </span><b>{Array.isArray(d.answer) ? d.answer.join(' ; ') : String(d.answer)}</b></div>
              {!d.answered && <div className="text-amber-600">Sans réponse</div>}<div className="text-muted">{d.explanation}</div><div className="flex gap-2 flex-wrap pt-1"><SrcChip src={d.src} /><OriginBadge origin={d.origin} /></div></div></div>))}</div>}</div>
    </div>)
}

// ======================= Setup + Page =======================
function History({ mode }: { mode: 'quiz' | 'exam' }) {
  const { data, loading } = useAsync<any[]>(() => api('/quiz/attempts'))
  if (loading) return <Loading />
  const rows = (data || []).filter(a => mode === 'quiz' ? a.mode === 'quiz' : a.mode !== 'quiz')
  if (!rows.length) return <div className="card"><Empty icon="History" title="Aucune tentative" text="Vos résultats apparaîtront ici après votre première session." /></div>
  return <div className="card overflow-x-auto"><table className="w-full text-sm"><thead className="bg-soft text-left text-xs text-muted uppercase"><tr><th className="p-3">Date</th><th className="p-3">Module</th><th className="p-3">Type</th><th className="p-3">Score</th><th className="p-3 min-w-[120px]">Résultat</th><th className="p-3">Durée</th></tr></thead>
    <tbody>{rows.map(a => <tr key={a.id} className="border-t border-line"><td className="p-3 whitespace-nowrap">{fmtDate(a.at + 'Z')}</td><td className="p-3">{a.module || 'Tous'}</td><td className="p-3">{a.mode === 'final' ? 'Examen final' : a.mode === 'exam' ? 'Examen blanc' : 'Quiz'} · {diffLabel[a.difficulty]}</td><td className="p-3 font-bold">{a.score}/{a.total}</td><td className="p-3"><Progress value={a.pct} color={a.pct >= 80 ? '#10b981' : a.pct >= 60 ? '#f59e0b' : '#f43f5e'} /></td><td className="p-3 whitespace-nowrap">{fmtMin(Math.max(1, Math.round(a.duration_s / 60)))}</td></tr>)}</tbody></table></div>
}

function Session({ mode }: { mode: 'quiz' | 'exam' }) {
  const [sp] = useSearchParams(); const toast = useToast()
  const { data: mods } = useAsync<any[]>(() => api('/modules'))
  const [phase, setPhase] = useState<'setup' | 'run' | 'result'>('setup'); const [tab, setTab] = useState<'new' | 'hist'>('new')
  const [module, setModule] = useState(sp.get('module') || ''); const [chapters, setChapters] = useState<any[]>([]); const [sel, setSel] = useState<string[]>(sp.get('chapter') ? [sp.get('chapter')!] : [])
  const [n, setN] = useState(mode === 'quiz' ? 10 : 30); const [diff, setDiff] = useState('mixed'); const [types, setTypes] = useState<string[]>([])
  const [minutes, setMinutes] = useState(mode === 'quiz' ? 0 : 40); const [immediate, setImmediate] = useState(mode === 'quiz'); const [final, setFinal] = useState(false)
  const [qs, setQs] = useState<Q[]>([]); const [res, setRes] = useState<any>(null); const [busy, setBusy] = useState(false); const [avail, setAvail] = useState<number | null>(null)
  useEffect(() => { if (!module && mods?.length && mode === 'quiz') setModule(mods[0].id) }, [mods])
  useEffect(() => { if (!module) { setChapters([]); return } api(`/modules/${module}`).then(m => setChapters(m.chapter_list.filter((c: any) => c.status !== 'missing' && c.questions > 0))).catch(() => {}) }, [module])
  useEffect(() => { if (final) { setModule(''); setSel([]); setN(60); setMinutes(90); setImmediate(false); setDiff('mixed') } }, [final])
  const params = () => { const p = new URLSearchParams({ n: String(n), difficulty: diff }); if (module) p.set('module', module); if (sel.length) p.set('chapters', sel.join(',')); if (types.length) p.set('types', types.join(',')); return p }
  useEffect(() => { const p = params(); p.set('n', '1'); api(`/quiz/questions?${p}`).then(r => setAvail(r.available)).catch(() => setAvail(null)) }, [module, sel, diff, types])
  const smode = mode === 'quiz' ? 'quiz' : final ? 'final' : 'exam'
  const start = async () => {
    setBusy(true)
    try { const r = await api(`/quiz/questions?${params()}`); if (!r.questions.length) { toast('Aucune question disponible pour cette sélection', 'err'); return }
      if (r.questions.length < n) toast(`Seulement ${r.questions.length} question(s) disponible(s) pour cette sélection`); setQs(r.questions); setPhase('run') }
    catch (e: any) { toast(e.message, 'err') } finally { setBusy(false) }
  }
  const finish = async (ans: Record<number, any>, dur: number) => {
    try { const r = await api('/quiz/submit', { body: { mode: smode, module_id: module || null, chapter_ids: sel, difficulty: diff, duration_s: dur, limit_s: minutes ? minutes * 60 : null, answers: qs.map(q => ({ question_id: q.id, answer: q.type === 'open' ? (ans[q.id] ? { self: !!ans[q.id].self, text: ans[q.id].text } : null) : ans[q.id] ?? null })) } }); setRes(r); setPhase('result') }
    catch (e: any) { toast(e.message, 'err') }
  }
  if (phase === 'run') return <Runner questions={qs} immediate={immediate && mode === 'quiz'} limitS={minutes * 60} onFinish={finish} label={mode === 'quiz' ? 'Quiz' : final ? 'Examen final' : 'Examen blanc'} />
  if (phase === 'result') return <Results r={res} mode={smode} onRetry={start} onBack={() => setPhase('setup')} />
  const modTitle = mods?.find(m => m.id === module)?.title
  return (
    <>
      <PageHeader title={mode === 'quiz' ? 'QCM & Quiz' : 'Examens blancs'} sub={mode === 'quiz' ? "Entraînez-vous par chapitre, avec correction immédiate ou en fin de séance." : "Conditions réelles : chrono, correction à la fin, analyse des points faibles."} actions={<Tabs value={tab} onChange={setTab} items={[{ id: 'new', label: 'Nouvelle session', icon: 'Play' }, { id: 'hist', label: 'Historique', icon: 'History' }]} />} />
      {tab === 'hist' ? <History mode={mode} /> : (
        <div className="grid lg:grid-cols-[1fr_320px] gap-6 items-start">
          <div className="card p-5 sm:p-6 space-y-5">
            {mode === 'exam' && <button type="button" onClick={() => setFinal(f => !f)} className={clsx('w-full flex items-center gap-4 rounded-2xl border-2 p-4 text-left transition', final ? 'border-violet2-500 bg-gradient-to-br from-night-700/10 to-violet2-500/15' : 'border-line hover:bg-soft')}><div className="w-11 h-11 rounded-xl bg-gradient-to-br from-night-700 to-violet2-500 grid place-items-center text-white"><Crown className="w-5 h-5" /></div><div className="flex-1"><div className="font-bold">Mode « Examen final »</div><div className="text-sm text-muted">Tous les modules, 60 questions, 90 min, correction à la fin.</div></div><div className={clsx('w-11 h-6 rounded-full p-0.5 transition', final ? 'bg-violet2-500' : 'bg-line')}><div className={clsx('w-5 h-5 rounded-full bg-white transition', final && 'translate-x-5')} /></div></button>}
            {!final && <>
              <Field label="Module"><select className="input" value={module} onChange={e => { setModule(e.target.value); setSel([]) }}>{mode === 'exam' && <option value="">Tous les modules</option>}{mods?.map(m => <option key={m.id} value={m.id}>{m.title}</option>)}</select></Field>
              {chapters.length > 0 && <Field label={`Chapitres ${sel.length ? `(${sel.length})` : '(tous)'}`}><div className="flex flex-wrap gap-2">{chapters.map(c => <button key={c.id} type="button" onClick={() => setSel(s => s.includes(c.id) ? s.filter(x => x !== c.id) : [...s, c.id])} className={clsx('px-3 py-1.5 rounded-full text-xs font-semibold border transition', sel.includes(c.id) ? 'bg-violet2-500 border-violet2-500 text-white' : 'border-line hover:bg-soft')}>{c.title} <span className="opacity-60">· {c.questions}</span></button>)}</div></Field>}
            </>}
            <div className="grid sm:grid-cols-2 gap-5">
              <Field label={`Nombre de questions : ${n}`}><input type="range" min={5} max={mode === 'quiz' ? 40 : 100} step={5} value={n} onChange={e => setN(+e.target.value)} className="w-full accent-violet2-500" /></Field>
              <Field label="Difficulté"><div className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-soft">{['mixed', 'easy', 'medium', 'hard'].map(d => <button key={d} type="button" onClick={() => setDiff(d)} className={clsx('py-1.5 rounded-lg text-xs font-semibold', diff === d ? 'bg-card shadow-soft' : 'text-muted')}>{diffLabel[d]}</button>)}</div></Field>
            </div>
            {mode === 'quiz' && <Field label="Types de questions (aucun = tous)"><div className="flex flex-wrap gap-2">{Object.entries(TYPES).map(([k, l]) => <button key={k} type="button" onClick={() => setTypes(t => t.includes(k) ? t.filter(x => x !== k) : [...t, k])} className={clsx('px-3 py-1.5 rounded-full text-xs font-semibold border transition', types.includes(k) ? 'bg-violet2-500 border-violet2-500 text-white' : 'border-line hover:bg-soft')}>{l}</button>)}</div></Field>}
            <div className="grid sm:grid-cols-2 gap-5">
              <Field label={mode === 'quiz' ? 'Minuteur (0 = sans limite)' : 'Durée (minutes)'}><div className="flex items-center gap-2"><input type="number" className="input" min={mode === 'quiz' ? 0 : 5} max={300} value={minutes} onChange={e => setMinutes(Math.max(0, +e.target.value))} /><span className="text-sm text-muted">min</span></div></Field>
              {mode === 'quiz' && <Field label="Correction"><div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-soft">{[[true, 'Immédiate'], [false, 'En fin de quiz']].map(([v, l]) => <button key={String(v)} type="button" onClick={() => setImmediate(v as boolean)} className={clsx('py-2 rounded-lg text-sm font-semibold', immediate === v ? 'bg-card shadow-soft' : 'text-muted')}>{l as string}</button>)}</div></Field>}
            </div>
          </div>
          <div className="card p-5 lg:sticky lg:top-20 space-y-4"><h3 className="font-bold">Récapitulatif</h3>
            <dl className="text-sm space-y-2"><div className="flex justify-between gap-3"><dt className="text-muted">Portée</dt><dd className="font-semibold text-right">{final ? 'Tous les modules' : modTitle || 'Tous les modules'}{sel.length ? ` · ${sel.length} chap.` : ''}</dd></div><div className="flex justify-between"><dt className="text-muted">Questions</dt><dd className="font-semibold">{avail !== null ? Math.min(n, avail) : n}{avail !== null && avail < n && <span className="text-amber-500"> (max {avail})</span>}</dd></div><div className="flex justify-between"><dt className="text-muted">Durée</dt><dd className="font-semibold">{minutes ? `${minutes} min` : 'Illimitée'}</dd></div><div className="flex justify-between"><dt className="text-muted">Correction</dt><dd className="font-semibold">{immediate && mode === 'quiz' ? 'Immédiate' : 'En fin de session'}</dd></div></dl>
            <button className="btn-primary w-full !py-3" disabled={busy || avail === 0} onClick={start}>{busy ? <Spinner className="w-4 h-4 text-white" /> : <Play className="w-4 h-4" />}Démarrer</button>
            {avail === 0 && <p className="text-xs text-amber-600">Aucune question pour cette sélection.</p>}
            <p className="text-[11px] text-muted leading-relaxed">Les questions « dérivées du cours » sont rédigées à partir d'un passage cité ; elles restent à valider par l'enseignant ou un administrateur.</p></div>
        </div>)}
    </>)
}
export const QuizPage = () => <Session mode="quiz" />
export const ExamsPage = () => <Session mode="exam" />
