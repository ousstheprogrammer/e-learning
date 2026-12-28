import { useEffect, useState } from 'react'
import clsx from 'clsx'
import { api } from '../lib/api'
import { useAuth } from '../lib/auth'
import { Icon, Modal, Field, Spinner, OriginBadge, useToast } from './ui'
import { Play, ExternalLink, Pencil, Trash2, CirclePlay as Youtube, FileText, Link2, X, Search, Share2, Lock } from 'lucide-react'

export type Res = { id: number; kind: 'video' | 'link' | 'pdf'; title: string; url: string; yt_id: string | null; thumb: string | null; source: string; description: string; module_id: string | null; chapter_id: string | null; shared: boolean; mine: boolean; can_edit: boolean; added_by: string | null; created_at: string }
export const ytSearchUrl = (q: string) => `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`
const KIND: Record<string, [string, string]> = { video: ['Vidéo', 'bg-rose-500/10 text-rose-600 dark:text-rose-300'], link: ['Lien', 'bg-sky2-400/15 text-sky2-500 dark:text-sky2-300'], pdf: ['PDF', 'bg-amber-500/10 text-amber-700 dark:text-amber-300'] }

export function VideoModal({ r, onClose }: { r: Res | null; onClose: () => void }) {
  useEffect(() => { if (!r) return; const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose(); addEventListener('keydown', k); return () => removeEventListener('keydown', k) }, [r])
  if (!r || !r.yt_id) return null
  return (
    <div className="fixed inset-0 z-50 grid place-items-center p-4 bg-night-950/80 backdrop-blur-sm" onMouseDown={onClose} role="dialog" aria-modal="true" aria-label={r.title}>
      <div className="w-full max-w-4xl animate-pop" onMouseDown={e => e.stopPropagation()}>
        <div className="flex items-start justify-between gap-4 mb-3 text-white"><div className="min-w-0"><h3 className="font-bold text-lg leading-snug">{r.title}</h3>{r.source && <p className="text-sm text-white/70">{r.source}</p>}</div><button className="p-2 rounded-xl hover:bg-white/10" onClick={onClose} aria-label="Fermer"><X className="w-5 h-5" /></button></div>
        <div className="aspect-video rounded-2xl overflow-hidden bg-black shadow-pop"><iframe className="w-full h-full" src={`https://www.youtube-nocookie.com/embed/${r.yt_id}?rel=0&modestbranding=1&autoplay=1`} title={r.title} allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" /></div>
        <div className="flex flex-wrap items-center justify-between gap-3 mt-3 text-white/80 text-sm"><OriginBadge origin="external" /><a className="inline-flex items-center gap-1.5 hover:text-white" href={r.url} target="_blank" rel="noreferrer noopener"><Youtube className="w-4 h-4" />Ouvrir sur YouTube<ExternalLink className="w-3.5 h-3.5" /></a></div>
        {r.description && <p className="mt-2 text-sm text-white/70">{r.description}</p>}
      </div>
    </div>)
}

