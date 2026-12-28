import { Link } from 'react-router-dom'
import { Logo, Icon } from '../components/ui'
import { useAuth } from '../lib/auth'
import { ArrowRight, Moon, Sun } from 'lucide-react'

const FEATS = [
  ['NotebookText', 'Fiches fidèles à vos cours', 'Chaque notion renvoie à la page ou à la diapositive d\'origine du professeur. Rien n\'est inventé.'],
  ['Bot', 'Tuteur IA avec sources', 'Recherche dans vos documents (RAG), réponses en français ou en arabe, avec références de pages.'],
  ['ListChecks', 'QCM & examens blancs', '7 types de questions, chrono, correction détaillée, chapitres faibles et programme de révision.'],
  ['Layers', 'Flashcards à répétition espacée', 'Algorithme SM-2 : À apprendre, En cours, Maîtrisé, avec suivi de rétention.'],
  ['CalendarDays', 'Planning intelligent', 'Dates d\'examens, priorités, temps quotidien : un plan généré, modifiable à la main.'],
  ['FileUp', 'Importez vos supports', 'PDF, PPTX, DOCX, images et scans (OCR) : extraction, recherche et génération.'],
]
const STEPS = ['Importez ou ouvrez vos cours', 'Lisez, fiches et flashcards', 'Entraînez-vous : QCM et examens blancs', 'Suivez vos progrès et corrigez vos points faibles']

