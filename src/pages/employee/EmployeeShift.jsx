import { useState } from 'react'
import { useAuth } from '../../context/AuthContext.jsx'
import EmployeeLayout from '../../components/layout/EmployeeLayout.jsx'
import './EmployeeShift.css'

export default function EmployeeShift() {
  const { user, updateUser } = useAuth()
  const [active, setActive] = useState(user?.shift === 'Activo' || true)
  const [loading, setLoading] = useState(false)
  const [lastChange, setLastChange] = useState(null)

  const handleToggle = async () => {
    setLoading(true)
    try {
      const newStatus = !active
      // PATCH /api/staff/shift — fallback demo
      try {
        await fetch('/api/staff/shift', {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${localStorage.getItem('gf_token')}`,
          },
          body: JSON.stringify({ shift: newStatus ? 'Activo' : 'Inactivo' }),
        })
      } catch {}
      setActive(newStatus)
      setLastChange(new Date())
      updateUser({ shift: newStatus ? 'Activo' : 'Inactivo' })
    } finally {
      setLoading(false) }
  }

  const fmtTime = (d) => d?.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' }) || ''

  return (
    <EmployeeLayout backTo="/employee/home" title="Mi turno">
      <div className="shift-page animate-fadeIn">
        <div className="shift-card">
          {/* Status indicator */}
          <div className={`shift-status-ring ${active ? 'active' : 'inactive'}`}>
            <div className="shift-status-inner">
              <span className="shift-status-icon">{active ? '⏱️' : '⏸️'}</span>
              <span className="shift-status-label">{active ? 'ACTIVO' : 'INACTIVO'}</span>
            </div>
          </div>

          <div className="shift-info">
            <p className="shift-name">{user?.name || 'Empleado'}</p>
            <p className="shift-role">{user?.employeeRole || 'Vendedor'}</p>
            <p className="shift-branch">{user?.branch || 'Sin sucursal'}</p>
          </div>

          {lastChange && (
            <p className="shift-last-change">
              Último cambio: <strong>{fmtTime(lastChange)}</strong>
            </p>
          )}

          <button
            className={`shift-toggle-btn ${active ? 'deactivate' : 'activate'}`}
            onClick={handleToggle}
            disabled={loading}
          >
            {loading ? 'Actualizando…' : active ? 'Terminar turno' : 'Iniciar turno'}
          </button>
        </div>

        {/* Info card */}
        <div className="shift-perms">
          <p className="shift-perms-title">Permisos asignados</p>
          <div className="shift-perm-row">
            <span>Aplicar descuentos</span>
            <span className={`shift-perm-val ${user?.discounts ? 'yes' : 'no'}`}>
              {user?.discounts ? '✓ Sí' : '✕ No'}
            </span>
          </div>
          <div className="shift-perm-row">
            <span>Editar tickets</span>
            <span className={`shift-perm-val ${['subadmin','admin'].includes(user?.employeeRole?.toLowerCase()) ? 'yes' : 'no'}`}>
              {['subadmin','admin'].includes(user?.employeeRole?.toLowerCase()) ? '✓ Sí' : '✕ No'}
            </span>
          </div>
        </div>
      </div>
    </EmployeeLayout>
  )
}
