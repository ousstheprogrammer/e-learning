import { useState, useEffect } from 'react'
import { Navigate } from 'react-router-dom'
import clsx from 'clsx'
import { api, fmtDate } from '../lib/api'
import { useAuth } from '../lib/auth'
import { useAsync, Loading, ErrorBox, PageHeader, Tabs, Stat, Field, Modal, Icon, Progress, OriginBadge, SrcChip, DiffChip, useToast, Empty } from '../components/ui'
import { Check, X, Trash2, Plus, RefreshCw, Pencil } from 'lucide-react'

function Overview() {
  const { data: s, error, loading, reload } = useAsync<any>(() => api('/admin/stats'))
  if (loading) return <Loading />; if (error || !s) return <ErrorBox msg={error || ''} retry={reload} />
  return <div className="space-y-5">
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3"><Stat icon="Users" label="Utilisateurs" value={s.users} sub={`${s.students} étudiants · ${s.active_7d} actifs (7 j)`} /><Stat icon="Library" label="Modules / chapitres" value={`${s.modules} / ${s.chapters}`} tone="green" /><Stat icon="ListChecks" label="Questions publiées" value={s.questions} sub={`${s.unvalidated} à valider`} tone="amber" /><Stat icon="Trophy" label="Score moyen" value={s.avg_score != null ? `${s.avg_score}%` : '—'} sub={`${s.attempts} tentatives`} tone="rose" /></div>
    <div className="grid lg:grid-cols-3 gap-3"><Stat icon="Hourglass" label="Questions en attente" value={s.pending_questions} /><Stat icon="Layers" label="Cartes en attente" value={s.pending_cards} /><Stat icon="FileText" label="Documents" value={s.documents} /></div>
    <div className="card p-5"><h3 className="font-bold mb-4">Activité par module</h3><div className="grid md:grid-cols-2 gap-4">{s.by_module.map((m: any) => <div key={m.id} className="flex items-center justify-between text-sm p-3 rounded-xl bg-soft"><span className="font-semibold">{m.title}</span><span className="text-muted">{m.chapters} chap. · {m.attempts} tentatives</span></div>)}</div></div></div>
}


