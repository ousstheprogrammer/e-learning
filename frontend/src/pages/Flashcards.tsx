import { useEffect, useState, useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'
import clsx from 'clsx'
import { api } from '../lib/api'
import { useAsync, Loading, PageHeader, Field, Progress, Spinner, SrcChip, Stat, Empty, useToast } from '../components/ui'
import { Play, RotateCw, Shuffle, Flame, Sparkles, PartyPopper } from 'lucide-react'

const GRADES = [[0, 'À revoir', 'bg-rose-500', '1'], [1, 'Difficile', 'bg-amber-500', '2'], [2, 'Bien', 'bg-sky2-500', '3'], [3, 'Facile', 'bg-emerald-500', '4']] as const
const MODES = [['due', 'À réviser', 'Clock'], ['new', 'Nouvelles', 'Sparkles'], ['hard', 'Difficiles', 'Flame'], ['random', 'Aléatoire', 'Shuffle'], ['all', 'Toutes', 'Layers']] as const
const CAT: Record<string, [string, string]> = { new: ['À apprendre', 'bg-soft text-muted'], learning: ['En cours', 'bg-amber-500/15 text-amber-600 dark:text-amber-300'], mastered: ['Maîtrisé', 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300'] }

export default function Flashcards() {
  const [sp] = useSearchParams(); const toast = useToast()
  const [module, setModule] = useState(sp.get('module') || ''); const [chapter, setChapter] = useState(sp.get('chapter') || ''); const [mode, setMode] = useState('due')
  const { data: mods } = useAsync<any[]>(() => api('/modules'))
  const { data: st, reload: reloadStats, loading } = useAsync<any>(() => api(`/cards/stats${module ? `?module=${module}` : ''}`), [module])
  const [chs, setChs] = useState<any[]>([])
  const [deck, setDeck] = useState<any[] | null>(null); const [i, setI] = useState(0); const [flip, setFlip] = useState(false); const [t0, setT0] = useState(0); const [busy, setBusy] = useState(false); const [hint, setHint] = useState(''); const [done, setDone] = useState(0)
  useEffect(() => { if (!module) { setChs([]); return } api(`/modules/${module}`).then(m => setChs(m.chapter_list.filter((c: any) => c.status !== 'missing' && c.cards > 0))).catch(() => {}) }, [module])
  const start = async () => {
    setBusy(true)
    try { const q = new URLSearchParams({ mode, limit: '30' }); if (module) q.set('module', module); if (chapter) q.set('chapter', chapter)
      const r = await api(`/cards?${q}`); if (!r.cards.length) { toast('Aucune carte pour ce filtre. Essayez « Toutes ».', 'err'); return }
      setDeck(r.cards); setI(0); setFlip(false); setDone(0); setT0(Date.now()) } catch (e: any) { toast(e.message, 'err') } finally { setBusy(false) }
  }
  const finish = useCallback(async (count: number) => { if (count) await api(`/cards/session?count=${count}&seconds=${Math.round((Date.now() - t0) / 1000)}`, { method: 'POST' }).catch(() => {}); reloadStats() }, [t0])
  const grade = async (g: number) => {
    if (!deck || busy) return; const c = deck[i]; setBusy(true)
    try { const r = await api(`/cards/${c.id}/review`, { body: { grade: g } }); setHint(g === 0 ? 'Revue dans quelques minutes' : `Prochaine révision dans ${r.interval} j`)
      const nd = done + 1; setDone(nd); setFlip(false)
      if (i + 1 >= deck.length) { await finish(nd); setDeck(null); setI(-1) } else setI(i + 1) } catch (e: any) { toast(e.message, 'err') } finally { setBusy(false) }
  }
  useEffect(() => {
    if (!deck) return
    const k = (e: KeyboardEvent) => { if ((e.target as HTMLElement).tagName === 'SELECT') return; if (e.code === 'Space') { e.preventDefault(); setFlip(f => !f) } if (flip && ['1', '2', '3', '4'].includes(e.key)) grade(+e.key - 1) }
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k)
  })
  const quit = async () => { await finish(done); setDeck(null); setI(0) }

  if (deck) {
    const c = deck[i]; const [cl, cc] = CAT[c.category]
    return (
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center gap-4 mb-5"><div className="flex-1"><div className="flex justify-between text-xs text-muted mb-1.5"><span className="font-semibold">{c.chapter}</span><span>{i + 1} / {deck.length}</span></div><Progress value={100 * i / deck.length} /></div><button className="btn-ghost !py-1.5" onClick={quit}>Quitter</button></div>
        <div className="[perspective:1400px]"><button onClick={() => setFlip(f => !f)} aria-label="Retourner la carte" className="block w-full h-[340px] sm:h-[380px] relative transition-transform duration-500 [transform-style:preserve-3d]" style={{ transform: flip ? 'rotateY(180deg)' : 'none' }}>
          <div className="absolute inset-0 card [backface-visibility:hidden] p-8 flex flex-col items-center justify-center text-center bg-gradient-to-br from-card to-soft"><span className={clsx('chip absolute top-4 left-4', cc)}>{cl}</span><div className="text-[11px] font-bold uppercase tracking-widest text-brand mb-4">Question</div><div className="text-xl sm:text-2xl font-bold leading-snug">{c.front}</div><div className="absolute bottom-4 text-xs text-muted flex items-center gap-1.5"><RotateCw className="w-3.5 h-3.5" />Cliquer ou Espace pour retourner</div></div>
          <div className="absolute inset-0 card [backface-visibility:hidden] [transform:rotateY(180deg)] p-8 flex flex-col items-center justify-center text-center bg-gradient-to-br from-night-800 to-violet2-600 text-white border-0"><div className="text-[11px] font-bold uppercase tracking-widest text-sky2-200 mb-4">Réponse</div><div className="text-lg sm:text-xl font-semibold leading-relaxed overflow-auto max-h-[250px]">{c.back}</div>{c.src && <div className="absolute bottom-4"><span className="chip bg-white/15 text-white">{c.src}</span></div>}</div>
        </button></div>
        <div className={clsx('grid grid-cols-4 gap-2.5 mt-5 transition', flip ? 'opacity-100' : 'opacity-30 pointer-events-none')}>{GRADES.map(([g, l, col, k]) => <button key={g} disabled={busy || !flip} onClick={() => grade(g)} className={clsx('btn text-white !flex-col !gap-0.5 !py-3', col, 'hover:brightness-110')}>{l}<span className="text-[10px] opacity-70 font-medium">touche {k}</span></button>)}</div>
        {hint && <p className="text-center text-xs text-muted mt-3">{hint}</p>}
      </div>)
  }
  return (
    <>
      <PageHeader title="Flashcards" sub="Répétition espacée (SM-2) : chaque carte revient juste avant que vous l'oubliiez." />
      {i === -1 && <div className="card p-6 mb-6 text-center animate-up"><PartyPopper className="w-10 h-10 text-violet2-500 mx-auto mb-2" /><h2 className="font-bold text-xl">Session terminée : {done} carte(s) révisée(s)</h2><p className="text-sm text-muted">Beau travail. Revenez demain pour les prochaines révisions.</p></div>}
      {loading ? <Loading /> : st && <>
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3 mb-6">
          <Stat icon="Layers" label="Total" value={st.total} /><Stat icon="Sparkles" label="À apprendre" value={st.new} tone="amber" /><Stat icon="Loader" label="En cours" value={st.learning} tone="brand" /><Stat icon="BadgeCheck" label="Maîtrisées" value={st.mastered} tone="green" /><Stat icon="Flame" label="Difficiles" value={st.hard} tone="rose" /><Stat icon="Brain" label="Rétention" value={st.retention == null ? '—' : `${st.retention}%`} tone="green" />
        </div>
        <div className="grid lg:grid-cols-[1fr_340px] gap-6 items-start">
          <div className="card p-5 space-y-3"><h3 className="font-bold">Progression par chapitre</h3>{st.by_chapter.map((c: any) => <div key={c.chapter_id}><div className="flex justify-between text-sm mb-1"><span className="truncate pr-3">{c.title}</span><span className="text-muted shrink-0">{c.mastered}/{c.total}</span></div><Progress value={100 * c.mastered / c.total} /></div>)}{st.by_chapter.length === 0 && <Empty icon="Layers" title="Aucune carte" />}</div>
          <div className="card p-5 space-y-4 lg:sticky lg:top-20"><h3 className="font-bold">Nouvelle session</h3>
            <Field label="Module"><select className="input" value={module} onChange={e => { setModule(e.target.value); setChapter('') }}><option value="">Tous les modules</option>{mods?.map(m => <option key={m.id} value={m.id}>{m.title}</option>)}</select></Field>
            {chs.length > 0 && <Field label="Chapitre"><select className="input" value={chapter} onChange={e => setChapter(e.target.value)}><option value="">Tous</option>{chs.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}</select></Field>}
            <Field label="Cartes à étudier"><div className="grid grid-cols-2 gap-1.5">{MODES.map(([k, l]) => <button key={k} onClick={() => setMode(k)} className={clsx('px-3 py-2 rounded-xl text-sm font-semibold border transition', mode === k ? 'border-violet2-500 bg-violet2-500/10 text-brand' : 'border-line hover:bg-soft')}>{l}{k === 'due' && ` (${st.due})`}</button>)}</div></Field>
            <button className="btn-primary w-full" onClick={start} disabled={busy}>{busy ? <Spinner className="w-4 h-4 text-white" /> : <Play className="w-4 h-4" />}Commencer</button>
            <p className="text-[11px] text-muted">Évaluez honnêtement : « À revoir » ramène la carte dans 10 min ; « Facile » espace fortement la prochaine révision.</p></div>
        </div></>}
    </>)
}
