import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTheme } from '../../context/ThemeContext.jsx'
import { authService } from '../../services/api.js'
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

export default function RecoverPassword() {
  const navigate = useNavigate()
  const { dark, toggle } = useTheme()
  const [email, setEmail] = useState('')
  const [token, setToken] = useState('')
  const [loadingToken, setLoadingToken] = useState(false)
  const [loadingRecover, setLoadingRecover] = useState(false)
  const [error, setError] = useState('')
  const [msg, setMsg] = useState('')
  const [devToken, setDevToken] = useState('')

  const requestToken = async () => {
    if (!email) return setError('Ingresa tu correo primero.')
    setLoadingToken(true); setError(''); setMsg(''); setDevToken('')
    try {
      const { data } = await authService.requestToken(email)
      if (data.devToken) {
        setDevToken(data.devToken)
        setToken(data.devToken)
        setMsg('Sin SMTP: token visible abajo. En producción llegará al correo.')
      } else {
        setMsg('Token enviado a tu correo.')
      }
    } catch (err) {
      setError(err.response?.data?.message || 'No se pudo enviar el token.')
    } finally { setLoadingToken(false) }
  }

  const handleRecover = async (e) => {
    e.preventDefault()
    if (!email || !token) return setError('Completa todos los campos.')
    setLoadingRecover(true); setError('')
    try {
      await authService.recoverPassword(email, token, null)
      navigate('/new-password', { state: { email, token } })
    } catch (err) {
      setError(err.response?.data?.message || 'Token inválido o expirado.')
    } finally { setLoadingRecover(false) }
  }

  return (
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

        <h1 className="auth-heading">Recuperar contraseña</h1>

        <form onSubmit={handleRecover} className="auth-form">
          <Input
            label="Correo electrónico"
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="correo@ejemplo.com"
            required
          />

          <div className="auth-token-col">
            <Input
              label="Token"
              type="text"
              value={token}
              onChange={e => setToken(e.target.value)}
              placeholder="Ingresa el token"
            />
            {/* Botón propio — texto/fondo fijos para no depender del tema */}
            <button
              type="button"
              className="auth-token-btn"
              onClick={requestToken}
              disabled={loadingToken}
            >
              {loadingToken ? 'Enviando…' : 'Solicitar token'}
            </button>
          </div>

          {devToken && (
            <div className="auth-dev-token">
              <span className="auth-dev-token-label">Token (modo dev — sin SMTP)</span>
              <span className="auth-dev-token-code">{devToken}</span>
            </div>
          )}

          {msg && <p className="auth-success">{msg}</p>}
          {error && <p className="auth-error">{error}</p>}

          <div className="auth-actions">
            <Button
              type="submit"
              variant="primary"
              size="lg"
              loading={loadingRecover}
              disabled={!email || !token}
              style={{ width: '100%' }}
            >
              Recuperar contraseña
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}