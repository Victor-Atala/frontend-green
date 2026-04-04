import { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'
import { useClub } from '../../context/ClubContext.jsx'
import EmployeeLayout from '../../components/layout/EmployeeLayout.jsx'
import Modal from '../../components/ui/Modal.jsx'
import './CreateTicket.css'

const PAYMENT_METHODS = ['Efectivo', 'Transferencia', 'Cortesía']
const DEMO_CLIENTS = [
  { id: 1, name: 'Andrea', points: 231 },
  { id: 2, name: 'Marco', points: 890 },
  { id: 3, name: 'Sofía', points: 2100 },
]

function ClientPicker({ clients, selected, onSelect, onClose, open }) {
  const [q, setQ] = useState('')
  const filtered = clients.filter(c => c.name.toLowerCase().includes(q.toLowerCase()))
  return (
    <Modal open={open} onClose={onClose} title="Seleccionar cliente" width={380}>
      <input
        className="client-picker-search"
        placeholder="Buscar cliente..."
        value={q}
        onChange={e => setQ(e.target.value)}
        autoFocus
      />
      <div className="client-picker-list">
        {filtered.map(c => (
          <button
            key={c.id}
            className={`client-picker-item ${selected?.id === c.id ? 'active' : ''}`}
            onClick={() => { onSelect(c); onClose() }}
          >
            <span>{c.name}</span>
            <span className="client-picker-pts">{c.points} pts</span>
          </button>
        ))}
        {filtered.length === 0 && (
          <p style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 20 }}>Sin resultados</p>
        )}
      </div>
    </Modal>
  )
}

