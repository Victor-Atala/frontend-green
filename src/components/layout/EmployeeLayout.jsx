import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'
import { useClub } from '../../context/ClubContext.jsx'
import './EmployeeLayout.css'

export default function EmployeeLayout({ children, title, backTo }) {
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const { club } = useClub()

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <div className="emp-layout">
      <header className="emp-header">
        {backTo ? (
          <button className="emp-header-btn" onClick={() => navigate(backTo)} aria-label="Volver">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <polyline points="15 18 9 12 15 6"/>
            </svg>
          </button>
        ) : <span className="emp-header-spacer" />}

        <div className="emp-header-center">
          <span className="emp-header-title">{title || club?.name || user?.branch || 'Club'}</span>
          {user?.name && <span className="emp-header-user">{user.name}</span>}
        </div>

        <button className="emp-header-btn" onClick={handleLogout} aria-label="Salir">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
            <polyline points="16 17 21 12 16 7"/>
            <line x1="21" y1="12" x2="9" y2="12"/>
          </svg>
        </button>
      </header>

      <main className="emp-content">
        {children}
      </main>
    </div>
  )
}
