import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { api } from '../lib/api'
import { useAuth } from '../lib/auth'
import { useAsync, Icon, PageHeader, Spinner, AiNotConfigured, OriginBadge } from '../components/ui'
import Md from '../components/Md'
import { Send, Globe, ExternalLink, Bot, User as UserIcon, FileSearch } from 'lucide-react'

type Msg = { role: 'user' | 'assistant'; content: string; data?: any; lang?: string; error?: string }
const EX = ['Explique la différence entre mitose et méiose', 'Quelles sont les étapes de la gastrulation ?', 'Quel est le rôle du réticulum endoplasmique ?', "Définis la tolérance en MTU"]

export default function Tutor() {
  const [sp] = useSearchParams(); const { user } = useAuth()
  const { data: ai } = useAsync<any>(() => api('/ai/status'))
  const { data: mods } = useAsync<any[]>(() => api('/modules'))
  const { data: docs } = useAsync<any[]>(() => api('/documents'))
  const [module, setModule] = useState(sp.get('module') || ''); const chapter = sp.get('chapter') || ''
  const [doc, setDoc] = useState(sp.get('doc') || ''); const [lang, setLang] = useState('fr'); const [level, setLevel] = useState('normal'); const [ext, setExt] = useState(!!user?.external_on)
  const [msgs, setMsgs] = useState<Msg[]>([]); const [q, setQ] = useState(''); const [busy, setBusy] = useState(false)
  const end = useRef<HTMLDivElement>(null)
  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth' }) }, [msgs, busy])
  const send = async (text: string) => {
    if (text.trim().length < 2 || busy) return
    const hist = msgs.filter(m => !m.error).map(m => ({ role: m.role, content: m.content }))
    setMsgs(m => [...m, { role: 'user', content: text }]); setQ(''); setBusy(true)
    try {
      const r = await api('/ai/tutor', { body: { message: text, module_id: module || null, chapter_id: chapter || null, doc_id: doc ? +doc : null, lang, level, external: ext, history: hist } })
      setMsgs(m => [...m, { role: 'assistant', content: r.answer || '', data: r, lang }])
    } catch (e: any) { setMsgs(m => [...m, { role: 'assistant', content: '', error: e.message }]) } finally { setBusy(false) }
  }
  return (
    <div className="flex flex-col h-[calc(100vh-8.5rem)] lg:h-[calc(100vh-6.5rem)]">
      <PageHeader title="Tuteur IA" sub="Posez une question : la réponse s'appuie sur vos cours, avec les pages sources." />
      {ai && !ai.configured && <div className="mb-4"><div className="rounded-2xl border border-sky2-300/50 bg-sky2-400/10 p-3 text-sm flex gap-2.5"><FileSearch className="w-5 h-5 text-sky2-500 shrink-0" /><span><b>Mode recherche dans les cours.</b> Le service IA n'est pas configuré : le tuteur affiche les passages pertinents avec leurs références, sans rédiger de réponse.</span></div></div>}
      <div className="grid lg:grid-cols-[1fr_270px] gap-5 flex-1 min-h-0">
        <div className="card flex flex-col min-h-0">
          <div className="flex-1 overflow-auto p-4 sm:p-5 space-y-5">
            {msgs.length === 0 && <div className="h-full grid place-items-center text-center"><div><div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-night-700 to-violet2-500 grid place-items-center text-white mx-auto mb-4"><Bot className="w-8 h-8" /></div>
              <h2 className="text-xl font-bold mb-1">Que voulez-vous comprendre ?</h2><p className="text-sm text-muted mb-5">Réponses en français ou en arabe, niveau réglable.</p>
              <div className="flex flex-wrap gap-2 justify-center max-w-lg">{EX.map(e => <button key={e} className="btn-soft !text-xs !py-2" onClick={() => send(e)}>{e}</button>)}</div></div></div>}
            {msgs.map((m, i) => m.role === 'user' ? (
              <div key={i} className="flex gap-3 justify-end"><div className="max-w-[85%] bg-gradient-to-br from-night-700 to-violet2-500 text-white rounded-2xl rounded-tr-md px-4 py-2.5 text-sm">{m.content}</div><div className="w-8 h-8 rounded-full bg-soft grid place-items-center shrink-0"><UserIcon className="w-4 h-4" /></div></div>
            ) : (
              <div key={i} className="flex gap-3"><div className="w-8 h-8 rounded-full bg-gradient-to-br from-night-700 to-violet2-500 grid place-items-center text-white shrink-0"><Bot className="w-4 h-4" /></div>
                <div className="min-w-0 flex-1 space-y-3">
                  {m.error ? <div className="rounded-2xl bg-rose-500/10 text-rose-600 dark:text-rose-300 px-4 py-3 text-sm">{m.error}</div> : <>
                    {m.data.answer ? <div className="bg-soft rounded-2xl rounded-tl-md px-4 py-3"><Md text={m.data.answer} rtl={m.lang === 'ar'} /></div> : <div className="bg-soft rounded-2xl rounded-tl-md px-4 py-3 text-sm text-muted">{m.data.notice}</div>}
                    {m.data.sources?.length > 0 ? <div><div className="flex items-center gap-2 mb-2 text-xs font-bold text-muted uppercase tracking-wide"><OriginBadge origin="course" />Passages du cours</div><div className="space-y-2">{m.data.sources.map((s: any) => (
                      <details key={s.n} className="rounded-xl border border-line bg-card" open={!m.data.answer && s.n <= 2}><summary className="cursor-pointer px-3 py-2 text-sm font-semibold flex items-center gap-2"><span className="chip bg-violet2-500/15 text-violet2-600 dark:text-violet2-300">C{s.n}</span>{s.label}</summary><div className="px-3 pb-3 text-sm text-muted whitespace-pre-line">{s.text}</div></details>))}</div></div>
                      : <div className="text-xs text-muted">Aucun passage pertinent trouvé dans vos cours.</div>}
                    {m.data.external_on && <div className="rounded-xl border border-amber-400/40 bg-amber-500/5 p-3"><div className="flex items-center gap-2 text-xs font-bold mb-2"><OriginBadge origin="external" />Compléments hors cours (PubMed) : ne font pas partie du cours du professeur</div>
                      {m.data.external?.ok === false ? <p className="text-sm text-muted">{m.data.external.error}</p> : m.data.external?.items?.length ? <ul className="space-y-2">{m.data.external.items.map((it: any) => <li key={it.pmid} className="text-sm"><a className="font-semibold text-brand hover:underline inline-flex gap-1 items-start" href={it.url} target="_blank" rel="noreferrer noopener">{it.title}<ExternalLink className="w-3 h-3 mt-1 shrink-0" /></a><div className="text-xs text-muted">{it.authors} · {it.journal} · {it.year} · PMID {it.pmid} · consulté le {new Date(it.accessed).toLocaleDateString('fr-FR')}</div></li>)}</ul> : <p className="text-sm text-muted">Aucun article trouvé.</p>}</div>}
                  </>}
                </div></div>))}
            {busy && <div className="flex gap-3"><div className="w-8 h-8 rounded-full bg-soft grid place-items-center"><Spinner className="w-4 h-4" /></div><div className="text-sm text-muted self-center">Recherche dans vos cours…</div></div>}
            <div ref={end} />
          </div>
          <form onSubmit={e => { e.preventDefault(); send(q) }} className="border-t border-line p-3 flex gap-2">
            <input className="input" placeholder={lang === 'ar' ? 'اطرح سؤالك…' : 'Posez votre question…'} dir={lang === 'ar' ? 'rtl' : undefined} value={q} onChange={e => setQ(e.target.value)} maxLength={2000} />
            <button className="btn-primary !px-4" disabled={busy || q.trim().length < 2} aria-label="Envoyer"><Send className="w-4 h-4" /></button></form>
        </div>
        <aside className="space-y-4 overflow-auto">
          <div className="card p-4 space-y-3">
            <div><label className="label">Portée</label><select className="input" value={module} onChange={e => setModule(e.target.value)}><option value="">Tous mes cours</option>{mods?.map(m => <option key={m.id} value={m.id}>{m.title}</option>)}</select></div>
            <div><label className="label">Document importé</label><select className="input" value={doc} onChange={e => setDoc(e.target.value)}><option value="">—</option>{docs?.filter(d => d.kind === 'upload' && d.status === 'ready').map(d => <option key={d.id} value={d.id}>{d.title}</option>)}</select></div>
            <div><label className="label">Langue de réponse</label><div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-soft">{[['fr', 'Français'], ['ar', 'العربية']].map(([k, l]) => <button key={k} onClick={() => setLang(k)} className={`py-1.5 rounded-lg text-sm font-semibold ${lang === k ? 'bg-card shadow-soft' : 'text-muted'}`}>{l}</button>)}</div></div>
            <div><label className="label">Niveau d'explication</label><select className="input" value={level} onChange={e => setLevel(e.target.value)}><option value="debutant">Débutant</option><option value="simple">Simplifié</option><option value="normal">Standard</option><option value="detail">Détaillé</option></select></div>
            <label className="flex items-start gap-2.5 cursor-pointer text-sm"><input type="checkbox" className="mt-1 accent-violet2-500 w-4 h-4" checked={ext} onChange={e => setExt(e.target.checked)} /><span><b className="flex items-center gap-1"><Globe className="w-3.5 h-3.5" />Sources externes</b><span className="text-xs text-muted">PubMed. Toujours affiché à part, jamais mélangé au cours.</span></span></label>
          </div>
          {ai && !ai.configured && <AiNotConfigured missing={ai.missing} setup={ai.setup} />}
          {ai?.configured && <div className="text-xs text-muted card p-3"><Icon name="Cpu" className="w-3.5 h-3.5 inline mr-1" />{ai.provider} · {ai.model}{ai.embeddings ? ' · embeddings actifs' : ' · recherche lexicale'}</div>}
        </aside>
      </div>
    </div>)
}
