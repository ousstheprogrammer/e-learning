import { Fragment, ReactNode } from 'react'
// Rendu markdown minimal et sûr (pas de HTML injecté) : titres, listes, gras, italique, code.
const inline = (t: string): ReactNode[] => t.split(/(\*\*[^*]+\*\*|\*[^*\n]+\*|`[^`]+`|\[C\d+\])/g).map((p, i) => {
  if (p.startsWith('**')) return <b key={i}>{p.slice(2, -2)}</b>
  if (p.startsWith('`')) return <code key={i} className="px-1 rounded bg-soft text-[0.9em]">{p.slice(1, -1)}</code>
  if (/^\[C\d+\]$/.test(p)) return <sup key={i} className="chip bg-violet2-500/15 text-violet2-600 dark:text-violet2-300 !px-1.5 mx-0.5">{p.slice(1, -1)}</sup>
  if (p.startsWith('*') && p.length > 2) return <i key={i}>{p.slice(1, -1)}</i>
  return <Fragment key={i}>{p}</Fragment>
})
export default function Md({ text, rtl }: { text: string; rtl?: boolean }) {
  const lines = text.split('\n'); const out: ReactNode[] = []; let list: string[] = []; let ordered = false
  const flush = () => { if (list.length) { const L = list.map((x, i) => <li key={i}>{inline(x)}</li>); out.push(ordered ? <ol key={out.length} className="list-decimal pl-5 space-y-1 my-2">{L}</ol> : <ul key={out.length} className="list-disc pl-5 space-y-1 my-2">{L}</ul>); list = [] } }
  lines.forEach(l => {
    const b = l.match(/^\s*[-*•]\s+(.*)/), n = l.match(/^\s*\d+[.)]\s+(.*)/), h = l.match(/^(#{1,4})\s+(.*)/)
    if (b) { if (ordered) flush(); ordered = false; list.push(b[1]) } else if (n) { if (!ordered) flush(); ordered = true; list.push(n[1]) }
    else { flush(); if (h) out.push(<h4 key={out.length} className="font-bold mt-3 mb-1">{inline(h[2])}</h4>); else if (l.trim()) out.push(<p key={out.length} className="my-1.5">{inline(l)}</p>) }
  })
  flush()
  return <div dir={rtl ? 'rtl' : undefined} className="text-sm leading-relaxed">{out}</div>
}
