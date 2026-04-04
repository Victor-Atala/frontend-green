import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { authService } from '../../services/api.js'
import { useAuth } from '../../context/AuthContext.jsx'
import { useTheme } from '../../context/ThemeContext.jsx'
import Input from '../../components/ui/Input.jsx'
import Button from '../../components/ui/Button.jsx'
import './AuthPages.css'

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
function BackArrow() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="15 18 9 12 15 6"/>
    </svg>
  )
}

export default function Register() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const { dark, toggle } = useTheme()
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name || !form.email || !form.password || !form.confirm)
      return setError('Completa todos los campos.')
    if (form.password !== form.confirm)
      return setError('Las contraseñas no coinciden.')
    if (form.password.length < 6)
      return setError('La contraseña debe tener al menos 6 caracteres.')

    setLoading(true); setError('')
    try {
      const { data } = await authService.register(form.name, form.email, form.password)
      login(data.user, data.token)
      navigate('/select-club')
    } catch (err) {
      setError(err.response?.data?.message || 'Error al registrar. Intenta de nuevo.')
    } finally { setLoading(false) }
  }

  const allFilled = form.name && form.email && form.password && form.confirm

  return (
    /* "green" = verde en light, negro en dark — igual que Login */
    <div className="auth-page green">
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

        <h1 className="auth-heading">Regístrate</h1>

        <form onSubmit={handleSubmit} className="auth-form">
          <Input label="Nombre" type="text" value={form.name} onChange={set('name')} placeholder="Tu nombre completo" required />
          <Input label="Correo electrónico" type="email" value={form.email} onChange={set('email')} placeholder="correo@ejemplo.com" required />
          <Input label="Contraseña" type="password" value={form.password} onChange={set('password')} placeholder="Mínimo 6 caracteres" required />
          <Input label="Confirmar contraseña" type="password" value={form.confirm} onChange={set('confirm')} placeholder="Repite tu contraseña" required />

          {error && <p className="auth-error">{error}</p>}

          <div className="auth-actions" style={{ marginTop: 8 }}>
            <Button
              type="submit"
              variant="primary"
              size="lg"
              loading={loading}
              disabled={!allFilled}
              style={{ width: '100%' }}
            >
              Crear cuenta
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}