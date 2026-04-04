import { useState, useEffect } from 'react'
import AdminLayout from '../../components/layout/AdminLayout.jsx'
import { useClub } from '../../context/ClubContext.jsx'
import { staffService, clubService } from '../../services/api.js'
import Input from '../../components/ui/Input.jsx'
import Button from '../../components/ui/Button.jsx'
import Modal from '../../components/ui/Modal.jsx'
import ConfirmDialog from '../../components/ui/ConfirmDialog.jsx'
import './Staff.css'

const DEMO_STAFF = [
  { id: 1, name: 'Andrea', role: 'Vendedora', token: 'AKRF4', shift: 'Activo', discounts: true, branch: 'Centro' },
  { id: 2, name: 'Andrea', role: 'Vendedora', token: 'AKRF4', shift: 'Inactivo', discounts: false, branch: 'Oriente' },
]

function generateToken() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
  return Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join('')
}

function StaffForm({ initial = {}, clubs = [], onSave, onCancel, title, isEdit }) {
  const [form, setForm] = useState({
    name: initial.name || '',
    role: initial.role || '',
    token: initial.token || '',
    branch: initial.branch || '',
    discounts: initial.discounts ?? false,
  })
  const [editField, setEditField] = useState({})
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }))
  const toggleEdit = k => setEditField(f => ({ ...f, [k]: !f[k] }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name || !form.role || !form.token || !form.branch)
      return setError('Completa todos los campos.')
    setLoading(true)
    try { await onSave(form) }
    catch (err) { setError(err.response?.data?.message || 'Error al guardar.') }
    finally { setLoading(false) }
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <h3 style={{ fontWeight: 900, fontSize: 20, color: isEdit ? 'var(--white)' : 'var(--text-primary)' }}>{title}</h3>

      {['name','role'].map(k => (
        <Input
          key={k}
          label={k === 'name' ? 'Nombre' : 'Rol'}
          value={form[k]}
          onChange={set(k)}
          readOnly={isEdit && !editField[k]}
          onEdit={isEdit ? () => toggleEdit(k) : undefined}
          required
        />
      ))}

      <div style={{ display: 'flex', gap: 10, alignItems: 'flex-end' }}>
        <Input
          label="Token"
          value={form.token}
          readOnly
          style={{ flex: 1 }}
        />
        <Button type="button" variant="ghost" size="sm"
          onClick={() => setForm(f => ({ ...f, token: generateToken() }))}
          style={{ background: 'white', flexShrink: 0, marginBottom: 0 }}>
          Generar token
        </Button>
      </div>

      <div>
        <label style={{ fontSize: 13, fontWeight: 700, color: isEdit ? 'var(--white)' : 'var(--text-primary)', display: 'block', marginBottom: 6 }}>Sucursal</label>
        <select
          value={form.branch}
          onChange={set('branch')}
          className="gf-select"
          required
        >
          <option value="">Seleccionar sucursal</option>
          {clubs.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
          <option value="Centro">Centro</option>
          <option value="Oriente">Oriente</option>
        </select>
      </div>

      <div>
        <label style={{ fontSize: 13, fontWeight: 700, color: isEdit ? 'var(--white)' : 'var(--text-primary)', display: 'block', marginBottom: 6 }}>Descuentos</label>
        <select value={form.discounts ? 'si' : 'no'} onChange={e => setForm(f => ({ ...f, discounts: e.target.value === 'si' }))} className="gf-select">
          <option value="si">Sí</option>
          <option value="no">No</option>
        </select>
      </div>

      {error && <p className="auth-error">{error}</p>}

      <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
        <Button type="button" variant="ghost" onClick={onCancel} fullWidth>Cancelar</Button>
        <Button type="submit" variant="primary" loading={loading} fullWidth>
          {isEdit ? 'Guardar cambios' : 'Registrar'}
        </Button>
      </div>
    </form>
  )
}

export default function Staff() {
  const { club } = useClub()
  const [staff, setStaff] = useState(DEMO_STAFF)
  const [clubs, setClubs] = useState([])
  const [modal, setModal] = useState(null) // null | 'add' | staffObj
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    staffService.getByClub(club?.id).then(r => setStaff(r.data || DEMO_STAFF)).catch(() => {})
    clubService.getAll().then(r => setClubs(r.data || [])).catch(() => {})
  }, [club])

  const handleAdd = async (form) => {
    const newStaff = { ...form, id: Date.now() }
    setStaff(s => [...s, newStaff])
    setModal(null)
  }

  const handleEdit = async (form) => {
    setStaff(s => s.map(m => m.id === modal.id ? { ...m, ...form } : m))
    setModal(null)
  }

  const handleDelete = async () => {
    setDeleting(true)
    setStaff(s => s.filter(m => m.id !== deleteTarget.id))
    setDeleteTarget(null)
    setDeleting(false)
  }

  return (
    <AdminLayout>
      <div className="staff-page">
        <h2 className="staff-title">PERSONAL REGISTRADO</h2>

        <div className="staff-grid">
          {staff.map(member => (
            <div key={member.id} className="staff-card animate-fadeIn">
              <div className="staff-card-header">
                <span />
                <button className="staff-edit-btn" onClick={() => setModal(member)} aria-label="Editar">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                  </svg>
                </button>
              </div>
              <p><strong>Nombre:</strong> {member.name}</p>
              <p><strong>Rol:</strong> {member.role}</p>
              <p><strong>Token:</strong> {member.token}</p>
              <hr className="staff-divider" />
              <p><strong>Turno:</strong> <span className={`staff-badge ${member.shift === 'Activo' ? 'active' : 'inactive'}`}>{member.shift}</span></p>
              <p><strong>Aplicar descuentos:</strong> {member.discounts ? 'Sí' : 'No'}</p>
              <p><strong>Sucursal:</strong> {member.branch}</p>
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 8 }}>
          <Button variant="primary" onClick={() => setModal('add')}>
            Registrar personal
          </Button>
        </div>
      </div>

      {/* Add modal */}
      <Modal open={modal === 'add'} onClose={() => setModal(null)} width={460}>
        <StaffForm
          clubs={clubs}
          onSave={handleAdd}
          onCancel={() => setModal(null)}
          title="REGISTRAR PERSONAL"
        />
      </Modal>

      {/* Edit modal */}
      <Modal open={modal && modal !== 'add'} onClose={() => setModal(null)} width={460}>
        {modal && modal !== 'add' && (
          <StaffForm
            initial={modal}
            clubs={clubs}
            onSave={handleEdit}
            onCancel={() => setModal(null)}
            title="EDITAR PERSONAL"
            isEdit
          />
        )}
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="¿Eliminar personal?"
        message={`¿Seguro que deseas eliminar a ${deleteTarget?.name}? Esta acción no se puede deshacer.`}
      />
    </AdminLayout>
  )
}
