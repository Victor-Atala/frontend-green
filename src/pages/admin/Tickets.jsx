import { useState, useEffect } from 'react'
import AdminLayout from '../../components/layout/AdminLayout.jsx'
import { useClub } from '../../context/ClubContext.jsx'
import { ticketService } from '../../services/api.js'
import Button from '../../components/ui/Button.jsx'
import ConfirmDialog from '../../components/ui/ConfirmDialog.jsx'
import './TablePage.css'

const DEMO_TICKETS = [
  { id: 1, clientName: 'Andrea', time: '11:02', amount: 128, discount: 0, courtesies: 0, club: 'Centro', refunded: false },
  { id: 2, clientName: 'Marco', time: '12:30', amount: 245, discount: 15, courtesies: 0, club: 'Oriente', refunded: false },
]

const DATE_OPTS = ['Día', 'Semana', 'Mes', 'Año']

function EditIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
    </svg>
  )
}
function PrintIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <polyline points="6 9 6 2 18 2 18 9"/>
      <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/>
      <rect x="6" y="14" width="12" height="8"/>
    </svg>
  )
}
function RefundIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <polyline points="1 4 1 10 7 10"/>
      <path d="M3.51 15a9 9 0 1 0 .49-4"/>
    </svg>
  )
}

function InlineEdit({ ticket, onSave, onCancel }) {
  const [form, setForm] = useState({
    clientName: ticket.clientName,
    amount: ticket.amount,
    discount: ticket.discount,
    courtesies: ticket.courtesies,
  })
  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }))
  return (
    <div className="ticket-inline-edit" style={{ gridColumn: '1 / -1' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: 8 }}>
        {[
          { k: 'clientName', label: 'Cliente', type: 'text' },
          { k: 'amount', label: 'Monto $', type: 'number' },
          { k: 'discount', label: 'Descuento $', type: 'number' },
          { k: 'courtesies', label: 'Cortesías $', type: 'number' },
        ].map(({ k, label, type }) => (
          <div key={k}>
            <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)' }}>{label}</label>
            <input className="ticket-inline-input" type={type} value={form[k]} onChange={set(k)} />
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 4 }}>
        <button className="ticket-save-btn" style={{ background: 'var(--gray-400)', color: 'var(--black)' }} onClick={onCancel}>Cancelar</button>
        <button className="ticket-save-btn" onClick={() => onSave(form)}>Guardar</button>
      </div>
    </div>
  )
}

