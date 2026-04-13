import { Routes, Route, NavLink } from 'react-router-dom'
import ItemsPage from './pages/ItemsPage'
import StatusPage from './pages/StatusPage'

export default function App() {
  const navClass = ({ isActive }: { isActive: boolean }) =>
    `px-4 py-2 rounded-md text-sm font-medium transition-colors ${
      isActive
        ? 'bg-indigo-600 text-white'
        : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
    }`

  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <span className="text-xl font-bold text-indigo-600 tracking-tight">Haiku</span>
          <nav className="flex gap-2">
            <NavLink to="/" end className={navClass}>
              Items
            </NavLink>
            <NavLink to="/status" className={navClass}>
              Status
            </NavLink>
          </nav>
        </div>
      </header>

      <main className="flex-1 max-w-5xl mx-auto w-full px-4 py-8">
        <Routes>
          <Route path="/" element={<ItemsPage />} />
          <Route path="/status" element={<StatusPage />} />
        </Routes>
      </main>

      <footer className="border-t border-gray-200 bg-white py-4 text-center text-xs text-gray-400">
        Haiku &copy; {new Date().getFullYear()}
      </footer>
    </div>
  )
}
