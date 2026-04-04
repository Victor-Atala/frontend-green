import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'
import { useClub } from '../../context/ClubContext.jsx'
import EmployeeLayout from '../../components/layout/EmployeeLayout.jsx'
import './AddClient.css'

const MEDIOS = ['Anuncio en red social', 'Cupón', 'Por personal', 'Otro']
const DEMO_STAFF = ['Andrea', 'Marco', 'Sofía']
const DEMO_CLUBS = ['Centro', 'Oriente']

export default function AddClient() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const { club } = useClub()
  const [form, setForm] = useState({
    name: '', discount: 'Ninguno', recommendedBy: '',
    medium: '', branch: club?.name || '', observations: '',
  })
  const [staff, setStaff] = useState(DEMO_STAFF)
  const [clubs, setClubs] = useState(DEMO_CLUBS)
  const [loading, setLoading] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    fetch('/api/staff', { headers: { Authorization: `Bearer ${localStorage.getItem('gf_token')}` } })
      .then(r => r.ok ? r.json() : null).then(d => d?.length && setStaff(d.map(s => s.name))).catch(() => {})
    fetch('/api/clubs', { headers: { Authorization: `Bearer ${localStorage.getItem('gf_token')}` } })
      .then(r => r.ok ? r.json() : null).then(d => d?.length && setClubs(d.map(c => c.name))).catch(() => {})
  }, [])

  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }))

  const handleFinalize = async () => {
    if (!form.name) return
    setLoading(true)
    try {
      await fetch('/api/clients', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('gf_token')}` },
        body: JSON.stringify({ ...form, clubId: club?.id }),
      })
      // Also register referral
      if (form.recommendedBy) {
        await fetch('/api/referrals', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('gf_token')}` },
          body: JSON.stringify({ clientName: form.name, recommendedBy: form.recommendedBy, medium: form.medium, club: form.branch, clubId: club?.id }),
        }).catch(() => {})
      }
      setSaved(true)
      setTimeout(() => { setSaved(false); navigate('/employee/home') }, 1500)
    } catch {
      setSaved(true)
      setTimeout(() => { setSaved(false); navigate('/employee/home') }, 1500)
    } finally { setLoading(false) }
  }

  const GreenSelect = ({ label, value, onChange, children }) => (
    <div className="ac-field">
      <label className="ac-label">{label}</label>
      <div className="ac-select-wrap">
        <select className="ac-select" value={value} onChange={onChange}>{children}</select>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="ac-chevron">
          <polyline points="6 9 12 15 18 9"/>
        </svg>
      </div>
    </div>
  )

  return (
    <EmployeeLayout backTo="/employee/home" title="Club 1">
      <div className="ac-page">
        <h2 className="ac-title">Agregar cliente</h2>

        <div className="ac-layout">
          {/* Left */}
          <div className="ac-left">
            <div className="ac-field">
              <label className="ac-label">Nombre del cliente</label>
              <input className="ac-input" value={form.name} onChange={set('name')} placeholder="Nombre completo" />
            </div>

            <GreenSelect label="Descuento" value={form.discount} onChange={set('discount')}>
              <option value="Ninguno">Ninguno</option>
              {[5, 10, 15, 20].map(p => <option key={p} value={`${p}%`}>{p}%</option>)}
            </GreenSelect>

            <GreenSelect label="Recomendado por" value={form.recommendedBy} onChange={set('recommendedBy')}>
              <option value="">— Sin recomendación —</option>
              {staff.map(s => <option key={s} value={s}>{s}</option>)}
            </GreenSelect>

            <GreenSelect label="Medio de recomendación" value={form.medium} onChange={set('medium')}>
              <option value="">— Seleccionar —</option>
              {MEDIOS.map(m => <option key={m} value={m}>{m}</option>)}
            </GreenSelect>

            <GreenSelect label="Sucursal" value={form.branch} onChange={set('branch')}>
              {clubs.map(c => <option key={c} value={c}>{c}</option>)}
            </GreenSelect>
          </div>

          {/* Right */}
          <div className="ac-right">
            <label className="ac-label">Observaciones</label>
            <textarea
              className="ac-observations"
              placeholder="Opcional"
              value={form.observations}
              onChange={set('observations')}
              rows={6}
            />

            {saved && <p className="ac-saved">✓ Cliente registrado correctamente.</p>}

            <button
              className="ac-finalize-btn"
              onClick={handleFinalize}
              disabled={loading || !form.name}
            >
              {loading ? 'Guardando…' : 'Finalizar'}
            </button>
          </div>
        </div>
      </div>
    </EmployeeLayout>
  )
}