export default function Tickets() {
  const { club } = useClub()
  const [tickets, setTickets] = useState(DEMO_TICKETS)
  const [dateFilter, setDateFilter] = useState('Día')
  const [branchFilter, setBranchFilter] = useState('Todos')
  const [editingId, setEditingId] = useState(null)
  const [refundTarget, setRefundTarget] = useState(null)
  const [refunding, setRefunding] = useState(false)

  const branches = ['Todos', ...new Set(tickets.map(t => t.club))]

  useEffect(() => {
    ticketService.getAll({ period: dateFilter, club: branchFilter !== 'Todos' ? branchFilter : undefined })
      .then(r => setTickets(r.data || DEMO_TICKETS))
      .catch(() => {})
  }, [dateFilter, branchFilter])

  const filtered = tickets.filter(t =>
    branchFilter === 'Todos' || t.club === branchFilter
  )

  const handleSaveEdit = (id, form) => {
    setTickets(t => t.map(x => x.id === id ? { ...x, ...form, amount: Number(form.amount), discount: Number(form.discount), courtesies: Number(form.courtesies) } : x))
    setEditingId(null)
  }

  const handleRefund = () => {
    setRefunding(true)
    setTickets(t => t.map(x => x.id === refundTarget.id ? { ...x, refunded: true } : x))
    setRefundTarget(null)
    setRefunding(false)
  }

  const handlePrint = (ticket) => {
    ticketService.print(ticket.id).catch(() => {
      const w = window.open('', '_blank')
      w.document.write(`<html><body>
        <h2>Ticket #${ticket.id}</h2>
        <p>Cliente: ${ticket.clientName}</p>
        <p>Hora: ${ticket.time}</p>
        <p>Monto: $${ticket.amount}</p>
        <p>Descuento: $${ticket.discount}</p>
        <p>Cortesías: $${ticket.courtesies}</p>
        <p>Club: ${ticket.club}</p>
        ${ticket.refunded ? '<p><strong>REEMBOLSADO</strong></p>' : ''}
      </body></html>`)
      w.print()
    })
  }

  const handleExport = () => {
    ticketService.export({ period: dateFilter, club: branchFilter !== 'Todos' ? branchFilter : undefined })
      .then(r => {
        const url = URL.createObjectURL(new Blob([r.data]))
        const a = document.createElement('a'); a.href = url
        a.download = 'tickets.xlsx'; a.click()
      })
      .catch(() => alert('Exportar: conectar con backend'))
  }

  return (
    <AdminLayout>
      <div className="tablepage animate-fadeIn">
        <h2 className="tablepage-title">Imprimir ticket</h2>

        <div className="tickets-filters">
          <div className="tickets-filter-group">
            <label className="tickets-filter-label">Fecha</label>
            <select className="gf-select tickets-select" value={dateFilter} onChange={e => setDateFilter(e.target.value)}>
              {DATE_OPTS.map(o => <option key={o}>{o}</option>)}
            </select>
          </div>
          <div className="tickets-filter-group">
            <label className="tickets-filter-label">Sucursal</label>
            <select className="gf-select tickets-select" value={branchFilter} onChange={e => setBranchFilter(e.target.value)}>
              {branches.map(b => <option key={b}>{b}</option>)}
            </select>
          </div>
        </div>

        <div className="tablepage-table-wrap">
          <table className="tablepage-table">
            <thead>
              <tr>
                <th>Nombre del cliente</th>
                <th>Hora</th>
                <th>Monto</th>
                <th>Descuento</th>
                <th>Cortesías</th>
                <th>Club</th>
                <th>Reembolso</th>
                <th>Editar</th>
                <th>Imprimir</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(t => (
                <>
                  <tr key={t.id} style={{ opacity: t.refunded ? 0.5 : 1 }}>
                    <td>
                      {t.clientName}
                      {t.refunded && <span className="refund-badge">Reembolsado</span>}
                    </td>
                    <td>{t.time}</td>
                    <td>${t.amount.toFixed(2)}</td>
                    <td>${t.discount.toFixed(2)}</td>
                    <td>${t.courtesies.toFixed(2)}</td>
                    <td>{t.club}</td>
                    <td>
                      <button
                        className={`inv-icon-btn ${t.refunded ? '' : 'success'}`}
                        onClick={() => !t.refunded && setRefundTarget(t)}
                        disabled={t.refunded}
                        title={t.refunded ? 'Ya reembolsado' : 'Emitir reembolso'}
                      >
                        <RefundIcon />
                      </button>
                    </td>
                    <td>
                      <button className="inv-icon-btn" onClick={() => setEditingId(editingId === t.id ? null : t.id)}>
                        <EditIcon />
                      </button>
                    </td>
                    <td>
                      <button className="inv-icon-btn" onClick={() => handlePrint(t)}>
                        <PrintIcon />
                      </button>
                    </td>
                  </tr>
                  {editingId === t.id && (
                    <tr key={`edit-${t.id}`}>
                      <td colSpan={9} style={{ padding: '12px 14px', background: 'var(--table-header)' }}>
                        <InlineEdit
                          ticket={t}
                          onSave={(form) => handleSaveEdit(t.id, form)}
                          onCancel={() => setEditingId(null)}
                        />
                      </td>
                    </tr>
                  )}
                </>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={9} style={{ textAlign: 'center', padding: '32px', color: 'var(--text-muted)' }}>Sin tickets</td></tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="tablepage-footer">
          <Button variant="primary" onClick={handleExport}>Exportar en Excel</Button>
        </div>
      </div>

      <ConfirmDialog
        open={!!refundTarget}
        onClose={() => setRefundTarget(null)}
        onConfirm={handleRefund}
        loading={refunding}
        title="¿Emitir reembolso?"
        message={`¿Confirmas el reembolso para "${refundTarget?.clientName}" por $${refundTarget?.amount}? Esta acción se reflejará en las gráficas.`}
        confirmLabel="Reembolsar"
      />
    </AdminLayout>
  )
}
