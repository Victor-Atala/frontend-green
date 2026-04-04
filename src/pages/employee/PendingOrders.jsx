import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useClub } from '../../context/ClubContext.jsx'
import EmployeeLayout from '../../components/layout/EmployeeLayout.jsx'
import './PendingOrders.css'

const STATUS_OPTIONS = ['En pedido', 'En proceso', 'Finalizado', 'Reembolso']
const STATUS_COLORS = {
  'En pedido': '#d97706',
  'En proceso': '#2563eb',
  'Finalizado': '#166534',
  'Reembolso': '#dc2626',
}

const DEMO = [
  { id: 1, items: ['Batido', 'Té', 'Aloe'], clientName: 'Andrea', courtesies: 'Ninguna', status: 'Pendiente', paymentMethod: 'Efectivo', total: 120, observations: 'Para llevar', paid: false },
  { id: 2, items: ['Té'], clientName: 'Andrea', courtesies: 'Muffin', status: 'Reembolsado', paymentMethod: 'Tarjeta', total: 80, observations: '', paid: true },
]

function EditIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
    </svg>
  )
}

function PayIcon() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <circle cx="12" cy="12" r="10"/>
      <path d="M12 6v2M12 16v2M8.5 9.5a3.5 3.5 0 0 1 7 0c0 2-3.5 3-3.5 3s-3.5 1-3.5 3a3.5 3.5 0 0 0 7 0"/>
    </svg>
  )
}

export default function PendingOrders() {
  const { club } = useClub()
  const navigate = useNavigate()
  const [orders, setOrders] = useState(DEMO)
  const [search, setSearch] = useState('')
  const [editingId, setEditingId] = useState(null)

  useEffect(() => {
    fetch(`/api/orders?clubId=${club?.id || ''}`, {
      headers: { Authorization: `Bearer ${localStorage.getItem('gf_token')}` }
    }).then(r => r.ok ? r.json() : null).then(d => d?.length && setOrders(d)).catch(() => {})
  }, [club])

  const filtered = orders.filter(o =>
    o.clientName.toLowerCase().includes(search.toLowerCase()) ||
    o.items.join(' ').toLowerCase().includes(search.toLowerCase())
  )

  const updateStatus = (id, status) => {
    setOrders(o => o.map(x => x.id === id ? { ...x, status } : x))
    fetch(`/api/orders/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('gf_token')}` },
      body: JSON.stringify({ status }),
    }).catch(() => {})
  }

  const handlePay = (order) => {
    setOrders(o => o.map(x => x.id === order.id ? { ...x, paid: true, status: 'Finalizado' } : x))
    fetch(`/api/orders/${order.id}/pay`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${localStorage.getItem('gf_token')}` },
    }).catch(() => {})
  }

  const handleEditItems = (order) => {
    navigate('/employee/order', { state: { editOrder: order } })
  }

  const canChangeStatus = (current) => ['En pedido', 'En proceso'].includes(current)

  return (
    <EmployeeLayout backTo="/employee/home" title="Club 1">
      <div className="po-page">
        <h2 className="po-title">Ordenes pendientes/ Pagos</h2>

        <div className="po-search-row">
          <div className="po-search-box">
            <input className="po-search-inp" placeholder="Buscar orden" value={search} onChange={e => setSearch(e.target.value)} />
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>
          </div>
        </div>

        <div className="po-table-wrap">
          <table className="po-table">
            <thead>
              <tr>
                <th>Orden</th>
                <th>Nombre</th>
                <th>Cortesías</th>
                <th>Estado</th>
                <th>Método de pago</th>
                <th>Total (descuento y cortesía)</th>
                <th>Observaciones</th>
                <th>Proceder pago</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(order => (
                <tr key={order.id} style={{ opacity: order.paid ? 0.6 : 1 }}>
                  <td>
                    <div className="po-items-cell">
                      <span style={{ whiteSpace: 'pre-line', fontSize: 13 }}>
                        {order.items.join('\n')}
                      </span>
                      <button className="po-edit-btn" onClick={() => handleEditItems(order)} title="Editar orden">
                        <EditIcon />
                      </button>
                    </div>
                  </td>
                  <td>{order.clientName}</td>
                  <td>{order.courtesies || 'Ninguna'}</td>
                  <td>
                    {canChangeStatus(order.status) ? (
                      <div className="po-status-wrap">
                        <select
                          className="po-status-select"
                          value={order.status}
                          onChange={e => updateStatus(order.id, e.target.value)}
                          style={{ '--status-color': STATUS_COLORS[order.status] || '#666' }}
                        >
                          {STATUS_OPTIONS.slice(0, 2).map(s => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="po-status-chevron">
                          <polyline points="6 9 12 15 18 9"/>
                        </svg>
                      </div>
                    ) : (
                      <span className="po-status-badge" style={{ '--status-color': STATUS_COLORS[order.status] || '#666' }}>
                        {order.status}
                      </span>
                    )}
                  </td>
                  <td>{order.paymentMethod}</td>
                  <td className="po-total">${order.total.toFixed(2)}</td>
                  <td className="po-obs">{order.observations}</td>
                  <td>
                    {!order.paid && (
                      <button
                        className="po-pay-btn"
                        onClick={() => handlePay(order)}
                        title="Proceder al pago"
                      >
                        <PayIcon />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted)' }}>
                    Sin órdenes pendientes
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </EmployeeLayout>
  )
}
