import { useEffect, useMemo, useState } from 'react'
import { api } from '../lib/api'
import { useAsync, Loading, ErrorBox, PageHeader, Tabs, Empty, useToast } from '../components/ui'
import { ResourceCard, ResourceForm, VideoModal, ytSearchUrl, Res } from '../components/Resources'
import { Plus, Search, CirclePlay as Youtube } from 'lucide-react'

export default function Resources() {
  const toast = useToast()
  const { data: mods } = useAsync<any[]>(() => api('/modules'))
  const [module, setModule] = useState(''); const [chapter, setChapter] = useState(''); const [kind, setKind] = useState('all'); const [q, setQ] = useState(''); const [chs, setChs] = useState<any[]>([])
  const { data, error, loading, reload } = useAsync<{ resources: Res[] }>(() => api(`/resources?${new URLSearchParams({ ...(module && { module }), ...(chapter && { chapter }) })}`), [module, chapter])
  const [play, setPlay] = useState<Res | null>(null); const [form, setForm] = useState(false); const [edit, setEdit] = useState<Res | null>(null)
  useEffect(() => { setChapter(''); if (!module) { setChs([]); return } api(`/modules/${module}`).then(m => setChs(m.chapter_list.filter((c: any) => c.status !== 'missing'))).catch(() => {}) }, [module])
  const list = useMemo(() => (data?.resources || []).filter(r => (kind === 'all' || r.kind === kind) && (!q || (r.title + r.description + r.source).toLowerCase().includes(q.toLowerCase()))), [data, kind, q])
  const del = async (r: Res) => { if (!confirm(`Supprimer « ${r.title} » ?`)) return; try { await api(`/resources/${r.id}`, { method: 'DELETE' }); toast('Ressource supprimée'); reload() } catch (e: any) { toast(e.message, 'err') } }
  const scope = chs.find(c => c.id === chapter)?.title || mods?.find(m => m.id === module)?.title || 'cours'
  const counts = { all: data?.resources.length || 0, video: data?.resources.filter(r => r.kind === 'video').length || 0, link: data?.resources.filter(r => r.kind === 'link').length || 0, pdf: data?.resources.filter(r => r.kind === 'pdf').length || 0 }
  return (
    <>
      <PageHeader title="Ressources & vidéos" sub="Vidéos YouTube, articles et PDF pour réviser autrement. Ce sont des compléments externes, jamais présentés comme le cours du professeur."
        actions={<><a className="btn-soft" href={ytSearchUrl(`${scope} cours`)} target="_blank" rel="noreferrer noopener"><Youtube className="w-4 h-4" />Chercher sur YouTube</a><button className="btn-primary" onClick={() => { setEdit(null); setForm(true) }}><Plus className="w-4 h-4" />Ajouter</button></>} />
      <div className="card p-3 mb-5 flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-[200px]"><Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" /><input className="input !pl-10" placeholder="Rechercher une ressource…" value={q} onChange={e => setQ(e.target.value)} /></div>
        <select className="input !w-auto" value={module} onChange={e => setModule(e.target.value)} aria-label="Module"><option value="">Tous les modules</option>{mods?.map(m => <option key={m.id} value={m.id}>{m.title}</option>)}</select>
        {chs.length > 0 && <select className="input !w-auto max-w-[260px]" value={chapter} onChange={e => setChapter(e.target.value)} aria-label="Chapitre"><option value="">Tous les chapitres</option>{chs.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}</select>}
      </div>
      <div className="mb-5"><Tabs value={kind} onChange={setKind} items={[{ id: 'all', label: `Tout (${counts.all})`, icon: 'LayoutGrid' }, { id: 'video', label: `Vidéos (${counts.video})`, icon: 'CirclePlay' }, { id: 'link', label: `Liens (${counts.link})`, icon: 'Link2' }, { id: 'pdf', label: `PDF (${counts.pdf})`, icon: 'FileText' }]} /></div>
      {loading && !data ? <Loading /> : error ? <ErrorBox msg={error} retry={reload} /> : list.length === 0 ? (
        <div className="card"><Empty icon="CirclePlay" title={counts.all ? 'Aucun résultat' : 'Aucune ressource pour le moment'}
          text={counts.all ? 'Essayez un autre filtre.' : `Ajoutez le lien d'une vidéo YouTube, d'un article ou d'un PDF qui vous aide à réviser « ${scope} ». Vous pouvez d'abord chercher sur YouTube, puis coller ici le lien trouvé.`}
          action={<div className="flex flex-wrap gap-2 justify-center"><button className="btn-primary" onClick={() => { setEdit(null); setForm(true) }}><Plus className="w-4 h-4" />Ajouter une ressource</button><a className="btn-soft" href={ytSearchUrl(`${scope} cours`)} target="_blank" rel="noreferrer noopener"><Youtube className="w-4 h-4" />Chercher sur YouTube</a></div>} /></div>
      ) : <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">{list.map((r, i) => <div key={r.id} className="animate-up" style={{ animationDelay: `${Math.min(i, 9) * 50}ms` }}><ResourceCard r={r} onPlay={setPlay} onEdit={x => { setEdit(x); setForm(true) }} onDelete={del} /></div>)}</div>}
      <VideoModal r={play} onClose={() => setPlay(null)} />
      <ResourceForm open={form} onClose={() => setForm(false)} onSaved={reload} edit={edit} initial={{ module_id: module || null, chapter_id: chapter || null }} />
    </>)
}
