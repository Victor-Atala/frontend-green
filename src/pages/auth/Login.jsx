import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'
import { useTheme } from '../../context/ThemeContext.jsx'
import { authService } from '../../services/api.js'
import Input from '../../components/ui/Input.jsx'
import Button from '../../components/ui/Button.jsx'
import './AuthPages.css'

function SunIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="5"/>
      <line x1="12" y1="1" x2="12" y2="3"/>
      <line x1="12" y1="21" x2="12" y2="23"/>
      <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/>
      <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
      <line x1="1" y1="12" x2="3" y2="12"/>
      <line x1="21" y1="12" x2="23" y2="12"/>
      <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/>
      <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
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

export default function Login() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const { dark, toggle } = useTheme()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.email || !form.password) return setError('Completa todos los campos.')
    setLoading(true); setError('')
    try {
      const { data } = await authService.login(form.email, form.password)
      login(data.user, data.token)
      navigate('/select-club')
    } catch (err) {
      setError(err.response?.data?.message || 'Credenciales incorrectas.')
    } finally { setLoading(false) }
  }

  return (
    <div className="auth-page green">
      {/* Barra superior: flecha atrás + toggle tema — siempre visibles */}
      <div className="auth-top-bar">
        <button className="auth-icon-btn" onClick={() => navigate(-1)} aria-label="Volver">
          <BackArrow />
        </button>
        <button className="auth-icon-btn" onClick={toggle} aria-label={dark ? 'Modo claro' : 'Modo oscuro'}>
          {dark ? <SunIcon /> : <MoonIcon />}
        </button>
      </div>

      <div className="auth-card animate-fadeIn">
        <div className="auth-logo-wrap">
          <img src="/logo-dark.svg" alt="Green Friends" className="auth-logo-dark" />
        </div>

        <h1 className="auth-heading">Bienvenido</h1>

        <form onSubmit={handleSubmit} className="auth-form">
          <Input
            label="Correo electrónico"
            type="email"
            value={form.email}
            onChange={set('email')}
            placeholder="correo@ejemplo.com"
            required
          />
          <Input
            label="Contraseña"
            type="password"
            value={form.password}
            onChange={set('password')}
            placeholder="••••••••"
            required
          />
          {error && <p className="auth-error">{error}</p>}

          <Link to="/recover-password" className="auth-link">¿Olvidaste tu contraseña?</Link>

          <div className="auth-actions">
            <Button type="submit" variant="primary" size="lg" loading={loading} style={{ flex: 1 }}>
              Iniciar sesión
            </Button>
            <Button type="button" variant="primary" size="lg" onClick={() => navigate('/register')} style={{ flex: 1 }}>
              Registrar
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}