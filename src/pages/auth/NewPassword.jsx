import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { authService } from '../../services/api.js'
import Input from '../../components/ui/Input.jsx'
import Button from '../../components/ui/Button.jsx'
import './AuthPages.css'

export default function NewPassword() {
  const navigate = useNavigate()
  const { state } = useLocation()
  const [form, setForm] = useState({ password: '', confirm: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.password || !form.confirm) return setError('Completa todos los campos.')
    if (form.password !== form.confirm) return setError('Las contraseñas no coinciden.')
    if (form.password.length < 6) return setError('Mínimo 6 caracteres.')

    setLoading(true); setError('')
    try {
      await authService.recoverPassword(state?.email, state?.token, form.password)
      navigate('/login')
    } catch (err) {
      setError(err.response?.data?.message || 'Error al actualizar contraseña.')
    } finally { setLoading(false) }
  }

  const allFilled = form.password && form.confirm

  return (
    <div className="auth-page green">
      <div className="auth-card animate-fadeIn">
        <div className="auth-logo-wrap">
          <img src="/logo-dark.svg" alt="Green Friends" className="auth-logo-dark" />
        </div>

        <h1 className="auth-heading">Nueva contraseña</h1>

        <form onSubmit={handleSubmit} className="auth-form">
          <Input label="Contraseña" type="password" value={form.password} onChange={set('password')} placeholder="Nueva contraseña" required />
          <Input label="Confirmar contraseña" type="password" value={form.confirm} onChange={set('confirm')} placeholder="Repite la contraseña" required />

          {error && <p className="auth-error">{error}</p>}

          <div className="auth-actions" style={{ marginTop: 8 }}>
            <Button type="submit" variant="primary" size="lg" loading={loading} disabled={!allFilled}>
              Confirmar
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
