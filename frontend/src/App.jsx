import { useState } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import LoadingPage from './pages/LoadingPage'
import HomePage from './pages/HomePage'
import DashboardPage from './pages/DashboardPage'
import ArchitecturePage from './pages/ArchitecturePage'

export default function App() {
  const [booted, setBooted] = useState(false)

  if (!booted) {
    return <LoadingPage onComplete={() => setBooted(true)} />
  }

  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/demo" element={<DashboardPage />} />
      <Route path="/architecture" element={<ArchitecturePage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
