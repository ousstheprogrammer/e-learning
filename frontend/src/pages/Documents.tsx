import { useEffect, useRef, useState, DragEvent } from 'react'
import { Link } from 'react-router-dom'
import clsx from 'clsx'
import { api, fmtDate } from '../lib/api'
import { useAsync, Loading, PageHeader, Field, Icon, Spinner, useToast, Empty } from '../components/ui'
import { UploadCloud, Trash2, Search, FileText, Sparkles, Bot, AlertTriangle } from 'lucide-react'

export default function Documents() {
  const toast = useToast()
  const { data: docs, reload, loading } = useAsync<any[]>(() => api('/documents'))
  const { data: mods } = useAsync<any[]>(() => api('/modules'))
  const [title, setTitle] = useState(''); const [module, setModule] = useState(''); const [up, setUp] = useState(false); const [drag, setDrag] = useState(false)
  const [q, setQ] = useState(''); const [hits, setHits] = useState<any[] | null>(null); const [sb, setSb] = useState(false); const fi = useRef<HTMLInputElement>(null)
  useEffect(() => { if (!docs?.some(d => d.status === 'processing')) return; const t = setTimeout(reload, 2500); return () => clearTimeout(t) }, [docs])
  const upload = async (files: FileList | File[]) => {
    setUp(true)
    for (const f of Array.from(files)) {
      const fd = new FormData(); fd.append('file', f); fd.append('title', files.length === 1 ? title : ''); fd.append('module_id', module)
      try { await api('/documents', { form: fd }); toast(`« ${f.name} » importé, analyse en cours`) } catch (e: any) { toast(`${f.name} : ${e.message}`, 'err') }
    }
    setTitle(''); setUp(false); reload()
  }
  const drop = (e: DragEvent) => { e.preventDefault(); setDrag(false); if (e.dataTransfer.files.length) upload(e.dataTransfer.files) }
  const search = async (e: React.FormEvent) => { e.preventDefault(); if (q.trim().length < 2) return; setSb(true); try { setHits((await api(`/search?q=${encodeURIComponent(q)}&k=8`)).results) } catch (x: any) { toast(x.message, 'err') } finally { setSb(false) } }
  const del = async (d: any) => { if (!confirm(`Supprimer « ${d.title} » ?`)) return; try { await api(`/documents/${d.id}`, { method: 'DELETE' }); reload() } catch (e: any) { toast(e.message, 'err') } }
  const mine = docs?.filter(d => d.kind === 'upload') || [], official = docs?.filter(d => d.kind !== 'upload') || []
  return (
    <>
      <PageHeader title="Mes documents" sub="Importez vos supports (PDF, PPTX, DOCX, images, scans) : ils deviennent consultables, interrogeables et utilisables pour générer fiches et QCM." />
      <div onDragOver={e => { e.preventDefault(); setDrag(true) }} onDragLeave={() => setDrag(false)} onDrop={drop} className={clsx('card p-6 mb-6 border-2 border-dashed transition', drag ? 'border-violet2-500 bg-violet2-500/5' : 'border-line')}>
        <div className="grid md:grid-cols-[1fr_260px_260px] gap-4 items-end">
          <div className="flex items-center gap-4"><div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-sky2-400/20 to-violet2-500/25 grid place-items-center text-brand shrink-0"><UploadCloud className="w-7 h-7" /></div><div><div className="font-bold">Déposez vos fichiers ici</div><div className="text-sm text-muted">PDF, PPTX, DOCX, JPG/PNG, TXT, MD. Les scans sont lus par OCR (français, anglais, arabe).</div></div></div>
          <Field label="Titre (optionnel)"><input className="input" value={title} onChange={e => setTitle(e.target.value)} /></Field>
          <Field label="Module associé"><select className="input" value={module} onChange={e => setModule(e.target.value)}><option value="">—</option>{mods?.map(m => <option key={m.id} value={m.id}>{m.title}</option>)}</select></Field>
        </div>
        <input ref={fi} type="file" multiple hidden accept=".pdf,.pptx,.docx,.png,.jpg,.jpeg,.webp,.tiff,.txt,.md" onChange={e => e.target.files && upload(e.target.files)} />
        <button className="btn-primary mt-4" onClick={() => fi.current?.click()} disabled={up}>{up ? <Spinner className="w-4 h-4 text-white" /> : <UploadCloud className="w-4 h-4" />}Choisir des fichiers</button>
      </div>
      <form onSubmit={search} className="card p-3 mb-6 flex gap-2"><div className="relative flex-1"><Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" /><input className="input !pl-10" placeholder="Rechercher dans tous vos cours et documents (ex. mitochondrie ATP)…" value={q} onChange={e => setQ(e.target.value)} /></div><button className="btn-primary" disabled={sb}>{sb ? <Spinner className="w-4 h-4 text-white" /> : 'Rechercher'}</button></form>
      {hits && <div className="card p-5 mb-6 animate-up"><div className="flex justify-between mb-3"><h3 className="font-bold">{hits.length} passage(s) trouvé(s)</h3><button className="btn-ghost !py-1" onClick={() => setHits(null)}>Fermer</button></div>
        {hits.length === 0 ? <p className="text-sm text-muted">Rien ne correspond dans vos documents.</p> : <ul className="space-y-3">{hits.map((h, i) => <li key={i} className="rounded-xl bg-soft p-3.5"><div className="text-xs font-bold text-brand mb-1">{h.label}</div><div className="text-sm text-muted whitespace-pre-line line-clamp-4">{h.text}</div></li>)}</ul>}</div>}
      {loading ? <Loading /> : <>
        <h2 className="font-bold text-lg mb-3">Mes imports ({mine.length})</h2>
        {mine.length === 0 ? <div className="card mb-8"><Empty icon="FileUp" title="Aucun document importé" text="Importez un cours pour le rendre interrogeable et générer des fiches à partir de celui-ci." /></div> :
          <div className="grid md:grid-cols-2 gap-4 mb-8">{mine.map(d => (
            <div key={d.id} className="card p-4"><div className="flex gap-3"><div className="w-10 h-10 rounded-xl bg-soft grid place-items-center text-brand shrink-0"><FileText className="w-5 h-5" /></div>
              <div className="min-w-0 flex-1"><div className="font-semibold truncate">{d.title}</div><div className="text-xs text-muted truncate">{d.filename} · {fmtDate(d.created_at + 'Z')}</div>
                <div className="flex flex-wrap gap-2 mt-2">{d.status === 'processing' && <span className="chip bg-sky2-400/15 text-sky2-500"><Spinner className="w-3 h-3" />Analyse…</span>}{d.status === 'ready' && <span className="chip bg-emerald-500/10 text-emerald-600">Prêt · {d.pages} p. · {d.chunks} extraits</span>}{d.status === 'failed' && <span className="chip bg-rose-500/10 text-rose-600">Échec</span>}{d.ocr_pages > 0 && <span className="chip bg-soft text-muted">OCR {d.ocr_pages} p.</span>}</div>
                {d.error && <p className="text-xs text-rose-500 mt-2">{d.error}</p>}
                {d.n_warnings > 0 && <details className="mt-2"><summary className="text-xs text-amber-600 cursor-pointer flex items-center gap-1"><AlertTriangle className="w-3 h-3" />{d.n_warnings} avertissement(s) : pages peu lisibles</summary><ul className="text-xs text-muted mt-1 space-y-0.5 list-disc pl-4">{d.warnings.map((w: string, i: number) => <li key={i}>{w}</li>)}</ul></details>}</div>
              <button className="text-muted hover:text-rose-500 p-1 self-start" aria-label="Supprimer" onClick={() => del(d)}><Trash2 className="w-4 h-4" /></button></div>
              {d.status === 'ready' && <div className="flex gap-2 mt-3 pt-3 border-t border-line"><Link className="btn-soft !py-1.5 !text-xs flex-1" to={`/app/fiches?doc=${d.id}`}><Sparkles className="w-3.5 h-3.5" />Générer</Link><Link className="btn-soft !py-1.5 !text-xs flex-1" to={`/app/tuteur?doc=${d.id}`}><Bot className="w-3.5 h-3.5" />Interroger</Link></div>}</div>))}</div>}
        <h2 className="font-bold text-lg mb-3">Supports de cours de la plateforme ({official.length})</h2>
        <div className="card divide-y divide-line">{official.map(d => <div key={d.id} className="p-3.5 flex items-center gap-3 text-sm"><Icon name="GraduationCap" className="w-4 h-4 text-emerald-500" /><span className="flex-1 truncate">{d.title}</span><span className="text-xs text-muted">{d.pages} p.</span>{d.n_warnings > 0 && <span className="chip bg-amber-500/10 text-amber-600">{d.n_warnings} page(s) à vérifier</span>}</div>)}</div>
      </>}
    </>)
}
