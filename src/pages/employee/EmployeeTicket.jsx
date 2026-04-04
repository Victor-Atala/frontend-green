import { useLocation, useNavigate } from 'react-router-dom'
import EmployeeLayout from '../../components/layout/EmployeeLayout.jsx'
import './EmployeeTicket.css'

export default function EmployeeTicket() {
  const { state } = useLocation()
  const navigate = useNavigate()
  const { ticket } = state || {}

  if (!ticket) return (
    <EmployeeLayout backTo="/employee/home" title="Ticket">
      <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>Sin datos de ticket.</div>
    </EmployeeLayout>
  )

  const handlePrint = () => window.print()
  const handleNew = () => navigate('/employee/order')
  const handleHome = () => navigate('/employee/home')

  return (
    <EmployeeLayout backTo="/employee/home" title="Ticket generado">
      <div className="emp-ticket-page">
        {/* Printable ticket */}
        <div className="emp-ticket animate-scaleIn" id="printable-ticket">
          <div className="emp-ticket-header">
            <div className="emp-ticket-logo-wrap">
              <img src="/logo-dark.svg" alt="Green Friends" style={{ width: 56, height: 56 }} />
            </div>
            <h2 className="emp-ticket-brand">Green Friends</h2>
            <p className="emp-ticket-club">{ticket.club || 'Club'}</p>
            <p className="emp-ticket-time">{ticket.time || new Date().toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })}</p>
          </div>

          <div className="emp-ticket-divider">{'- '.repeat(24)}</div>

          <div className="emp-ticket-client">
            <span>Cliente:</span>
            <span>{ticket.clientName}</span>
          </div>

          <div className="emp-ticket-divider">{'- '.repeat(24)}</div>

          {/* Items */}
          <div className="emp-ticket-items">
            {(ticket.items || []).map((item, i) => (
              <div key={i} className="emp-ticket-item">
                <span>{item.qty}× {item.name}</span>
                <span>${(item.publicCost * item.qty).toFixed(2)}</span>
              </div>
            ))}
          </div>

          <div className="emp-ticket-divider">{'= '.repeat(24)}</div>

          {/* Totals */}
          <div className="emp-ticket-totals">
            <div className="emp-ticket-total-row">
              <span>Subtotal</span>
              <span>${(ticket.amount + ticket.discount).toFixed(2)}</span>
            </div>
            {ticket.discount > 0 && (
              <div className="emp-ticket-total-row discount">
                <span>Descuento</span>
                <span>−${ticket.discount.toFixed(2)}</span>
              </div>
            )}
            {ticket.courtesies > 0 && (
              <div className="emp-ticket-total-row discount">
                <span>Cortesías</span>
                <span>−${ticket.courtesies.toFixed(2)}</span>
              </div>
            )}
            <div className="emp-ticket-total-row total">
              <span>TOTAL</span>
              <span>${ticket.amount.toFixed(2)}</span>
            </div>
            <div className="emp-ticket-total-row method">
              <span>Pago</span>
              <span>{ticket.paymentMethod || 'Efectivo'}</span>
            </div>
          </div>

          <div className="emp-ticket-divider">{'- '.repeat(24)}</div>

          {/* Points */}
          <div className="emp-ticket-points">
            <span className="emp-ticket-pts-label">Puntos ganados</span>
            <span className="emp-ticket-pts-value">+{ticket.volumePoints || 0} pts</span>
          </div>

          <div className="emp-ticket-divider">{'- '.repeat(24)}</div>

          <p className="emp-ticket-thanks">¡Gracias por tu compra!</p>
          <p className="emp-ticket-id">Ticket #{ticket.id}</p>
        </div>

        {/* Action buttons */}
        <div className="emp-ticket-actions no-print">
          <button className="emp-ticket-btn print" onClick={handlePrint}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="6 9 6 2 18 2 18 9"/>
              <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/>
              <rect x="6" y="14" width="12" height="8"/>
            </svg>
            Imprimir
          </button>
          <button className="emp-ticket-btn new" onClick={handleNew}>
            Nueva orden
          </button>
          <button className="emp-ticket-btn home" onClick={handleHome}>
            Inicio
          </button>
        </div>
      </div>
    </EmployeeLayout>
  )
}