export default function CreateTicket() {
  const navigate = useNavigate()
  const { state } = useLocation()
  const { user } = useAuth()
  const { club } = useClub()

  const { cart = [] } = state || {}
  const subtotal = cart.reduce((s, x) => s + x.publicCost * x.qty, 0)
  const totalPts = cart.reduce((s, x) => s + (x.volumePoints || 0) * x.qty, 0)

  const [clients, setClients] = useState(DEMO_CLIENTS)
  const [clientModalOpen, setClientModalOpen] = useState(false)
  const [selectedClient, setSelectedClient] = useState(null)
  const [discountPct, setDiscountPct] = useState(0)
  const [paymentMethod, setPaymentMethod] = useState('Efectivo')
  const [courtesies, setCourtesies] = useState('Ninguna')
  const [observations, setObservations] = useState('')
  const [splitMode, setSplitMode] = useState(false)
  const [splits, setSplits] = useState([{ method: 'Efectivo', amount: '' }])
  const [loading, setLoading] = useState(false)

  // Load clients from API
  useEffect(() => {
    fetch('/api/clients', { headers: { Authorization: `Bearer ${localStorage.getItem('gf_token')}` } })
      .then(r => r.ok ? r.json() : null)
      .then(d => d?.length && setClients(d))
      .catch(() => {})
  }, [])

  const discountAllowed = user?.discounts ?? false
  const discountAmt = discountAllowed ? (subtotal * discountPct) / 100 : 0
  const courtesyAmt = courtesies !== 'Ninguna' ? Number(courtesies) || 0 : 0
  const finalTotal = Math.max(0, subtotal - discountAmt - courtesyAmt)

  const addSplit = () => setSplits(s => [...s, { method: 'Efectivo', amount: '' }])
  const updateSplit = (i, key, val) => setSplits(s => s.map((x, idx) => idx === i ? { ...x, [key]: val } : x))
  const removeSplit = (i) => setSplits(s => s.filter((_, idx) => idx !== i))

  const handleFinalize = async () => {
    setLoading(true)
    try {
      const ticket = {
        clientName: selectedClient?.name || 'Sin nombre',
        clientId: selectedClient?.id || null,
        items: cart,
        amount: finalTotal,
        discount: discountAmt,
        discountPct,
        courtesies: courtesyAmt,
        paymentMethod: splitMode ? 'Múltiple' : paymentMethod,
        paymentSplits: splitMode ? splits : null,
        observations,
        volumePoints: totalPts,
        club: club?.name || '',
        clubId: club?.id,
        time: new Date().toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' }),
        status: 'Pendiente',
      }

      let saved = { ...ticket, id: Date.now() }
      try {
        const res = await fetch('/api/tickets', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${localStorage.getItem('gf_token')}`,
          },
          body: JSON.stringify(ticket),
        })
        if (res.ok) saved = await res.json()
      } catch {}

      navigate('/employee/order')
    } finally { setLoading(false) }
  }

  return (
    <EmployeeLayout backTo="/employee/order" title="Club 1">
      <div className="ct-page">
        <h2 className="ct-title">Crear ticket</h2>

        <div className="ct-layout">
          {/* Left column */}
          <div className="ct-left">
            {/* Cliente */}
            <div className="ct-field">
              <label className="ct-label">Cliente</label>
              <button className="ct-select-btn" onClick={() => setClientModalOpen(true)}>
                <span>{selectedClient?.name || ''}</span>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <polyline points="6 9 12 15 18 9"/>
                </svg>
              </button>
            </div>

            {/* Descuento */}
            <div className="ct-field">
              <label className="ct-label">Descuento</label>
              {discountAllowed ? (
                <button className="ct-select-btn" onClick={() => {
                  const pct = prompt('¿Qué porcentaje de descuento? (0-100)')
                  if (pct !== null) setDiscountPct(Math.min(100, Math.max(0, Number(pct))))
                }}>
                  <span>{discountPct > 0 ? `${discountPct}%` : ''}</span>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <polyline points="6 9 12 15 18 9"/>
                  </svg>
                </button>
              ) : (
                <div className="ct-select-btn disabled">
                  <span style={{ color: 'var(--text-muted)' }}>Sin permiso</span>
                </div>
              )}
            </div>

            {/* Método de pago */}
            <div className="ct-field">
              <label className="ct-label">Método de pago</label>
              <button className="ct-select-btn" onClick={() => setSplitMode(false)}>
                <select
                  className="ct-inner-select"
                  value={paymentMethod}
                  onChange={e => setPaymentMethod(e.target.value)}
                  onClick={e => e.stopPropagation()}
                >
                  {PAYMENT_METHODS.map(m => <option key={m} value={m}>{m}</option>)}
                </select>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <polyline points="6 9 12 15 18 9"/>
                </svg>
              </button>
              <button className="ct-split-toggle" onClick={() => setSplitMode(s => !s)}>
                {splitMode ? '▼ Dividir cuenta' : '▶ Dividir cuenta / múltiples métodos'}
              </button>
            </div>

            {/* Split payments */}
            {splitMode && (
              <div className="ct-splits">
                {splits.map((sp, i) => (
                  <div key={i} className="ct-split-row">
                    <select
                      className="ct-inner-select"
                      value={sp.method}
                      onChange={e => updateSplit(i, 'method', e.target.value)}
                    >
                      {PAYMENT_METHODS.map(m => <option key={m} value={m}>{m}</option>)}
                    </select>
                    <input
                      className="ct-split-amount"
                      type="number"
                      placeholder="$0.00"
                      value={sp.amount}
                      onChange={e => updateSplit(i, 'amount', e.target.value)}
                    />
                    {splits.length > 1 && (
                      <button className="ct-split-remove" onClick={() => removeSplit(i)}>✕</button>
                    )}
                  </div>
                ))}
                <button className="ct-split-add" onClick={addSplit}>+ Agregar método</button>
              </div>
            )}

            {/* Cortesías */}
            <div className="ct-field">
              <label className="ct-label">Cortesías</label>
              <button className="ct-select-btn">
                <select
                  className="ct-inner-select"
                  value={courtesies}
                  onChange={e => setCourtesies(e.target.value)}
                >
                  <option value="Ninguna">Ninguna</option>
                  {cart.map(item => (
                    <option key={item.id} value={item.publicCost}>{item.name} (${item.publicCost})</option>
                  ))}
                </select>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <polyline points="6 9 12 15 18 9"/>
                </svg>
              </button>
            </div>
          </div>

          {/* Right column */}
          <div className="ct-right">
            <label className="ct-label">Observaciones</label>
            <textarea
              className="ct-observations"
              placeholder="Observaciones (opcional)"
              value={observations}
              onChange={e => setObservations(e.target.value)}
              rows={6}
            />

            {/* Order summary */}
            <div className="ct-summary">
              <div className="ct-summary-row"><span>Subtotal</span><span>${subtotal.toFixed(2)}</span></div>
              {discountAmt > 0 && <div className="ct-summary-row disc"><span>Descuento ({discountPct}%)</span><span>−${discountAmt.toFixed(2)}</span></div>}
              {courtesyAmt > 0 && <div className="ct-summary-row disc"><span>Cortesías</span><span>−${courtesyAmt.toFixed(2)}</span></div>}
              <div className="ct-summary-row pts"><span>Puntos</span><span>+{totalPts} pts</span></div>
              <div className="ct-summary-row total"><span>TOTAL</span><span>${finalTotal.toFixed(2)}</span></div>
            </div>

            <button className="ct-finalize-btn" onClick={handleFinalize} disabled={loading}>
              {loading ? 'Procesando…' : 'Finalizar'}
            </button>
          </div>
        </div>
      </div>

      <ClientPicker
        open={clientModalOpen}
        onClose={() => setClientModalOpen(false)}
        clients={clients}
        selected={selectedClient}
        onSelect={setSelectedClient}
      />
    </EmployeeLayout>
  )
}