const utc = (iso?: string | null) => iso ? new Date(iso + 'Z') : null
const fmtDT = (iso?: string | null) => { const d = utc(iso); return d ? d.toLocaleString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—' }

function Registrations() {
  const toast = useToast(); const { user } = useAuth()
  const { data, error, loading, reload } = useAsync<any[]>(() => api('/admin/users'))
  const [q, setQ] = useState(''); const [auto, setAuto] = useState(true); const [seen, setSeen] = useState<number | null>(null)
  useEffect(() => { if (!auto) return; const t = setInterval(reload, 15000); return () => clearInterval(t) }, [auto, reload])
  useEffect(() => { if (data && seen === null) setSeen(Math.max(0, ...data.map(u => u.id))) }, [data])
  if (loading && !data) return <Loading />; if (error || !data) return <ErrorBox msg={error || ''} retry={reload} />
  const day = Date.now() - 864e5, wk = Date.now() - 7 * 864e5
  const rows = data.filter(u => (u.name + u.email).toLowerCase().includes(q.toLowerCase()))
  const today = data.filter(u => utc(u.created_at)!.getTime() > day).length, week = data.filter(u => utc(u.created_at)!.getTime() > wk).length
  const fresh = seen !== null ? data.filter(u => u.id > seen).length : 0
  const csv = () => { const esc = (v: any) => `"${String(v ?? '').replace(/"/g, '""')}"`; const body = [['Nom', 'E-mail', 'Rôle', 'Inscrit le', 'Dernière connexion', 'Tentatives', 'Statut'], ...data.map(u => [u.name, u.email, u.role, fmtDT(u.created_at), fmtDT(u.last_login), u.attempts, u.active ? 'Actif' : 'Désactivé'])].map(r => r.map(esc).join(';')).join('\n')
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + body], { type: 'text/csv;charset=utf-8' })); a.download = `inscriptions-edusmart-${new Date().toISOString().slice(0, 10)}.csv`; a.click(); toast('Export téléchargé') }
  return <div className="space-y-5">
    {fresh > 0 && <div className="rounded-2xl bg-emerald-500/10 border border-emerald-500/30 p-3.5 text-sm font-semibold text-emerald-700 dark:text-emerald-300 flex items-center gap-2 animate-pop"><Icon name="UserPlus" className="w-4 h-4" />{fresh} nouvelle(s) inscription(s) depuis l'ouverture de cette page<button className="ml-auto btn-ghost !py-1 !text-xs" onClick={() => setSeen(Math.max(...data.map(u => u.id)))}>Marquer comme vu</button></div>}
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3"><Stat icon="Users" label="Comptes au total" value={data.length} /><Stat icon="UserPlus" label="Dernières 24 h" value={today} tone="green" /><Stat icon="CalendarDays" label="7 derniers jours" value={week} tone="amber" /><Stat icon="Activity" label="Ont fait un test" value={data.filter(u => u.attempts > 0).length} tone="rose" /></div>
    <div className="card p-3 flex flex-wrap gap-3 items-center"><input className="input !w-auto flex-1 min-w-[200px]" placeholder="Rechercher un nom ou un e-mail…" value={q} onChange={e => setQ(e.target.value)} />
      <label className="flex items-center gap-2 text-sm text-muted"><input type="checkbox" className="accent-violet2-500 w-4 h-4" checked={auto} onChange={e => setAuto(e.target.checked)} />Actualiser (15 s)</label>
      <button className="btn-soft" onClick={() => reload()}><RefreshCw className="w-4 h-4" />Actualiser</button><button className="btn-primary" onClick={csv}><Icon name="Download" className="w-4 h-4" />Exporter CSV</button></div>
    <div className="card overflow-x-auto"><table className="w-full text-sm"><thead className="bg-soft text-left text-xs uppercase text-muted"><tr><th className="p-3">Nom</th><th className="p-3">E-mail</th><th className="p-3">Inscrit le</th><th className="p-3">Dernière connexion</th><th className="p-3">Tests</th><th className="p-3">Rôle</th><th className="p-3">Statut</th></tr></thead>
      <tbody>{rows.map(u => { const isNew = utc(u.created_at)!.getTime() > day; return <tr key={u.id} className={clsx('border-t border-line', seen !== null && u.id > seen && 'bg-emerald-500/5')}>
        <td className="p-3 font-semibold whitespace-nowrap">{u.name}{isNew && <span className="chip bg-emerald-500/15 text-emerald-600 ml-2">Nouveau</span>}</td><td className="p-3"><a className="text-brand hover:underline" href={`mailto:${u.email}`}>{u.email}</a></td>
        <td className="p-3 whitespace-nowrap">{fmtDT(u.created_at)}</td><td className="p-3 whitespace-nowrap text-muted">{fmtDT(u.last_login)}</td><td className="p-3">{u.attempts}</td>
        <td className="p-3">{u.role === 'admin' ? 'Admin' : 'Étudiant'}</td><td className="p-3"><span className={clsx('chip', u.active ? 'bg-emerald-500/10 text-emerald-600' : 'bg-rose-500/10 text-rose-600')}>{u.active ? 'Actif' : 'Désactivé'}</span></td></tr> })}
        {rows.length === 0 && <tr><td colSpan={7}><Empty icon="Users" title="Aucun résultat" /></td></tr>}</tbody></table></div>
    <p className="text-xs text-muted">Les mots de passe ne sont jamais affichés ni stockés en clair (chiffrement bcrypt) : personne, y compris vous, ne peut les lire. Utilisez « Utilisateurs → Réinitialiser le mot de passe » en cas d'oubli. Ces données personnelles sont à protéger.</p></div>
}

function Users() {
  const toast = useToast(); const { user } = useAuth()
  const { data, error, loading, reload } = useAsync<any[]>(() => api('/admin/users'))
  const patch = async (id: number, b: any, m = 'Mis à jour') => { try { await api(`/admin/users/${id}`, { method: 'PATCH', body: b }); toast(m); reload() } catch (e: any) { toast(e.message, 'err') } }
  if (loading) return <Loading />; if (error) return <ErrorBox msg={error} retry={reload} />
  return <div className="card overflow-x-auto"><table className="w-full text-sm"><thead className="bg-soft text-left text-xs uppercase text-muted"><tr><th className="p-3">Utilisateur</th><th className="p-3">Rôle</th><th className="p-3">Inscrit</th><th className="p-3">Tentatives</th><th className="p-3">Statut</th><th className="p-3" /></tr></thead>
    <tbody>{data!.map(u => <tr key={u.id} className="border-t border-line"><td className="p-3"><div className="font-semibold">{u.name}</div><div className="text-xs text-muted">{u.email}</div></td>
      <td className="p-3"><select className="input !py-1.5 !w-auto" value={u.role} disabled={u.id === user!.id} onChange={e => patch(u.id, { role: e.target.value })}><option value="student">Étudiant</option><option value="admin">Admin</option></select></td>
      <td className="p-3 whitespace-nowrap">{fmtDate(u.created_at + 'Z')}</td><td className="p-3">{u.attempts}</td>
      <td className="p-3"><button disabled={u.id === user!.id} onClick={() => patch(u.id, { active: !u.active })} className={clsx('chip', u.active ? 'bg-emerald-500/10 text-emerald-600' : 'bg-rose-500/10 text-rose-600')}>{u.active ? 'Actif' : 'Désactivé'}</button></td>
      <td className="p-3 text-right"><button className="btn-ghost !py-1 !text-xs" onClick={() => { const p = prompt('Nouveau mot de passe (8 caractères min.) pour ' + u.email); if (p) patch(u.id, { password: p }, 'Mot de passe réinitialisé') }}>Réinitialiser le mot de passe</button></td></tr>)}</tbody></table></div>
}

