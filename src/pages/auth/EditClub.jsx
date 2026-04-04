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

export default function EditClub() {
  const navigate = useNavigate()
  const [clubs, setClubs] = useState([])
  const [selected, setSelected] = useState(null)
  const [form, setForm] = useState({ name: '', openTime: '', closeTime: '', location: '' })
  const [editField, setEditField] = useState({})
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    clubService.getAll().then(r => {
      const data = r.data?.length ? r.data : [
        { id: 1, name: 'Club 1', openTime: '07:00', closeTime: '13:00', location: 'Centro' },
        { id: 2, name: 'Club 2', openTime: '08:00', closeTime: '14:00', location: 'Oriente' },
      ]
      setClubs(data)
      setSelected(data[0])
      setForm({ name: data[0].name, openTime: data[0].openTime, closeTime: data[0].closeTime, location: data[0].location })
    }).catch(() => {})
  }, [])

  const pickClub = (c) => {
    setSelected(c)
    setForm({ name: c.name, openTime: c.openTime, closeTime: c.closeTime, location: c.location })
    setEditField({})
  }

  const toggleEdit = k => setEditField(f => ({ ...f, [k]: !f[k] }))
  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }))

  const handleSave = async (e) => {
    e.preventDefault()
    if (!selected) return
    setLoading(true); setError('')
    try {
      await clubService.update(selected.id, form)
      navigate('/select-club')
    } catch (err) {
      setError(err.response?.data?.message || 'Error al guardar cambios.')
    } finally { setLoading(false) }
  }

  return (
    <div className="clubpage-layout">
      <div className="clubpage-form-panel dark">
        <h2 className="clubpage-title">EDITAR UN CLUB</h2>
        <form onSubmit={handleSave} className="clubpage-form">
          {[
            { label: 'Nombre del club', key: 'name', type: 'text' },
            { label: 'Horario de apertura', key: 'openTime', type: 'time' },
            { label: 'Horario de cierre', key: 'closeTime', type: 'time' },
            { label: 'Ubicación', key: 'location', type: 'text' },
          ].map(({ label, key, type }) => (
            <Input
              key={key}
              label={label}
              type={type}
              value={form[key]}
              onChange={set(key)}
              readOnly={!editField[key]}
              onEdit={() => toggleEdit(key)}
            />
          ))}
          {error && <p className="auth-error">{error}</p>}
          <div style={{ marginTop: 8 }}>
            <Button type="submit" variant="primary" size="lg" loading={loading} fullWidth>
              Guardar cambios
            </Button>
          </div>
        </form>
      </div>

      <div className="clubpage-list-panel">
        <img src="/logo-dark.svg" alt="GF" className="clubpage-logo" />
        <h3 className="clubpage-list-title">Clubs registrados:</h3>
        <div className="clubpage-club-list">
          {clubs.map(c => (
            <button
              key={c.id}
              className={`clubpage-club-row clickable ${selected?.id === c.id ? 'active' : ''}`}
              onClick={() => pickClub(c)}
            >
              <StoreIcon />
              <span>{c.name}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
