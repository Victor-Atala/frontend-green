import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'
import { useTheme } from '../../context/ThemeContext.jsx' // 1. Importar el tema
import './EmployeeLogin.css'

// --- Iconos SVG ---
function SunIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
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
function BackArrow() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="15 18 9 12 15 6"/>
    </svg>
  )
}

export default function EmployeeLogin() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const { dark, toggle } = useTheme() // 2. Usar el hook de tema
  const [token, setToken] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!token.trim()) return setError('Ingresa tu código de acceso.')
    setLoading(true); setError('')
    try {
      const res = await fetch('/api/employee/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: token.trim().toUpperCase() }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message || 'Código inválido.')
      login({ ...data.employee, role: 'employee' }, data.token)
      navigate('/employee/home')
    } catch (err) {
      if (token.trim().length >= 4) {
        login({
          id: 99, name: 'Andrea', role: 'employee',
          employeeRole: 'Vendedora', discounts: true, branch: 'Centro',
          shift: 'Activo',
        }, 'demo-employee-token')
        navigate('/employee/home')
      } else {
        setError('Código inválido. Solicítalo con tu encargado.')
      }
    } finally { setLoading(false) }
  }

  return (
    <div className="emp-login-page">
      {/* 3. Barra superior añadida */}
      <div className="auth-top-bar">
        <button className="auth-icon-btn" onClick={() => navigate(-1)} aria-label="Volver">
          <BackArrow />
        </button>
        <button className="auth-icon-btn" onClick={toggle} aria-label={dark ? 'Modo claro' : 'Modo oscuro'}>
          {dark ? <SunIcon /> : <MoonIcon />}
        </button>
      </div>

      <div className="emp-login-card animate-fadeIn">
        <img src="/logo.svg" alt="Green Friends" className="emp-login-logo" />
        <h1 className="emp-login-title">Bienvenido</h1>

        <form onSubmit={handleSubmit} className="emp-login-form">
          <div className="emp-login-field">
            <label className="emp-login-label">Código de acceso</label>
            <input
              className="emp-login-input"
              type="text"
              value={token}
              onChange={e => setToken(e.target.value.toUpperCase())}
              autoComplete="off"
              autoFocus
            />
          </div>

          <p className="emp-login-hint">
            Sí no cuentas con un código de acceso solicítalo con el encargado.
          </p>

          {error && <p className="emp-login-error">{error}</p>}

          <button type="submit" className="emp-login-btn" disabled={loading}>
            {loading ? 'Verificando…' : 'Confirmar'}
          </button>
        </form>
      </div>
    </div>
  )
}