function Content() {
  const toast = useToast()
  const { data: mods, reload } = useAsync<any[]>(() => api('/modules'))
  const [open, setOpen] = useState<string | null>(null); const [det, setDet] = useState<any>(null)
  const [mm, setMm] = useState(false); const [nm, setNm] = useState({ id: '', title: '', short: '', description: '' })
  const [nc, setNc] = useState<any>(null)
  const load = async (id: string) => { setOpen(id); setDet(await api(`/modules/${id}`)) }
  const run = async (fn: () => Promise<any>, ok: string) => { try { await fn(); toast(ok); reload(); if (open) load(open) } catch (e: any) { toast(e.message, 'err') } }
  return <div className="space-y-4">
    <div className="flex justify-between items-center"><p className="text-sm text-muted">Les cours officiels sont issus des documents du professeur. Un chapitre en « brouillon » n'est pas visible par les étudiants.</p><button className="btn-primary" onClick={() => setMm(true)}><Plus className="w-4 h-4" />Module</button></div>
    {mods?.map(m => <div key={m.id} className="card"><button className="w-full p-4 flex items-center gap-3 text-left" onClick={() => open === m.id ? setOpen(null) : load(m.id)}><span className="w-3 h-3 rounded-full" style={{ background: m.color }} /><b className="flex-1">{m.title}</b><span className="text-xs text-muted">{m.chapters} chapitres · {m.questions} QCM</span></button>
      {open === m.id && det && <div className="border-t border-line p-4 space-y-2">{det.chapter_list.map((c: any) => <div key={c.id} className="flex items-center gap-3 text-sm p-2.5 rounded-xl bg-soft"><span className="flex-1 truncate">{c.title}</span>
        <select className="input !py-1 !w-auto !text-xs" value={c.status} onChange={e => run(() => api(`/admin/chapters/${c.id}`, { method: 'PATCH', body: { status: e.target.value } }), 'Statut modifié')}><option value="published">Publié</option><option value="draft">Brouillon</option><option value="missing">Manquant</option></select>
        <button className="text-muted hover:text-rose-500 p-1" aria-label="Supprimer le chapitre" onClick={() => confirm(`Supprimer « ${c.title} » et ses questions/cartes ?`) && run(() => api(`/admin/chapters/${c.id}`, { method: 'DELETE' }), 'Chapitre supprimé')}><Trash2 className="w-4 h-4" /></button></div>)}
        <div className="flex gap-2 pt-2"><button className="btn-soft !text-xs" onClick={() => setNc({ module_id: m.id, title: '', summary: '', src: '', points: '' })}><Plus className="w-3.5 h-3.5" />Chapitre</button><button className="btn-danger !text-xs ml-auto" onClick={() => confirm(`Supprimer le module « ${m.title} » ?`) && run(() => api(`/admin/modules/${m.id}`, { method: 'DELETE' }), 'Module supprimé')}><Trash2 className="w-3.5 h-3.5" />Supprimer le module</button></div></div>}</div>)}
    <Modal open={mm} onClose={() => setMm(false)} title="Nouveau module"><form className="space-y-3" onSubmit={e => { e.preventDefault(); run(async () => { await api('/admin/modules', { body: nm }); setMm(false); setNm({ id: '', title: '', short: '', description: '' }) }, 'Module créé') }}>
      <Field label="Identifiant (a-z, 0-9, -)"><input className="input" required pattern="[a-z0-9\-]{2,30}" value={nm.id} onChange={e => setNm({ ...nm, id: e.target.value })} /></Field><Field label="Titre"><input className="input" required value={nm.title} onChange={e => setNm({ ...nm, title: e.target.value })} /></Field><Field label="Résumé court"><input className="input" value={nm.short} onChange={e => setNm({ ...nm, short: e.target.value })} /></Field><Field label="Description"><textarea className="input" value={nm.description} onChange={e => setNm({ ...nm, description: e.target.value })} /></Field><button className="btn-primary w-full">Créer</button></form></Modal>
    <Modal open={!!nc} onClose={() => setNc(null)} title="Nouveau chapitre" wide>{nc && <form className="space-y-3" onSubmit={e => { e.preventDefault(); run(async () => { await api('/admin/chapters', { body: { ...nc, points: nc.points.split('\n').filter(Boolean) } }); setNc(null) }, 'Chapitre créé (brouillon)') }}>
      <Field label="Titre"><input className="input" required value={nc.title} onChange={e => setNc({ ...nc, title: e.target.value })} /></Field><Field label="Source (document et pages)"><input className="input" value={nc.src} onChange={e => setNc({ ...nc, src: e.target.value })} placeholder="ex. Cours X p.4-9" /></Field><Field label="Résumé"><textarea className="input" value={nc.summary} onChange={e => setNc({ ...nc, summary: e.target.value })} /></Field><Field label="Points clés (un par ligne)"><textarea className="input min-h-[120px]" value={nc.points} onChange={e => setNc({ ...nc, points: e.target.value })} /></Field><button className="btn-primary w-full">Créer en brouillon</button></form>}</Modal></div>
}

