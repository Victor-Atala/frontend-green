import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'
import { useClub } from '../../context/ClubContext.jsx'
import EmployeeLayout from '../../components/layout/EmployeeLayout.jsx'
import './Checkout.css'

const PAYMENT_METHODS = ['Efectivo', 'Tarjeta', 'Transferencia']

export default function Checkout() {
  const navigate = useNavigate()
  const { state } = useLocation()
  const { user } = useAuth()
  const { club } = useClub()

  const { cart = [], clientName = '', total = 0, totalPts = 0 } = state || {}

  const [paymentMethod, setPaymentMethod] = useState('Efectivo')
  const [discountPct, setDiscountPct] = useState(0)
  const [receivedAmount, setReceivedAmount] = useState('')
  const [loading, setLoading] = useState(false)

  const discountAllowed = user?.discounts ?? false
  const discountAmt = discountAllowed ? (total * discountPct) / 100 : 0
  const finalTotal = total - discountAmt
  const change = paymentMethod === 'Efectivo' && receivedAmount
    ? Math.max(0, Number(receivedAmount) - finalTotal)
    : 0

  const handleConfirm = async () => {
    setLoading(true)
    try {
      const ticket = {
        clientName: clientName || 'Sin nombre',
        items: cart,
        amount: finalTotal,
        discount: discountAmt,
        courtesies: 0,
        club: club?.name || '',
        clubId: club?.id,
        paymentMethod,
        time: new Date().toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' }),
        volumePoints: totalPts,
      }

      // POST /api/tickets — fallback to demo
      let savedTicket = { ...ticket, id: Date.now() }
      try {
        const res = await fetch('/api/tickets', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${localStorage.getItem('gf_token')}`,
          },
          body: JSON.stringify(ticket),
        })
        if (res.ok) savedTicket = await res.json()
      } catch {}

      navigate('/employee/ticket', { state: { ticket: savedTicket } })
    } finally {
      setLoading(false)
    }
  }

  return (
    <EmployeeLayout backTo="/employee/order" title="Resumen de orden">
      <div className="checkout-page animate-fadeIn">
        {/* Client */}
        <div className="checkout-section">
          <p className="checkout-section-label">Cliente</p>
          <p className="checkout-client">{clientName || <em style={{ color: 'var(--text-muted)' }}>Sin nombre</em>}</p>
        </div>

        {/* Items list */}
        <div className="checkout-section">
          <p className="checkout-section-label">Artículos ({cart.length})</p>
          <div className="checkout-items">
            {cart.map(item => (
              <div key={item.id} className="checkout-item">
                <span className="checkout-item-name">{item.qty}× {item.name}</span>
                <span className="checkout-item-price">${(item.publicCost * item.qty).toFixed(2)}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Discount */}
        <div className="checkout-section">
          <p className="checkout-section-label">
            Descuento {!discountAllowed && <span className="checkout-no-perm">(sin permiso)</span>}
          </p>
          {discountAllowed ? (
            <div className="checkout-discount-row">
              {[0, 5, 10, 15, 20].map(pct => (
                <button
                  key={pct}
                  className={`checkout-disc-btn ${discountPct === pct ? 'active' : ''}`}
                  onClick={() => setDiscountPct(pct)}
                >
                  {pct}%
                </button>
              ))}
              <input
                className="checkout-disc-input"
                type="number"
                min={0} max={100}
                placeholder="Otro %"
                value={discountPct || ''}
                onChange={e => setDiscountPct(Math.min(100, Number(e.target.value)))}
              />
            </div>
          ) : (
            <p className="checkout-no-perm-msg">Este empleado no puede aplicar descuentos.</p>
          )}
        </div>

        {/* Payment method */}
        <div className="checkout-section">
          <p className="checkout-section-label">Método de pago</p>
          <div className="checkout-methods">
            {PAYMENT_METHODS.map(m => (
              <button
                key={m}
                className={`checkout-method-btn ${paymentMethod === m ? 'active' : ''}`}
                onClick={() => setPaymentMethod(m)}
              >
                {m}
              </button>
            ))}
          </div>
        </div>

        {/* Cash received */}
        {paymentMethod === 'Efectivo' && (
          <div className="checkout-section">
            <p className="checkout-section-label">Monto recibido</p>
            <input
              className="checkout-cash-input"
              type="number"
              placeholder={`Mínimo $${finalTotal.toFixed(2)}`}
              value={receivedAmount}
              onChange={e => setReceivedAmount(e.target.value)}
            />
            {receivedAmount && Number(receivedAmount) >= finalTotal && (
              <p className="checkout-change">Cambio: <strong>${change.toFixed(2)}</strong></p>
            )}
          </div>
        )}

        {/* Totals */}
        <div className="checkout-totals">
          <div className="checkout-total-row">
            <span>Subtotal</span><span>${total.toFixed(2)}</span>
          </div>
          {discountAmt > 0 && (
            <div className="checkout-total-row discount">
              <span>Descuento ({discountPct}%)</span><span>−${discountAmt.toFixed(2)}</span>
            </div>
          )}
          <div className="checkout-total-row pts">
            <span>Puntos de volumen</span><span>{totalPts} pts</span>
          </div>
          <div className="checkout-total-row final">
            <span>TOTAL</span><span>${finalTotal.toFixed(2)}</span>
          </div>
        </div>

        {/* Confirm */}
        <button
          className="checkout-confirm-btn"
          onClick={handleConfirm}
          disabled={loading || (paymentMethod === 'Efectivo' && receivedAmount && Number(receivedAmount) < finalTotal)}
        >
          {loading ? 'Procesando…' : '✓ Confirmar orden'}
        </button>
      </div>
    </EmployeeLayout>
  )
}
