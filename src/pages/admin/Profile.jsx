import { useState, useEffect } from 'react'
import AdminLayout from '../../components/layout/AdminLayout.jsx'
import { useAuth } from '../../context/AuthContext.jsx'
import { profileService } from '../../services/api.js'
import Input from '../../components/ui/Input.jsx'
import Button from '../../components/ui/Button.jsx'
import Modal from '../../components/ui/Modal.jsx'
import { useNavigate } from 'react-router-dom'
import './Profile.css'

export default function Profile() {
  const { user, updateUser } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    password: '',
  })
  const [notifModal, setNotifModal] = useState(false)
  const [notifEnabled, setNotifEnabled] = useState(user?.notifications ?? null)
  const [loading, setLoading] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')

  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }))

  const handleSave = async () => {
    setLoading(true); setError(''); setSaved(false)
    try {
      const payload = { name: form.name, email: form.email, notifications: notifEnabled }
      if (form.password) payload.password = form.password
      await profileService.update(payload)
      updateUser({ name: form.name, email: form.email, notifications: notifEnabled })
      setSaved(true)
      setTimeout(() => setSaved(false), 2500)
    } catch (err) {
      setError(err.response?.data?.message || 'Error al guardar.')
    } finally { setLoading(false) }
  }

  const handleNotifChoice = (choice) => {
    setNotifEnabled(choice)
    setNotifModal(false)
  }

  return (
    <AdminLayout>
      <div className="profile-page animate-fadeIn">
        <h2 className="profile-title">Perfil de: <span className="profile-name">{user?.name || ''}</span></h2>

        <div className="profile-form">
          <Input label="Nombre" value={form.name} onChange={set('name')} placeholder="Tu nombre" />
          <Input label="Correo" type="email" value={form.email} onChange={set('email')} placeholder="correo@ejemplo.com" />
          <div>
            <label className="gf-input-label">Cambiar contraseña</label>
            <button
              type="button"
              className="profile-password-btn"
              onClick={() => navigate('/recover-password')}
            >
              Ir a recuperar contraseña →
            </button>
          </div>

          <button
            type="button"
            className="profile-notif-btn"
            onClick={() => setNotifModal(true)}
          >
            <span>Configuración de Notificaciones</span>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <circle cx="12" cy="12" r="3"/>
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>
            </svg>
          </button>

          {notifEnabled !== null && (
            <p className="profile-notif-status">
              Notificaciones de stock: <strong>{notifEnabled ? '✅ Activadas' : '❌ Desactivadas'}</strong>
            </p>
          )}

          {error && <p className="auth-error">{error}</p>}
          {saved && <p style={{ color: 'var(--green-dark)', fontWeight: 700, fontSize: 14 }}>✓ Cambios guardados correctamente.</p>}

          <Button variant="primary" size="lg" onClick={handleSave} loading={loading} style={{ alignSelf: 'flex-end' }}>
            Guardar
          </Button>
        </div>
      </div>

      {/* Notification modal */}
      <Modal open={notifModal} onClose={() => setNotifModal(false)} width={400}>
        <div className="notif-modal-content">
          <h3 className="notif-modal-title">Configuración de Notificaciones</h3>
          <p className="notif-modal-text">
            ¿Quieres avisos por email cuando el club se quede sin stock de un "Producto Primo"?
          </p>
          <div className="notif-modal-actions">
            <Button variant="primary" size="lg" onClick={() => handleNotifChoice(true)}>Sí</Button>
            <Button variant="ghost" size="lg" onClick={() => handleNotifChoice(false)}>No</Button>
          </div>
        </div>
      </Modal>
    </AdminLayout>
  )
}
