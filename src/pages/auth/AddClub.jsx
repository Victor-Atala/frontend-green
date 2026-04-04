import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { clubService } from '../../services/api.js'
import Input from '../../components/ui/Input.jsx'
import Button from '../../components/ui/Button.jsx'
import './ClubPages.css'

function StoreIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M3 9l1-6h16l1 6"/>
      <path d="M3 9a2 2 0 0 0 2 2 2 2 0 0 0 2-2 2 2 0 0 0 2 2 2 2 0 0 0 2-2 2 2 0 0 0 2 2 2 2 0 0 0 2-2"/>
      <path d="M5 11v8a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-8"/>
      <path d="M9 21v-6h6v6"/>
    </svg>
  )
}

export default function AddClub() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', openTime: '', closeTime: '', location: '' })
  const [clubs, setClubs] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    clubService.getAll().then(r => setClubs(r.data || [])).catch(() => {})
  }, [])

  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name || !form.openTime || !form.closeTime || !form.location)
      return setError('Completa todos los campos.')
    setLoading(true); setError('')
    try {
      await clubService.create(form)
      navigate('/select-club')
    } catch (err) {
      setError(err.response?.data?.message || 'Error al registrar el club.')
    } finally { setLoading(false) }
  }

  const allFilled = form.name && form.openTime && form.closeTime && form.location

  return (
    <div className="clubpage-layout">
      <div className="clubpage-form-panel dark">
        <h2 className="clubpage-title">AGREGUE UN CLUB</h2>
        <form onSubmit={handleSubmit} className="clubpage-form">
          <Input label="Nombre del club" value={form.name} onChange={set('name')} placeholder="Ej: Club Centro" required />
          <Input label="Horario de apertura" type="time" value={form.openTime} onChange={set('openTime')} required />
          <Input label="Horario de cierre" type="time" value={form.closeTime} onChange={set('closeTime')} required />
          <Input label="Ubicación" value={form.location} onChange={set('location')} placeholder="Ej: Centro" required />
          {error && <p className="auth-error">{error}</p>}
          <div style={{ marginTop: 8 }}>
            <Button type="submit" variant="primary" size="lg" loading={loading} disabled={!allFilled} fullWidth>
              Registrar club
            </Button>
          </div>
        </form>
      </div>

      <div className="clubpage-list-panel">
        <img src="/logo-dark.svg" alt="GF" className="clubpage-logo" />
        <h3 className="clubpage-list-title">Clubs registrados:</h3>
        <div className="clubpage-club-list">
          {clubs.length === 0 ? (
            [{ id: 1, name: 'Club 1' }, { id: 2, name: 'Club 2' }].map(c => (
              <div key={c.id} className="clubpage-club-row">
                <StoreIcon />
                <span>{c.name}</span>
              </div>
            ))
          ) : clubs.map(c => (
            <div key={c.id} className="clubpage-club-row">
              <StoreIcon />
              <span>{c.name}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
