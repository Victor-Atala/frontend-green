import { useNavigate } from 'react-router-dom'
import { useTheme } from '../../context/ThemeContext.jsx'
import './SelectRole.css'

function SunIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="5"/>
      <line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/>
      <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
      <line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/>
      <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
    </svg>
  )
}
function MoonIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
    </svg>
  )
}

export default function SelectRole() {
  const navigate = useNavigate()
  const { dark, toggle } = useTheme()

  return (
    <div className={`role-page ${dark ? 'role-dark' : 'role-light'}`}>
      <button className="role-theme-btn" onClick={toggle} aria-label={dark ? 'Modo claro' : 'Modo oscuro'}>
        {dark ? <SunIcon /> : <MoonIcon />}
      </button>

      <div className="role-logo">
        <img src={dark ? '/logo.svg' : '/logo-dark.svg'} alt="Green Friends" className="role-logo-img" />
      </div>

      <h1 className="role-title">¿Quién nos visita?</h1>

      <div className="role-cards">
        <button className="role-card animate-fadeIn" style={{ animationDelay: '0.1s' }} onClick={() => navigate('/login')}>
          <div className="role-card-avatar">
            <svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="40" cy="28" r="16" fill="#111"/>
              <path d="M8 72c0-17.673 14.327-32 32-32s32 14.327 32 32" fill="#111"/>
              <rect x="30" y="52" width="20" height="6" rx="2" fill="#111"/>
              <path d="M28 44l4-6h16l4 6" fill="#111"/>
            </svg>
          </div>
          <span className="role-card-label">Encargado</span>
        </button>

        <button className="role-card animate-fadeIn" style={{ animationDelay: '0.2s' }} onClick={() => navigate('/employee')}>
          <div className="role-card-avatar">
            <svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="40" cy="26" r="18" fill="#111"/>
              <path d="M6 74c0-18.778 15.222-34 34-34s34 15.222 34 34" fill="#111"/>
            </svg>
          </div>
          <span className="role-card-label">Empleado</span>
        </button>
      </div>
    </div>
  )
}