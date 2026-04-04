import { useState, useEffect } from 'react'
import { useAuth } from '../../context/AuthContext.jsx'
import { useClub } from '../../context/ClubContext.jsx'
import EmployeeLayout from '../../components/layout/EmployeeLayout.jsx'
import './EmployeeTickets.css'

const DATE_OPTS = ['Día', 'Semana', 'Mes']
const DEMO = [
  { id: 1, clientName: 'Andrea', time: '11:02', amount: 128, discount: 0, courtesies: 0, club: 'Centro', refunded: false },
]

function EditIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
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

function InlineEdit({ ticket, onSave, onCancel }) {
  const [form, setForm] = useState({ clientName: ticket.clientName, amount: ticket.amount, discount: ticket.discount })
  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }))
  return (
    <div className="et-inline-edit">
      <div className="et-edit-grid">
        {[{ k: 'clientName', label: 'Cliente', type: 'text' }, { k: 'amount', label: 'Monto', type: 'number' }, { k: 'discount', label: 'Descuento', type: 'number' }].map(({ k, label, type }) => (
          <div key={k}>
            <label className="et-edit-label">{label}</label>
            <input className="et-edit-input" type={type} value={form[k]} onChange={set(k)} />
          </div>
        ))}
      </div>
      <div className="et-edit-actions">
        <button className="et-edit-btn cancel" onClick={onCancel}>Cancelar</button>
        <button className="et-edit-btn save" onClick={() => onSave({ ...form, amount: Number(form.amount), discount: Number(form.discount) })}>Guardar</button>
      </div>
    </div>
  )
}

export default function EmployeeTickets() {
  const { user } = useAuth()
  const { club } = useClub()
  const [tickets, setTickets] = useState(DEMO)
  const [dateFilter, setDateFilter] = useState('Día')
  const [editingId, setEditingId] = useState(null)

  const canEdit = ['subadmin', 'admin', 'subadministrador', 'administrador']
    .includes((user?.employeeRole || '').toLowerCase())

  useEffect(() => {
    fetch(`/api/tickets?clubId=${club?.id || ''}&period=${dateFilter}`, {
      headers: { Authorization: `Bearer ${localStorage.getItem('gf_token')}` }
    }).then(r => r.ok ? r.json() : null).then(d => d?.length && setTickets(d)).catch(() => {})
  }, [dateFilter, club])

  const handleSaveEdit = (id, form) => {
    setTickets(t => t.map(x => x.id === id ? { ...x, ...form } : x))
    setEditingId(null)
  }

  const handlePrint = (t) => {
    const w = window.open('', '_blank', 'width=400,height=600')
    w.document.write(`<html><body style="font-family:monospace;padding:20px">
      <h2>Green Friends — ${t.club}</h2>
      <p>Cliente: ${t.clientName}</p><p>Hora: ${t.time}</p>
      <p>Monto: $${t.amount}</p><p>Descuento: $${t.discount}</p>
      <p>Cortesías: $${t.courtesies}</p>
      ${t.refunded ? '<p><b>REEMBOLSADO</b></p>' : ''}
    </body></html>`)
    w.print()
  }

  return (
    <EmployeeLayout backTo="/employee/home" title="Club 1">
      <div className="et-page">
        <h2 className="et-title">Imprimir ticket</h2>

        <div className="et-filter-row">
          <div className="et-filter-group">
            <label className="et-filter-label">Fecha</label>
            <div className="et-select-wrap">
              <select className="et-select" value={dateFilter} onChange={e => setDateFilter(e.target.value)}>
                {DATE_OPTS.map(o => <option key={o}>{o}</option>)}
              </select>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="et-select-chevron">
                <polyline points="6 9 12 15 18 9"/>
              </svg>
            </div>
          </div>
        </div>

        <div className="et-table-wrap">
          <table className="et-table">
            <thead>
              <tr>
                <th>Nombre del cliente</th>
                <th>Hora</th>
                <th>Monto</th>
                <th>Descuento</th>
                <th>Cortesías</th>
                <th>Club</th>
                {canEdit && <th>Editar</th>}
                <th>Imprimir</th>
              </tr>
            </thead>
            <tbody>
              {tickets.map(t => (
                <>
                  <tr key={t.id} style={{ opacity: t.refunded ? 0.55 : 1 }}>
                    <td>{t.clientName}{t.refunded && <span className="et-refund-tag">Reembolsado</span>}</td>
                    <td>{t.time}</td>
                    <td>${t.amount.toFixed(2)}</td>
                    <td>${t.discount.toFixed(2)}</td>
                    <td>${t.courtesies.toFixed(2)}</td>
                    <td>{t.club}</td>
                    {canEdit && (
                      <td>
                        <button className="et-icon-btn" onClick={() => setEditingId(editingId === t.id ? null : t.id)}>
                          <EditIcon />
                        </button>
                      </td>
                    )}
                    <td>
                      <button className="et-icon-btn" onClick={() => handlePrint(t)}>
                        <PrintIcon />
                      </button>
                    </td>
                  </tr>
                  {editingId === t.id && (
                    <tr key={`edit-${t.id}`}>
                      <td colSpan={canEdit ? 8 : 7} style={{ padding: '12px 14px', background: 'rgba(255,255,255,0.3)' }}>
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
              {tickets.length === 0 && (
                <tr><td colSpan={8} style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted)' }}>Sin tickets</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </EmployeeLayout>
  )
}
