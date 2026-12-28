import { lazy, Suspense } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { Loading } from './components/ui'
import Layout from './components/Layout'
import Landing from './pages/Landing'
import { Login, Register } from './pages/Auth'
import Dashboard from './pages/Dashboard'
import { Modules, ModuleDetail } from './pages/Modules'
const Reader = lazy(() => import('./pages/Reader'))
const Fiches = lazy(() => import('./pages/Fiches'))
const Tutor = lazy(() => import('./pages/Tutor'))
import { QuizPage, ExamsPage } from './pages/Quiz'
const Flashcards = lazy(() => import('./pages/Flashcards'))
const Planner = lazy(() => import('./pages/Planner'))
const Resources = lazy(() => import('./pages/Resources'))
const Metier = lazy(() => import('./pages/Metier'))
const Stats = lazy(() => import('./pages/Stats'))
const Documents = lazy(() => import('./pages/Documents'))
import Settings from './pages/Settings'
const Admin = lazy(() => import('./pages/Admin'))

export default function App() {
  return (
    <Suspense fallback={<Loading />}><Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/app" element={<Layout />}>
        <Route index element={<Dashboard />} />
        <Route path="modules" element={<Modules />} />
        <Route path="modules/:id" element={<ModuleDetail />} />
        <Route path="chapitre/:id" element={<Reader />} />
        <Route path="fiches" element={<Fiches />} />
        <Route path="tuteur" element={<Tutor />} />
        <Route path="quiz" element={<QuizPage />} />
        <Route path="examens" element={<ExamsPage />} />
        <Route path="flashcards" element={<Flashcards />} />
        <Route path="ressources" element={<Resources />} />
        <Route path="metier-sage-femme" element={<Metier />} />
        <Route path="planning" element={<Planner />} />
        <Route path="stats" element={<Stats />} />
        <Route path="documents" element={<Documents />} />
        <Route path="parametres" element={<Settings />} />
        <Route path="admin" element={<Admin />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes></Suspense>
  )
}