function Questions() {
  const toast = useToast(); const [status, setStatus] = useState('pending'); const [val, setVal] = useState('')
  const { data, error, loading, reload } = useAsync<any[]>(() => api(`/admin/questions?status=${status}${val ? `&validated=${val}` : ''}&limit=60`), [status, val])
  const { data: cards, reload: rc } = useAsync<any[]>(() => api('/admin/cards'))
  const [ed, setEd] = useState<any>(null)
  const patch = async (id: number, b: any) => { try { await api(`/admin/questions/${id}`, { method: 'PATCH', body: b }); reload() } catch (e: any) { toast(e.message, 'err') } }
  return <div className="space-y-6">
    <div className="flex flex-wrap gap-3 items-center"><Tabs value={status} onChange={setStatus} items={[{ id: 'pending', label: 'En attente' }, { id: 'published', label: 'Publiées' }, { id: 'rejected', label: 'Rejetées' }]} />
      <select className="input !w-auto" value={val} onChange={e => setVal(e.target.value)}><option value="">Validation : toutes</option><option value="false">Non validées</option><option value="true">Validées</option></select></div>
    {loading ? <Loading /> : error ? <ErrorBox msg={error} retry={reload} /> : data!.length === 0 ? <div className="card"><Empty icon="CircleCheck" title="Rien à afficher" text="Aucune question pour ce filtre." /></div> :
      <div className="space-y-3">{data!.map(q => <div key={q.id} className="card p-4"><div className="flex flex-wrap gap-2 mb-2"><OriginBadge origin={q.origin} validated={q.validated} /><DiffChip d={q.difficulty} /><span className="chip bg-soft text-muted">{q.type}</span><SrcChip src={q.src} /></div>
        <div className="font-semibold mb-1">{q.prompt}</div><div className="text-xs text-muted mb-2">{q.chapter}</div>
        {Array.isArray(q.options) && q.type !== 'match' && <ul className="text-sm space-y-0.5 mb-2">{q.options.map((o: string, i: number) => { const ok = Array.isArray(q.answer) ? q.answer.includes(i) : q.answer === i; return <li key={i} className={ok ? 'text-emerald-600 font-semibold' : 'text-muted'}>{ok ? '✓' : '·'} {o}</li> })}</ul>}
        {(q.type === 'tf' || q.type === 'fill' || q.type === 'open') && <div className="text-sm text-emerald-600 font-semibold mb-2">Réponse : {Array.isArray(q.answer) ? q.answer.join(' / ') : String(q.answer)}</div>}
        <div className="text-sm text-muted mb-3">{q.explanation}</div>
        <div className="flex flex-wrap gap-2">{q.status !== 'published' && <button className="btn bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 !py-1.5" onClick={() => patch(q.id, { status: 'published', validated: true })}><Check className="w-4 h-4" />Publier</button>}
          {q.status === 'published' && !q.validated && <button className="btn bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 !py-1.5" onClick={() => patch(q.id, { validated: true })}><Check className="w-4 h-4" />Marquer validée</button>}
          {q.status !== 'rejected' && <button className="btn-danger !py-1.5" onClick={() => patch(q.id, { status: 'rejected' })}><X className="w-4 h-4" />Rejeter</button>}
          <button className="btn-soft !py-1.5" onClick={() => setEd({ ...q })}><Pencil className="w-4 h-4" />Modifier</button>
          <button className="btn-ghost !py-1.5 ml-auto" onClick={() => confirm('Supprimer définitivement ?') && api(`/admin/questions/${q.id}`, { method: 'DELETE' }).then(reload)}><Trash2 className="w-4 h-4" /></button></div></div>)}</div>}
    {cards && cards.length > 0 && <div><h3 className="font-bold mb-3">Flashcards en attente ({cards.length})</h3><div className="grid md:grid-cols-2 gap-3">{cards.map(c => <div key={c.id} className="card p-4 text-sm"><div className="font-semibold">{c.front}</div><div className="text-muted mb-3">{c.back}</div><div className="flex gap-2"><button className="btn bg-emerald-500/10 text-emerald-700 !py-1.5" onClick={() => api(`/admin/cards/${c.id}?status=published`, { method: 'PATCH' }).then(rc)}><Check className="w-4 h-4" />Publier</button><button className="btn-danger !py-1.5" onClick={() => api(`/admin/cards/${c.id}?status=rejected`, { method: 'PATCH' }).then(rc)}><X className="w-4 h-4" />Rejeter</button></div></div>)}</div></div>}
    <Modal open={!!ed} onClose={() => setEd(null)} title="Modifier la question" wide>{ed && <form className="space-y-3" onSubmit={e => { e.preventDefault(); patch(ed.id, { prompt: ed.prompt, explanation: ed.explanation, difficulty: ed.difficulty }); setEd(null) }}>
      <Field label="Énoncé"><textarea className="input" value={ed.prompt} onChange={e => setEd({ ...ed, prompt: e.target.value })} /></Field><Field label="Explication"><textarea className="input" value={ed.explanation} onChange={e => setEd({ ...ed, explanation: e.target.value })} /></Field>
      <Field label="Difficulté"><select className="input" value={ed.difficulty} onChange={e => setEd({ ...ed, difficulty: e.target.value })}><option value="easy">Facile</option><option value="medium">Moyen</option><option value="hard">Difficile</option></select></Field><button className="btn-primary w-full">Enregistrer</button></form>}</Modal></div>
}

