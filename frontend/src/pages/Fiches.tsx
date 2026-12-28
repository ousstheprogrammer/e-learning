import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { api, ApiError } from '../lib/api'
import { useAsync, Loading, PageHeader, Field, Icon, Spinner, AiNotConfigured, useToast, SrcChip } from '../components/ui'
import { Sparkles, Copy, Printer, Send } from 'lucide-react'

const KINDS: [string, string, string][] = [
  ['fiche', 'Fiche de révision', 'NotebookText'], ['summary', 'Résumé structuré', 'AlignLeft'], ['definitions', 'Définitions', 'BookA'], ['concepts', 'Concepts clés', 'Lightbulb'],
  ['exam_questions', "Questions d'examen probables", 'HelpCircle'], ['qcm', 'QCM avec explications', 'ListChecks'], ['flashcards', 'Flashcards', 'Layers'], ['open', 'Questions ouvertes', 'MessageSquareText'],
  ['exercises', "Exercices d'application", 'PenLine'], ['mock_exam', 'Examen blanc', 'Timer']]
const NEEDS_AI = ['exam_questions', 'qcm', 'flashcards', 'open', 'exercises', 'mock_exam']

const L = ({ items }: { items: any[] }) => <ul className="space-y-1.5">{items.map((x, i) => <li key={i} className="flex gap-2.5 text-[15px]"><span className="w-1.5 h-1.5 rounded-full bg-violet2-500 mt-2.5 shrink-0" />{typeof x === 'string' ? x : x.term ? <span><b>{x.term}</b> : {x.def}{x.page && <span className="text-muted"> ({x.page})</span>}</span> : x.concept ? <span><b>{x.concept}</b> — {x.why}</span> : JSON.stringify(x)}</li>)}</ul>
const Blk = ({ t, children }: any) => <div className="mb-5"><h3 className="font-bold text-brand text-sm uppercase tracking-wide mb-2">{t}</h3>{children}</div>

function Result({ r }: { r: any }) {
  const c = r.content || {}
  return <>
    {c.title && <h2 className="text-xl font-extrabold mb-4">{c.title}</h2>}
    {c.key_points && <Blk t="Points clés"><L items={c.key_points} /></Blk>}
    {c.points && <Blk t="Points essentiels (extraits du cours)"><L items={c.points} /></Blk>}
    {c.sections && c.sections.map((s: any, i: number) => <Blk key={i} t={s.heading}><L items={s.points || []} /></Blk>)}
    {c.definitions && <Blk t="Définitions"><L items={c.definitions} /></Blk>}
    {c.concepts && <Blk t="Concepts à retenir"><L items={c.concepts} /></Blk>}
    {c.to_memorize && <Blk t="À mémoriser absolument"><L items={c.to_memorize} /></Blk>}
    {c.questions && <Blk t={r.kind === 'exam_questions' ? "Questions d'examen probables" : 'Questions'}><ol className="space-y-3 list-decimal pl-5">{c.questions.map((q: any, i: number) => typeof q === 'string' ? <li key={i} className="text-[15px]">{q}</li> : (
      <li key={i} className="text-[15px]"><div className="font-medium">{q.prompt}</div>
        {q.options && <ul className="mt-1.5 space-y-1">{q.options.map((o: string, k: number) => <li key={k} className="text-sm text-muted pl-1">{String.fromCharCode(65 + k)}. {o}</li>)}</ul>}
        <details className="mt-1.5"><summary className="text-xs font-semibold text-brand cursor-pointer">Voir la réponse</summary><div className="mt-1 text-sm rounded-lg bg-soft p-2.5">
          {q.options && q.answer !== undefined && <div className="font-semibold mb-1">Réponse : {Array.isArray(q.answer) ? q.answer.map((a: number) => q.options[a]).join(' ; ') : typeof q.answer === 'number' ? q.options[q.answer] : String(q.answer)}</div>}
          {q.model_answer && <div>{q.model_answer}</div>}{q.explanation && <div className="text-muted">{q.explanation}</div>}{q.src && <div className="mt-1"><SrcChip src={q.src} /></div>}</div></details></li>))}</ol></Blk>}
    {c.cards && <Blk t="Flashcards"><div className="grid sm:grid-cols-2 gap-3">{c.cards.map((k: any, i: number) => <div key={i} className="rounded-xl border border-line p-3 text-sm"><div className="font-semibold">{k.front}</div><div className="text-muted mt-1 pt-1 border-t border-line">{k.back}</div>{k.src && <div className="mt-1.5"><SrcChip src={k.src} /></div>}</div>)}</div></Blk>}
    {c.exercises && <Blk t="Exercices"><ol className="space-y-3 list-decimal pl-5">{c.exercises.map((e: any, i: number) => <li key={i} className="text-[15px]">{e.statement}<details className="mt-1"><summary className="text-xs font-semibold text-brand cursor-pointer">Solution</summary><div className="text-sm rounded-lg bg-soft p-2.5 mt-1">{e.solution}</div></details></li>)}</ol></Blk>}
  </>
}

