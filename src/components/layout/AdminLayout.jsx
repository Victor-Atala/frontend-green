import { useState, useRef, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'
import { useClub } from '../../context/ClubContext.jsx'
import { useTheme } from '../../context/ThemeContext.jsx'
import './AdminLayout.css'

const NAV_ITEMS = [
  { label: 'Resumen',        icon: '📊', path: '/home' },
  { label: 'Personal',       icon: '👥', path: '/staff' },
  { label: 'Inventario',     icon: '📦', path: '/inventory' },
  { label: 'Perfil',         icon: '👤', path: '/profile' },
  { label: 'Recomendaciones',icon: '📋', path: '/referrals' },
  { label: 'Lealtad',        icon: '🤝', path: '/loyalty' },
  { label: 'Tickets',        icon: '🧾', path: '/tickets' },
]

export default function AdminLayout({ children }) {
  const navigate = useNavigate()
  const location = useLocation()
  const { user, logout } = useAuth()
  const { club } = useClub()
  const { dark, toggle } = useTheme()
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef(null)

  // Close on outside click
  useEffect(() => {
    const handler = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  const handleNav = (path) => {
    navigate(path)
    setMenuOpen(false)
  }

  return (
    <div className="admin-root">
      {/* Header */}
      <header className="admin-header">
        <button className="admin-header-btn" onClick={() => setMenuOpen(o => !o)} aria-label="Menú">
          <span className="hamburger-icon">
            <span /><span /><span />
          </span>
        </button>

        <h1 className="admin-header-title">{club?.name || 'Club'}</h1>

        <button className="admin-header-btn" onClick={handleLogout} aria-label="Cerrar sesión">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
            <polyline points="16 17 21 12 16 7"/>
            <line x1="21" y1="12" x2="9" y2="12"/>
          </svg>
        </button>
      </header>

      {/* Sidebar overlay */}
      {menuOpen && (
        <div className="admin-sidebar-overlay" onClick={() => setMenuOpen(false)} />
      )}

      {/* Sidebar */}
      <nav ref={menuRef} className={`admin-sidebar ${menuOpen ? 'open' : ''}`}>
        <div className="admin-sidebar-header">
          <span className="admin-sidebar-title">Menú</span>
          <span className="admin-sidebar-hamburger">
            <span /><span /><span />
          </span>
        </div>

        {NAV_ITEMS.map(item => (
          <button
            key={item.path}
            className={`admin-nav-item ${location.pathname === item.path ? 'active' : ''}`}
            onClick={() => handleNav(item.path)}
          >
            <span className="admin-nav-label">{item.label}</span>
            <span className="admin-nav-icon">{item.icon}</span>
          </button>
        ))}

        <div className="admin-sidebar-spacer" />

        <div className="admin-dark-toggle">
          <span className="admin-nav-label" style={{ fontSize: 14 }}>Modo oscuro</span>
          <button
            className={`toggle-switch ${dark ? 'on' : ''}`}
            onClick={toggle}
            aria-label="Modo oscuro"
          >
            <span className="toggle-thumb" />
          </button>
        </div>
      </nav>

      {/* Content */}
      <main className={`admin-content ${menuOpen ? 'blurred' : ''}`}>
        {children}
      </main>
    </div>
  )
}
