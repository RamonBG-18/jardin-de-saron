import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import StorePage from './pages/StorePage'

// El panel se carga aparte para no hacer más pesada la tienda.
const AdminPage = lazy(() => import('./features/admin/AdminPage'))

export default function App() {
  return (
    <Suspense fallback={null}>
      <Routes>
        <Route path="/" element={<StorePage />} />
        <Route path="/admin" element={<AdminPage />} />
        <Route path="*" element={<StorePage />} />
      </Routes>
    </Suspense>
  )
}