export default function Fiches() {
  const [sp] = useSearchParams(); const toast = useToast()
  const { data: mods } = useAsync<any[]>(() => api('/modules'))
  const { data: docs } = useAsync<any[]>(() => api('/documents'))
  const { data: ai } = useAsync<any>(() => api('/ai/status'))
  const [type, setType] = useState<'chapter' | 'document'>(sp.get('doc') ? 'document' : 'chapter')
  const [module, setModule] = useState(''); const [chapter, setChapter] = useState(sp.get('chapter') || ''); const [doc, setDoc] = useState(sp.get('doc') || '')
  const [chapters, setChapters] = useState<any[]>([]); const [kind, setKind] = useState('fiche'); const [n, setN] = useState(10)
  const [busy, setBusy] = useState(false); const [res, setRes] = useState<any>(null); const [err, setErr] = useState<ApiError | null>(null)
  const [target, setTarget] = useState('')
  useEffect(() => { const c = sp.get('chapter'); if (c && mods) { const m = mods.find(m => c.startsWith(m.id + '-') || c.startsWith(m.id.slice(0, 2))); api(`/chapters/${c}`).then(x => setModule(x.module.id)).catch(() => m && setModule(m.id)) } }, [mods])
  useEffect(() => { if (!module && mods?.length && !sp.get('chapter')) setModule(mods[0].id) }, [mods])
  useEffect(() => { if (!module) return; api(`/modules/${module}`).then(m => { const l = m.chapter_list.filter((c: any) => c.status !== 'missing'); setChapters(l); if (!l.find((c: any) => c.id === chapter)) setChapter(l[0]?.id || '') }).catch(() => {}) }, [module])
  const go = async () => {
    setBusy(true); setErr(null); setRes(null)
    try { const r = await api('/ai/generate', { body: { source_type: type, source_id: type === 'chapter' ? chapter : doc, kind, n } }); setRes(r); setTarget(type === 'chapter' ? chapter : chapters[0]?.id || '') }
    catch (e: any) { setErr(e) } finally { setBusy(false) }
  }
  const submit = async () => { try { const r = await api(`/ai/generated/${res.id}?chapter_id=${target}`, { method: 'POST' }); toast(`${r.submitted} élément(s) envoyé(s) pour validation par un administrateur`) } catch (e: any) { toast(e.message, 'err') } }
  const readyDocs = (docs || []).filter(d => d.status === 'ready')
  const canGo = type === 'chapter' ? !!chapter : !!doc
  return (
    <>
      <PageHeader title="Générateur de fiches" sub="Fiches, définitions, QCM, flashcards, examens : générés uniquement à partir de vos cours, avec leurs références." />
      <div className="grid lg:grid-cols-[340px_1fr] gap-6 items-start">
        <div className="card p-5 space-y-4 lg:sticky lg:top-20">
          <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-soft">{(['chapter', 'document'] as const).map(t => <button key={t} onClick={() => setType(t)} className={`py-2 rounded-lg text-sm font-semibold ${type === t ? 'bg-card shadow-soft' : 'text-muted'}`}>{t === 'chapter' ? 'Un chapitre' : 'Mon document'}</button>)}</div>
          {type === 'chapter' ? <>
            <Field label="Module"><select className="input" value={module} onChange={e => setModule(e.target.value)}>{mods?.map(m => <option key={m.id} value={m.id}>{m.title}</option>)}</select></Field>
            <Field label="Chapitre"><select className="input" value={chapter} onChange={e => setChapter(e.target.value)}>{chapters.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}</select></Field></> :
            <Field label="Document importé" hint={readyDocs.length ? undefined : "Aucun document prêt. Importez-en un dans « Mes documents »."}><select className="input" value={doc} onChange={e => setDoc(e.target.value)}><option value="">Choisir…</option>{readyDocs.map(d => <option key={d.id} value={d.id}>{d.title}</option>)}</select></Field>}
          <Field label="Contenu à générer"><div className="grid gap-1.5">{KINDS.map(([k, l, ic]) => <button key={k} onClick={() => setKind(k)} className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-semibold text-left border transition ${kind === k ? 'border-violet2-500 bg-violet2-500/10 text-brand' : 'border-line hover:bg-soft'}`}><Icon name={ic} className="w-4 h-4" />{l}{NEEDS_AI.includes(k) && !ai?.configured && <span className="ml-auto chip bg-amber-500/10 text-amber-600">IA</span>}</button>)}</div></Field>
          {['qcm', 'flashcards', 'open', 'exercises', 'exam_questions', 'mock_exam'].includes(kind) && <Field label={`Quantité : ${n}`}><input type="range" min={3} max={30} value={n} onChange={e => setN(+e.target.value)} className="w-full accent-violet2-500" /></Field>}
          <button className="btn-primary w-full" disabled={!canGo || busy} onClick={go}>{busy ? <Spinner className="w-4 h-4 text-white" /> : <Sparkles className="w-4 h-4" />}{busy ? 'Génération…' : 'Générer'}</button>
        </div>
        <div>
          {!res && !err && !busy && <div className="card p-8 text-center text-muted"><Icon name="NotebookText" className="w-10 h-10 mx-auto mb-3 text-brand" /><p className="font-semibold text-main mb-1">Choisissez une source et un type de contenu</p><p className="text-sm max-w-md mx-auto">Sans service IA, EduSmart propose une <b>fiche extractive</b> : des phrases reprises telles quelles de votre cours, sans rien ajouter.</p>{ai && !ai.configured && <div className="mt-5 text-left max-w-lg mx-auto"><AiNotConfigured missing={ai.missing} setup={ai.setup} /></div>}</div>}
          {busy && <Loading label="Lecture du cours et génération…" />}
          {err && (err.detail?.code === 'ai_not_configured' ? <div className="space-y-3"><div className="card p-5 text-sm">{err.detail.message}</div><AiNotConfigured missing={err.detail.missing} setup={ai?.setup} /></div> : <div className="card p-5 text-sm text-rose-600 dark:text-rose-300">{err.message}</div>)}
          {res && <div className="card p-6 animate-up">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5 pb-4 border-b border-line">
              <div className="flex items-center gap-2 flex-wrap"><span className="text-sm text-muted">Source :</span><b className="text-sm">{res.title}</b>{res.mode === 'ai' ? <span className="chip bg-violet2-500/10 text-violet2-600"><Sparkles className="w-3 h-3" />Généré par IA — à vérifier</span> : <span className="chip bg-emerald-500/10 text-emerald-700 dark:text-emerald-300">Extractif · sans IA</span>}</div>
              <div className="flex gap-2 print:hidden"><button className="btn-soft !py-1.5" onClick={() => { navigator.clipboard.writeText(document.getElementById('gen-out')!.innerText); toast('Copié') }}><Copy className="w-4 h-4" />Copier</button><button className="btn-soft !py-1.5" onClick={() => window.print()}><Printer className="w-4 h-4" />Imprimer</button></div></div>
            <div id="gen-out"><Result r={res} /></div>
            {res.mode === 'ai' && (res.kind === 'qcm' || res.kind === 'flashcards') && <div className="mt-4 pt-4 border-t border-line flex flex-wrap items-end gap-3 print:hidden"><Field label="Proposer au chapitre"><select className="input" value={target} onChange={e => setTarget(e.target.value)}>{chapters.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}</select></Field><button className="btn-primary" onClick={submit}><Send className="w-4 h-4" />Envoyer pour validation</button><p className="text-xs text-muted w-full">Un administrateur relira chaque élément avant publication.</p></div>}
          </div>}
        </div>
      </div>
    </>)
}