function Docs() {
  const toast = useToast(); const { data, loading, reload } = useAsync<any[]>(() => api('/admin/documents'))
  if (loading) return <Loading />
  return <div className="space-y-4"><button className="btn-soft" onClick={() => api('/admin/reindex', { method: 'POST' }).then(() => toast('Index de recherche reconstruit'))}><RefreshCw className="w-4 h-4" />Reconstruire l'index de recherche</button>
    <div className="card overflow-x-auto"><table className="w-full text-sm"><thead className="bg-soft text-left text-xs uppercase text-muted"><tr><th className="p-3">Document</th><th className="p-3">Propriétaire</th><th className="p-3">Pages</th><th className="p-3">Statut</th><th className="p-3">Alertes</th></tr></thead><tbody>{data!.map(d => <tr key={d.id} className="border-t border-line"><td className="p-3 font-medium">{d.title}</td><td className="p-3 text-muted">{d.owner}</td><td className="p-3">{d.pages}</td><td className="p-3">{d.status}</td><td className="p-3">{d.n_warnings || '—'}</td></tr>)}</tbody></table></div></div>
}

export default function Admin() {
  const { user } = useAuth(); const [tab, setTab] = useState('regs')
  if (user?.role !== 'admin') return <Navigate to="/app" replace />
  return <><PageHeader title="Administration" sub="Contenus, utilisateurs et validation des questions générées." />
    <div className="mb-6"><Tabs value={tab} onChange={setTab} items={[{ id: 'regs', label: 'Inscriptions', icon: 'UserPlus' }, { id: 'overview', label: "Vue d'ensemble", icon: 'LayoutDashboard' }, { id: 'content', label: 'Modules & chapitres', icon: 'Library' }, { id: 'questions', label: 'Validation', icon: 'ShieldCheck' }, { id: 'users', label: 'Utilisateurs', icon: 'Users' }, { id: 'docs', label: 'Documents', icon: 'FileText' }]} /></div>
    {tab === 'regs' && <Registrations />}{tab === 'overview' && <Overview />}{tab === 'content' && <Content />}{tab === 'questions' && <Questions />}{tab === 'users' && <Users />}{tab === 'docs' && <Docs />}</>
}