export function ResourceCard({ r, onPlay, onEdit, onDelete, compact }: { r: Res; onPlay: (r: Res) => void; onEdit?: (r: Res) => void; onDelete?: (r: Res) => void; compact?: boolean }) {
  const [kl, kc] = KIND[r.kind]; const isVideo = r.kind === 'video' && r.yt_id
  const open = () => (isVideo ? onPlay(r) : window.open(r.url, '_blank', 'noopener,noreferrer'))
  const host = (() => { try { return new URL(r.url).hostname.replace(/^www\./, '') } catch { return '' } })()
  return (
    <div className="card overflow-hidden flex flex-col hover:-translate-y-1 hover:shadow-pop transition group">
      <button onClick={open} className={clsx('relative block text-left bg-soft', compact ? 'aspect-[16/8]' : 'aspect-video')} aria-label={isVideo ? `Lire la vidéo : ${r.title}` : `Ouvrir : ${r.title}`}>
        {r.thumb ? <img src={r.thumb} alt="" loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition duration-500" /> : <div className="w-full h-full grid place-items-center bg-gradient-to-br from-sky2-400/15 to-violet2-500/20 text-brand">{r.kind === 'pdf' ? <FileText className="w-10 h-10" /> : <Link2 className="w-10 h-10" />}</div>}
        {isVideo && <span className="absolute inset-0 grid place-items-center bg-night-950/0 group-hover:bg-night-950/30 transition"><span className="w-14 h-14 rounded-full bg-white/95 text-rose-600 grid place-items-center shadow-pop scale-90 group-hover:scale-100 transition"><Play className="w-6 h-6 ml-0.5 fill-current" /></span></span>}
        <span className={clsx('chip absolute top-2 left-2 backdrop-blur', kc, 'bg-card/90')}>{kl}</span>
      </button>
      <div className="p-4 flex-1 flex flex-col">
        <h3 className="font-semibold leading-snug line-clamp-2">{r.title}</h3>
        <p className="text-xs text-muted mt-1 truncate">{r.source || host}</p>
        {!compact && r.description && <p className="text-sm text-muted mt-2 line-clamp-2">{r.description}</p>}
        <div className="mt-3 flex flex-wrap items-center gap-1.5"><OriginBadge origin="external" />{r.shared ? <span className="chip bg-soft text-muted"><Share2 className="w-3 h-3" />Partagée</span> : <span className="chip bg-soft text-muted"><Lock className="w-3 h-3" />Personnelle</span>}</div>
        <div className="mt-auto pt-3 flex items-center gap-1.5">
          <button onClick={open} className="btn-soft !py-1.5 !px-3 !text-xs">{isVideo ? <><Play className="w-3.5 h-3.5" />Regarder</> : <><ExternalLink className="w-3.5 h-3.5" />Ouvrir</>}</button>
          {isVideo && <a href={r.url} target="_blank" rel="noreferrer noopener" className="btn-ghost !py-1.5 !px-2 !text-xs" aria-label="Ouvrir sur YouTube"><Youtube className="w-4 h-4" /></a>}
          <span className="flex-1" />
          {r.can_edit && onEdit && <button className="btn-ghost !p-1.5" onClick={() => onEdit(r)} aria-label="Modifier"><Pencil className="w-4 h-4" /></button>}
          {r.can_edit && onDelete && <button className="btn-ghost !p-1.5 hover:!text-rose-500" onClick={() => onDelete(r)} aria-label="Supprimer"><Trash2 className="w-4 h-4" /></button>}
        </div>
      </div>
    </div>)
}

export function ResourceForm({ open, onClose, onSaved, initial, edit }: { open: boolean; onClose: () => void; onSaved: () => void; initial?: { module_id?: string | null; chapter_id?: string | null }; edit?: Res | null }) {
  const { user } = useAuth(); const toast = useToast()
  const [f, setF] = useState({ url: '', title: '', source: '', description: '', module_id: '', chapter_id: '', shared: false })
  const [mods, setMods] = useState<any[]>([]); const [chs, setChs] = useState<any[]>([]); const [busy, setBusy] = useState(false); const [pv, setPv] = useState(false); const [note, setNote] = useState('')
  useEffect(() => { if (open && !mods.length) api('/modules').then(setMods).catch(() => {}) }, [open])
  useEffect(() => {
    if (!open) return; setNote('')
    if (edit) setF({ url: edit.url, title: edit.title, source: edit.source, description: edit.description, module_id: edit.module_id || '', chapter_id: edit.chapter_id || '', shared: edit.shared })
    else setF({ url: '', title: '', source: '', description: '', module_id: initial?.module_id || '', chapter_id: initial?.chapter_id || '', shared: user?.role === 'admin' })
  }, [open, edit])
  useEffect(() => { if (!f.module_id) { setChs([]); return } api(`/modules/${f.module_id}`).then(m => setChs(m.chapter_list.filter((c: any) => c.status !== 'missing'))).catch(() => {}) }, [f.module_id])
  const preview = async () => {
    if (edit || f.url.trim().length < 6) return; setPv(true); setNote('')
    try { const r = await api(`/resources/preview?url=${encodeURIComponent(f.url)}`); setF(x => ({ ...x, title: x.title || r.title || '', source: x.source || r.source || '' })); if (r.kind === 'video' && !r.ok) setNote('Vidéo YouTube reconnue. Saisissez le titre (récupération automatique indisponible).'); else if (r.ok) setNote('Titre et chaîne récupérés depuis YouTube.') } catch (e: any) { setNote(e.message) } finally { setPv(false) }
  }
  const save = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true)
    try {
      const body = { ...f, module_id: f.module_id || null, chapter_id: f.chapter_id || null }
      if (edit) await api(`/resources/${edit.id}`, { method: 'PATCH', body: { title: f.title, description: f.description, source: f.source, module_id: body.module_id, chapter_id: body.chapter_id, shared: f.shared } })
      else await api('/resources', { body })
      toast(edit ? 'Ressource modifiée' : 'Ressource ajoutée'); onSaved(); onClose()
    } catch (x: any) { toast(x.message, 'err') } finally { setBusy(false) }
  }
  return (
    <Modal open={open} onClose={onClose} title={edit ? 'Modifier la ressource' : 'Ajouter une ressource'} wide>
      <form className="space-y-4" onSubmit={save}>
        {!edit && <Field label="Lien (YouTube, site, PDF…)"><div className="relative"><input className="input pr-10" required placeholder="https://www.youtube.com/watch?v=…" value={f.url} onChange={e => setF({ ...f, url: e.target.value })} onBlur={preview} autoFocus />{pv && <Spinner className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2" />}</div>{note && <p className="text-[11px] text-muted mt-1">{note}</p>}</Field>}
        <Field label="Titre"><input className="input" required minLength={2} maxLength={250} value={f.title} onChange={e => setF({ ...f, title: e.target.value })} placeholder="ex. La mitose expliquée en 10 minutes" /></Field>
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Chaîne ou site (optionnel)"><input className="input" maxLength={120} value={f.source} onChange={e => setF({ ...f, source: e.target.value })} /></Field>
          <Field label="Module"><select className="input" value={f.module_id} onChange={e => setF({ ...f, module_id: e.target.value, chapter_id: '' })}><option value="">Général</option>{mods.map(m => <option key={m.id} value={m.id}>{m.title}</option>)}</select></Field>
        </div>
        {chs.length > 0 && <Field label="Chapitre (optionnel)"><select className="input" value={f.chapter_id} onChange={e => setF({ ...f, chapter_id: e.target.value })}><option value="">Tout le module</option>{chs.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}</select></Field>}
        <Field label="Note (optionnel)"><textarea className="input min-h-[72px]" maxLength={1500} value={f.description} onChange={e => setF({ ...f, description: e.target.value })} placeholder="Ce que cette ressource explique, minutage utile…" /></Field>
        {user?.role === 'admin' && <label className="flex items-start gap-2.5 text-sm cursor-pointer"><input type="checkbox" className="mt-1 w-4 h-4 accent-violet2-500" checked={f.shared} onChange={e => setF({ ...f, shared: e.target.checked })} /><span><b>Partager avec tous les étudiants</b><br /><span className="text-xs text-muted">Sinon, seule vous la voyez.</span></span></label>}
        <p className="text-xs text-muted rounded-xl bg-soft p-3">Les ressources sont des <b>compléments externes</b> : elles ne font pas partie du cours de votre professeur et sont toujours affichées comme telles.</p>
        <button className="btn-primary w-full" disabled={busy}>{busy ? <Spinner className="w-4 h-4 text-white" /> : edit ? 'Enregistrer' : 'Ajouter'}</button>
      </form>
    </Modal>)
}