export default function Landing() {
  const { user, update } = useAuth()
  const dark = document.documentElement.classList.contains('dark')
  const toggle = () => { const t = dark ? 'light' : 'dark'; document.documentElement.classList.toggle('dark', t === 'dark'); localStorage.setItem('edusmart.theme', t); if (user) update({ theme: t as any }); else window.dispatchEvent(new Event('resize')) }
  return (
    <div className="min-h-full">
      <section className="relative overflow-hidden bg-gradient-to-br from-night-950 via-night-800 to-[#3b2a9a] text-white">
        <div className="absolute inset-0 hero-grid opacity-60" />
        <div className="absolute -top-40 -right-40 w-[600px] h-[600px] rounded-full bg-violet2-500/30 blur-3xl" /><div className="absolute -bottom-52 -left-32 w-[500px] h-[500px] rounded-full bg-sky2-500/25 blur-3xl" />
        <header className="relative max-w-6xl mx-auto px-5 py-5 flex items-center justify-between">
          <Logo light />
          <div className="flex items-center gap-2">
            <button onClick={toggle} className="p-2 rounded-xl hover:bg-white/10" aria-label="Thème">{dark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}</button>
            {user ? <Link to="/app" className="btn bg-white text-night-900 hover:bg-sky2-100">Mon espace</Link> : <><Link to="/login" className="btn text-white hover:bg-white/10">Connexion</Link><Link to="/register" className="btn bg-white text-night-900 hover:bg-sky2-100">Créer un compte</Link></>}
          </div>
        </header>
        <div className="relative max-w-6xl mx-auto px-5 pt-14 pb-28 grid lg:grid-cols-[1.1fr_.9fr] gap-12 items-center">
          <div className="animate-up">
            <span className="chip bg-white/10 text-sky2-100 backdrop-blur mb-5"><Icon name="Sparkles" className="w-3 h-3" />Plateforme de préparation aux examens</span>
            <h1 className="text-4xl sm:text-6xl font-extrabold leading-[1.05]">Révisez avec <span className="bg-gradient-to-r from-sky2-300 to-violet2-300 bg-clip-text text-transparent">vos vrais cours</span>, pas avec du contenu inventé.</h1>
            <p className="mt-5 text-lg text-sky2-100/85 max-w-xl">EduSmart transforme les supports de vos professeurs en fiches, QCM, flashcards et examens blancs, avec la page source à chaque fois, et distingue toujours le cours des compléments externes.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to={user ? '/app' : '/register'} className="btn bg-white text-night-900 hover:bg-sky2-100 !px-6 !py-3.5 text-base">Commencer gratuitement <ArrowRight className="w-4 h-4" /></Link>
              <Link to="/login" className="btn bg-white/10 text-white hover:bg-white/20 !px-6 !py-3.5 text-base backdrop-blur">J'ai déjà un compte</Link>
            </div>
            <div className="mt-10 flex flex-wrap gap-x-8 gap-y-3 text-sm text-sky2-100/80">
              {['4 modules intégrés', 'Références de pages', 'Français · العربية', 'Mode sombre'].map(t => <span key={t} className="flex items-center gap-1.5"><Icon name="Check" className="w-4 h-4 text-emerald-300" />{t}</span>)}
            </div>
          </div>
          <div className="relative hidden lg:block animate-up" style={{ animationDelay: '.15s' }}>
            <div className="rounded-3xl bg-white/10 backdrop-blur border border-white/20 p-5 shadow-pop rotate-1">
              <div className="flex items-center justify-between mb-4"><div className="font-bold">Embryologie · Fécondation</div><span className="chip bg-emerald-400/20 text-emerald-200">Cours · p.31</span></div>
              <div className="rounded-2xl bg-white text-night-900 p-4 mb-3"><div className="text-xs font-semibold text-slate-500 mb-1">Question 3/10</div><div className="font-semibold mb-3">Un gamète humain contient :</div>
                {['23 chromosomes', '46 chromosomes', '92 chromosomes'].map((o, i) => <div key={o} className={`rounded-xl border px-3 py-2 text-sm mb-1.5 ${i === 0 ? 'border-emerald-400 bg-emerald-50 font-semibold' : 'border-slate-200'}`}>{o}</div>)}</div>
              <div className="grid grid-cols-3 gap-2 text-center">{[['78%', 'Maîtrise'], ['12 j', 'Avant l\'examen'], ['47', 'Cartes dues']].map(([a, b]) => <div key={b} className="rounded-xl bg-white/10 py-2.5"><div className="font-display font-extrabold text-xl">{a}</div><div className="text-[11px] text-sky2-100/80">{b}</div></div>)}</div>
            </div>
          </div>
        </div>
      </section>
      <section className="max-w-6xl mx-auto px-5 -mt-12 relative">
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">{FEATS.map(([i, t, d], k) => (
          <div key={t} className="card p-6 hover:-translate-y-1 hover:shadow-pop transition animate-up" style={{ animationDelay: `${k * 60}ms` }}>
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-sky2-400/20 to-violet2-500/25 grid place-items-center text-brand mb-4"><Icon name={i} className="w-5 h-5" /></div>
            <h3 className="font-bold mb-1.5">{t}</h3><p className="text-sm text-muted leading-relaxed">{d}</p></div>))}</div>
      </section>
      <section className="max-w-6xl mx-auto px-5 py-20 grid lg:grid-cols-2 gap-10 items-center">
        <div><h2 className="text-3xl font-extrabold mb-3">Honnête par conception</h2>
          <p className="text-muted mb-5">Chaque contenu porte une étiquette d'origine. Vous savez toujours ce qui vient de votre professeur, ce qui en est dérivé, et ce qui est un complément externe.</p>
          <div className="space-y-3 text-sm">
            {[['GraduationCap', 'Cours du professeur', 'Repris fidèlement des supports, avec la page.'], ['FileCheck2', 'Dérivé du cours', 'Rédigé à partir d\'un passage cité, à valider.'], ['Globe', 'Source externe', 'PubMed, OMS… toujours référencée avec la date de consultation.']].map(([i, a, b]) => (
              <div key={a} className="flex gap-3 items-start"><div className="w-9 h-9 rounded-lg bg-soft grid place-items-center text-brand shrink-0"><Icon name={i} className="w-4 h-4" /></div><div><b>{a}</b><div className="text-muted">{b}</div></div></div>))}</div></div>
        <div className="card p-6"><h3 className="font-bold mb-4">Votre boucle de révision</h3>{STEPS.map((s, i) => (
          <div key={s} className="flex items-center gap-4 py-3 border-b border-line last:border-0"><div className="w-8 h-8 rounded-full bg-gradient-to-br from-night-700 to-violet2-500 text-white grid place-items-center font-bold text-sm">{i + 1}</div><span className="font-medium">{s}</span></div>))}</div>
      </section>
      <footer className="border-t border-line py-8 text-center text-xs text-muted">EduSmart — Your Intelligent Learning Platform · Les contenus pédagogiques proviennent des supports fournis par les enseignants.</footer>
    </div>
  )
}
