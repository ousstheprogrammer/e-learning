import { useState } from 'react'
import { api, fmtDate } from '../lib/api'
import { useAuth } from '../lib/auth'
import { useAsync, Loading, ErrorBox, PageHeader, OriginBadge, Modal, Field, Icon, useToast } from '../components/ui'
import { Pencil, Plus, Trash2, ArrowUp, ArrowDown, RotateCcw, ExternalLink, TriangleAlert, Save } from 'lucide-react'
import clsx from 'clsx'

type Section = { heading: string; icon: string; body: string }
type Source = { title: string; url: string; kind: string; note: string }
type Page = { slug: string; title: string; intro: string; sections: Section[]; sources: Source[]; reviewed_on: string; updated_at: string; updated_by: string | null; can_edit: boolean; has_default: boolean }
const SLUG = 'sage-femme-maroc'
const ICONS = ['Baby', 'Scale', 'GraduationCap', 'ClipboardList', 'Briefcase', 'Info', 'HeartHandshake', 'Stethoscope', 'Hospital', 'Landmark', 'BadgeCheck']
const KINDS: Record<string, [string, string]> = {
  officiel: ['Officiel', 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'],
  presse: ['Presse', 'bg-sky2-400/15 text-sky2-500 dark:text-sky2-300'],
  orientation: ['Orientation', 'bg-amber-500/10 text-amber-700 dark:text-amber-300'],
  autre: ['Autre', 'bg-soft text-muted'],
}

function Body({ text }: { text: string }) {
  const blocks: { ul: boolean; lines: string[] }[] = []
  text.split('\n').map(l => l.trim()).filter(Boolean).forEach(l => {
    const li = l.startsWith('- '); const t = li ? l.slice(2) : l
    const last = blocks[blocks.length - 1]
    if (last && last.ul === li) last.lines.push(t); else blocks.push({ ul: li, lines: [t] })
  })
  return <div className="space-y-2.5 text-[15px] leading-relaxed">{blocks.map((b, i) => b.ul
    ? <ul key={i} className="space-y-1.5 list-disc pl-5 marker:text-brand">{b.lines.map((l, j) => <li key={j}>{l}</li>)}</ul>
    : b.lines.map((l, j) => <p key={`${i}-${j}`}>{l}</p>))}</div>
}

function Editor({ page, open, onClose, onSaved }: { page: Page; open: boolean; onClose: () => void; onSaved: () => void }) {
  const toast = useToast()
  const [d, setD] = useState<Page>(page); const [busy, setBusy] = useState(false)
  const up = (p: Partial<Page>) => setD(x => ({ ...x, ...p }))
  const setSec = (i: number, p: Partial<Section>) => up({ sections: d.sections.map((s, k) => k === i ? { ...s, ...p } : s) })
  const setSrc = (i: number, p: Partial<Source>) => up({ sources: d.sources.map((s, k) => k === i ? { ...s, ...p } : s) })
  const move = (i: number, dir: -1 | 1) => { const a = [...d.sections]; const j = i + dir; if (j < 0 || j >= a.length) return; [a[i], a[j]] = [a[j], a[i]]; up({ sections: a }) }
  const save = async () => {
    setBusy(true)
    try { await api(`/info/${SLUG}`, { method: 'PUT', body: { title: d.title, intro: d.intro, sections: d.sections, sources: d.sources, reviewed_on: d.reviewed_on } }); toast('Rubrique enregistrée'); onSaved(); onClose() }
    catch (e: any) { toast(e.message, 'err') } finally { setBusy(false) }
  }
  return (
    <Modal open={open} onClose={onClose} title="Modifier la rubrique" wide>
      <div className="space-y-4">
        <Field label="Titre"><input className="input" value={d.title} maxLength={200} onChange={e => up({ title: e.target.value })} /></Field>
        <Field label="Introduction"><textarea className="input min-h-[90px]" value={d.intro} maxLength={3000} onChange={e => up({ intro: e.target.value })} /></Field>
        <Field label="Date de dernière vérification" hint="Texte libre, par exemple 2026-12-28."><input className="input" value={d.reviewed_on} maxLength={20} onChange={e => up({ reviewed_on: e.target.value })} /></Field>
        <div>
          <div className="flex items-center justify-between mb-2"><h4 className="font-bold">Sections</h4><button className="btn-soft !py-1.5" onClick={() => up({ sections: [...d.sections, { heading: '', icon: 'Info', body: '' }] })}><Plus className="w-4 h-4" />Ajouter</button></div>
          <div className="space-y-3">{d.sections.map((s, i) => (
            <div key={i} className="rounded-xl border border-line p-3 space-y-2.5">
              <div className="flex gap-2 items-center">
                <input className="input flex-1" placeholder="Titre de la section" value={s.heading} maxLength={150} onChange={e => setSec(i, { heading: e.target.value })} aria-label="Titre de la section" />
                <select className="input !w-auto" value={s.icon} onChange={e => setSec(i, { icon: e.target.value })} aria-label="Icône">{ICONS.map(n => <option key={n}>{n}</option>)}</select>
                <button className="btn-ghost !p-2" onClick={() => move(i, -1)} aria-label="Monter"><ArrowUp className="w-4 h-4" /></button>
                <button className="btn-ghost !p-2" onClick={() => move(i, 1)} aria-label="Descendre"><ArrowDown className="w-4 h-4" /></button>
                <button className="btn-danger !p-2" onClick={() => up({ sections: d.sections.filter((_, k) => k !== i) })} aria-label="Supprimer la section"><Trash2 className="w-4 h-4" /></button>
              </div>
              <textarea className="input min-h-[120px]" value={s.body} maxLength={6000} placeholder="Texte de la section. Une ligne qui commence par « - » devient une puce." onChange={e => setSec(i, { body: e.target.value })} aria-label="Texte de la section" />
            </div>))}</div>
        </div>
        <div>
          <div className="flex items-center justify-between mb-2"><h4 className="font-bold">Sources</h4><button className="btn-soft !py-1.5" onClick={() => up({ sources: [...d.sources, { title: '', url: '', kind: 'autre', note: '' }] })}><Plus className="w-4 h-4" />Ajouter</button></div>
          <p className="text-[11px] text-muted mb-2">Ajoutez uniquement des liens que vous avez vérifiés. Le lien doit commencer par http(s).</p>
          <div className="space-y-3">{d.sources.map((s, i) => (
            <div key={i} className="rounded-xl border border-line p-3 grid sm:grid-cols-[1fr_1fr_auto] gap-2">
              <input className="input" placeholder="Titre de la source" value={s.title} maxLength={250} onChange={e => setSrc(i, { title: e.target.value })} aria-label="Titre de la source" />
              <input className="input" placeholder="https://…" value={s.url} maxLength={1000} onChange={e => setSrc(i, { url: e.target.value })} aria-label="Lien" />
              <select className="input !w-auto" value={s.kind} onChange={e => setSrc(i, { kind: e.target.value })} aria-label="Type de source">{Object.entries(KINDS).map(([k, v]) => <option key={k} value={k}>{v[0]}</option>)}</select>
              <input className="input sm:col-span-2" placeholder="Note (facultatif)" value={s.note} maxLength={250} onChange={e => setSrc(i, { note: e.target.value })} aria-label="Note" />
              <button className="btn-danger !p-2 justify-self-end" onClick={() => up({ sources: d.sources.filter((_, k) => k !== i) })} aria-label="Supprimer la source"><Trash2 className="w-4 h-4" /></button>
            </div>))}</div>
        </div>
        <div className="flex justify-end gap-2 pt-2"><button className="btn-soft" onClick={onClose}>Annuler</button><button className="btn-primary" disabled={busy} onClick={save}><Save className="w-4 h-4" />Enregistrer</button></div>
      </div>
    </Modal>)
}

export default function Metier() {
  const { user } = useAuth(); const toast = useToast()
  const { data, error, loading, reload } = useAsync<Page>(() => api(`/info/${SLUG}`))
  const [edit, setEdit] = useState(false)
  const reset = async () => {
    if (!confirm("Restaurer le contenu d'origine ? Vos modifications seront perdues.")) return
    try { await api(`/info/${SLUG}/reset`, { method: 'POST' }); toast("Contenu d'origine restauré"); reload() } catch (e: any) { toast(e.message, 'err') }
  }
  if (loading && !data) return <Loading />
  if (error || !data) return <ErrorBox msg={error || 'Rubrique introuvable'} retry={reload} />
  const groups = Object.keys(KINDS).map(k => [k, data.sources.filter(s => s.kind === k)] as const).filter(([, l]) => l.length)
  return (
    <>
      <PageHeader title={data.title} sub={<span className="inline-flex flex-wrap items-center gap-2"><OriginBadge origin="external" />{data.reviewed_on && <span className="text-xs">Dernière vérification : {data.reviewed_on}</span>}</span>}
        actions={user?.role === 'admin' ? <><button className="btn-primary" onClick={() => setEdit(true)}><Pencil className="w-4 h-4" />Modifier</button>{data.has_default && <button className="btn-soft" onClick={reset}><RotateCcw className="w-4 h-4" />Contenu d'origine</button>}</> : undefined} />
      <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 mb-6 flex gap-3 text-sm">
        <TriangleAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
        <p>{data.intro}</p>
      </div>
      <div className="grid lg:grid-cols-[1fr_340px] gap-6 items-start">
        <div className="space-y-5">{data.sections.map((s, i) => (
          <section key={i} className="card p-6 animate-up" style={{ animationDelay: `${Math.min(i, 8) * 70}ms` }}>
            <h2 className="flex items-center gap-3 text-lg font-bold mb-3"><span className="w-10 h-10 rounded-xl grid place-items-center bg-brand/10 text-brand"><Icon name={s.icon} className="w-5 h-5" /></span>{s.heading}</h2>
            <Body text={s.body} />
          </section>))}</div>
        <aside className="card p-5 lg:sticky lg:top-6 animate-up">
          <h3 className="font-bold mb-1">Sources</h3>
          <p className="text-xs text-muted mb-4">Ouvrez les liens pour vérifier. Mis à jour le {fmtDate(data.updated_at + 'Z')}{data.updated_by ? ` · ${data.updated_by}` : ''}.</p>
          <div className="space-y-5">{groups.map(([k, list]) => (
            <div key={k}>
              <span className={clsx('chip mb-2', KINDS[k][1])}>{KINDS[k][0]}</span>
              <ul className="space-y-2.5">{list.map((s, i) => (
                <li key={i}><a href={s.url} target="_blank" rel="noreferrer noopener" className="group flex gap-2 text-sm hover:text-brand">
                  <ExternalLink className="w-3.5 h-3.5 mt-1 shrink-0 text-muted group-hover:text-brand" /><span><span className="font-semibold">{s.title}</span>{s.note && <span className="block text-xs text-muted">{s.note}</span>}</span></a></li>))}</ul>
            </div>))}</div>
        </aside>
      </div>
      {edit && <Editor page={data} open={edit} onClose={() => setEdit(false)} onSaved={reload} />}
    </>)
}
