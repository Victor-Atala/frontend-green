import { useState, useEffect } from 'react'
import AdminLayout from '../../components/layout/AdminLayout.jsx'
import { useClub } from '../../context/ClubContext.jsx'
import { loyaltyService } from '../../services/api.js'
import Button from '../../components/ui/Button.jsx'
import ConfirmDialog from '../../components/ui/ConfirmDialog.jsx'
import './TablePage.css'

const DEMO = [
  { id: 1, clientName: 'Andrea', level: 'Bronce', benefit: 'Básicos', points: 231, discount: 0, club: 'Centro' },
  { id: 2, clientName: 'Marco', level: 'Plata', benefit: 'Multiplicador', points: 890, discount: 0, club: 'Oriente' },
  { id: 3, clientName: 'Sofía', level: 'Oro', benefit: 'Combos Secretos', points: 2100, discount: 10, club: 'Centro' },
]

function getLevel(points) {
  if (points > 1500) return 'Oro'
  if (points > 500) return 'Plata'
  return 'Bronce'
}
function getBenefit(level) {
  if (level === 'Oro') return 'Combos Secretos'
  if (level === 'Plata') return 'Multiplicador'
  return 'Básicos'
}
function getDiscount(level) {
  return level === 'Oro' ? 10 : 0
}
const LEVEL_COLOR = { Bronce: '#cd7f32', Plata: '#9e9e9e', Oro: '#f5a623' }

export default function Loyalty() {
  const { club } = useClub()
  const [data, setData] = useState(DEMO)
  const [search, setSearch] = useState('')
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    loyaltyService.getAll(club?.id).then(r => setData(r.data || DEMO)).catch(() => {})
  }, [club])

  const filtered = data.filter(r =>
    r.clientName.toLowerCase().includes(search.toLowerCase())
  )

  const handleDelete = () => {
    setDeleting(true)
    setData(d => d.filter(r => r.id !== deleteTarget.id))
    setDeleteTarget(null)
    setDeleting(false)
  }

  const handleExport = () => {
    loyaltyService.export(club?.id)
      .then(r => {
        const url = URL.createObjectURL(new Blob([r.data]))
        const a = document.createElement('a'); a.href = url
        a.download = 'lealtad.xlsx'; a.click()
      })
      .catch(() => alert('Exportar: conectar con backend'))
  }

  return (
    <AdminLayout>
      <div className="tablepage animate-fadeIn">
        <h2 className="tablepage-title">Lealtad de clientes</h2>

        <div className="tablepage-toolbar" style={{ justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <div className="tablepage-search">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>
            <input
              className="tablepage-search-input"
              placeholder="Buscar clientes"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>

          <div className="loyalty-legend">
            <p><strong>Bronce:</strong> 0-500 pts — Beneficios básicos</p>
            <p><strong>Plata:</strong> 501-1500 pts — Multiplicador ($1.0 = 1.2$ pts)</p>
            <p><strong>Oro:</strong> +1500 pts — Combos Secretos o descuentos 10%</p>
          </div>
        </div>

        <div className="tablepage-table-wrap">
          <table className="tablepage-table">
            <thead>
              <tr>
                <th>Nombre del cliente</th>
                <th>Nivel</th>
                <th>Beneficio</th>
                <th>Puntos</th>
                <th>Descuento base</th>
                <th>Club</th>
                <th>Eliminar</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(r => {
                const lvl = getLevel(r.points)
                return (
                  <tr key={r.id}>
                    <td>{r.clientName}</td>
                    <td>
                      <span className="loyalty-level-badge" style={{ '--lvl-color': LEVEL_COLOR[lvl] }}>
                        {lvl}
                      </span>
                    </td>
                    <td>{getBenefit(lvl)}</td>
                    <td>{r.points}</td>
                    <td>${getDiscount(lvl).toFixed(2)}</td>
                    <td>{r.club}</td>
                    <td>
                      <button className="inv-icon-btn danger" onClick={() => setDeleteTarget(r)}>
                        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <polyline points="3 6 5 6 21 6"/>
                          <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
                          <path d="M10 11v6"/><path d="M14 11v6"/>
                          <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
                        </svg>
                      </button>
                    </td>
                  </tr>
                )
              })}
              {filtered.length === 0 && (
                <tr><td colSpan={7} style={{ textAlign: 'center', padding: '32px', color: 'var(--text-muted)' }}>Sin registros</td></tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="tablepage-footer">
          <Button variant="primary" onClick={handleExport}>Exportar en Excel</Button>
        </div>
      </div>

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="¿Eliminar cliente?"
        message={`¿Seguro que deseas eliminar el registro de lealtad de "${deleteTarget?.clientName}"?`}
      />
    </AdminLayout>
  )
}
