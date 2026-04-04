import { useState, useEffect } from 'react'
import AdminLayout from '../../components/layout/AdminLayout.jsx'
import { useClub } from '../../context/ClubContext.jsx'
import { referralService } from '../../services/api.js'
import Button from '../../components/ui/Button.jsx'
import ConfirmDialog from '../../components/ui/ConfirmDialog.jsx'
import './TablePage.css'

const DEMO = [
  { id: 1, clientName: 'Andrea', recommendedBy: 'Guadalupe', medium: 'Cupón', club: 'Centro' },
  { id: 2, clientName: 'Marco', recommendedBy: 'Andrea', medium: 'Redes sociales', club: 'Oriente' },
]

const FILTER_KEYS = ['clientName', 'recommendedBy', 'medium', 'club']
const FILTER_LABELS = { clientName: 'Nombre del cliente', recommendedBy: 'Recomendado por', medium: 'Medio', club: 'Sucursal' }

export default function Referrals() {
  const { club } = useClub()
  const [data, setData] = useState(DEMO)
  const [search, setSearch] = useState('')
  const [filterKey, setFilterKey] = useState('clientName')
  const [filterOpen, setFilterOpen] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    referralService.getAll(club?.id).then(r => setData(r.data || DEMO)).catch(() => {})
  }, [club])

  const filtered = data.filter(r =>
    String(r[filterKey] || '').toLowerCase().includes(search.toLowerCase())
  )

  const handleDelete = () => {
    setDeleting(true)
    setData(d => d.filter(r => r.id !== deleteTarget.id))
    setDeleteTarget(null)
    setDeleting(false)
  }

  const handleExport = () => {
    referralService.export(club?.id)
      .then(r => {
        const url = URL.createObjectURL(new Blob([r.data]))
        const a = document.createElement('a'); a.href = url
        a.download = 'recomendaciones.xlsx'; a.click()
      })
      .catch(() => alert('Exportar: conectar con backend'))
  }

  return (
    <AdminLayout>
      <div className="tablepage animate-fadeIn">
        <h2 className="tablepage-title">Recomendaciones de clientes</h2>

        <div className="tablepage-toolbar">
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

          <div className="tablepage-filter-wrap">
            <button className="tablepage-filter-btn" onClick={() => setFilterOpen(o => !o)}>
              Filtrar por: {FILTER_LABELS[filterKey]}
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="4" y1="6" x2="20" y2="6"/><line x1="8" y1="12" x2="16" y2="12"/><line x1="11" y1="18" x2="13" y2="18"/>
              </svg>
            </button>
            {filterOpen && (
              <div className="tablepage-filter-dropdown animate-scaleIn">
                {FILTER_KEYS.map(k => (
                  <button key={k} className={`tablepage-filter-opt ${filterKey === k ? 'active' : ''}`}
                    onClick={() => { setFilterKey(k); setFilterOpen(false) }}>
                    {FILTER_LABELS[k]}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="tablepage-table-wrap">
          <table className="tablepage-table">
            <thead>
              <tr>
                <th>Nombre del cliente</th>
                <th>Recomendado por:</th>
                <th>Medio</th>
                <th>Club</th>
                <th>Eliminar</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(r => (
                <tr key={r.id}>
                  <td>{r.clientName}</td>
                  <td>{r.recommendedBy}</td>
                  <td>{r.medium}</td>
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
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={5} style={{ textAlign: 'center', padding: '32px', color: 'var(--text-muted)' }}>Sin registros</td></tr>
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
        title="¿Eliminar recomendación?"
        message={`¿Seguro que deseas eliminar el registro de "${deleteTarget?.clientName}"?`}
      />
    </AdminLayout>
  )
}
