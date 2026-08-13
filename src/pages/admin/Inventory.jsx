import { useState, useEffect } from 'react'
import AdminLayout from '../../components/layout/AdminLayout.jsx'
import { useClub } from '../../context/ClubContext.jsx'
import Input from '../../components/ui/Input.jsx'
import Button from '../../components/ui/Button.jsx'
import Modal from '../../components/ui/Modal.jsx'
import ConfirmDialog from '../../components/ui/ConfirmDialog.jsx'
import { productService } from '../../services/api.js'
import './Inventory.css'

// ── Icons ──────────────────────────────────────────────────────────────────
const EditIcon = () => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
  </svg>
)
const TrashIcon = () => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <polyline points="3 6 5 6 21 6"/>
    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
    <path d="M10 11v6"/><path d="M14 11v6"/>
    <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
  </svg>
)
const SearchIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
  </svg>
)
const PlusIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
    <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
  </svg>
)

// ── Demo Data ──────────────────────────────────────────────────────────────
const DEMO_PRODUCTS = [
  { id: 1, name: 'Proteína (5kg)', volumePoints: 180, publicCost: 380, buyCost: 258.4, supplierDiscount: '32%', profitBase: '$102.6 (27%)', stock: 16, imageUrl: '' },
  { id: 2, name: 'B12 (100 tabletas)', volumePoints: 65, publicCost: 180, buyCost: 121.6, supplierDiscount: '32%', profitBase: '$46.00 (12%)', stock: 16, imageUrl: '' },
]
const DEMO_RECIPES = [
  { id: 1, name: 'Batido (1L)', volumePoints: 180, publicCost: 120, category: 'Bebida', quantity: '1 unidad', ingredients: 'Polvo de batido de galleta\nProteína\nManzana', recipe: 'Agrega dos cucharadas...\nColoca avena - - -' },
  { id: 2, name: 'Hotcakes de avena', volumePoints: 65, publicCost: 180, category: 'Alimento', quantity: '2 unidades', ingredients: 'Proteína\nAvena\nManzana', recipe: '' },
]
const DEMO_COMBOS = [
  { id: 1, name: 'Desayuno completo', volumePoints: 180, publicCost: 120, availability: '07:00-11:00', days: 'Todos', clubs: 'Todos', includes: 'Té\nAloe\nBatido' },
  { id: 2, name: '2x1 en batidos', volumePoints: 65, publicCost: 180, availability: '07:00-12:00', days: 'Martes', clubs: 'Centro', includes: 'Batido especial' },
]

// ── Product Form ───────────────────────────────────────────────────────────
function ProductForm({ initial = {}, onSave, onCancel, isEdit }) {
  const [form, setForm] = useState({
    name: initial.name || '', volumePoints: initial.volumePoints || '',
    publicCost: initial.publicCost || '', buyCost: initial.buyCost || '',
    supplierDiscount: initial.supplierDiscount || '', profitBase: initial.profitBase || '',
    stock: initial.stock || '', imageUrl: initial.imageUrl || initial.image_url || initial.image || '',
  })
  const [editField, setEditField] = useState({})
  const [loading, setLoading] = useState(false)
  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }))
  const toggleEdit = k => setEditField(f => ({ ...f, [k]: !f[k] }))
  const fields = [
    { k: 'name', label: 'Nombre del producto', placeholder: 'Ej. Proteína de chocolate' },
    { k: 'volumePoints', label: 'Puntos de volumen', type: 'number', inputMode: 'numeric', placeholder: 'Ej. 180' },
    { k: 'publicCost', label: 'Costo público', type: 'number', inputMode: 'decimal', placeholder: 'Ej. 380.00' },
    { k: 'buyCost', label: 'Costo compra', type: 'number', inputMode: 'decimal', placeholder: 'Ej. 258.40' },
    { k: 'supplierDiscount', label: 'Descuento proveedor', placeholder: 'Ej. 32%' },
    { k: 'profitBase', label: 'Base de ganancia', placeholder: 'Ej. $102.60 (27%)' },
    { k: 'stock', label: 'Stock', type: 'number', inputMode: 'numeric', placeholder: 'Ej. 16' },
  ]
  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try { await onSave(form) } finally { setLoading(false) }
  }
  return (
    <form onSubmit={handleSubmit}>
      <h3 className="inv-modal-title">{isEdit ? 'EDITAR PRODUCTO' : 'REGISTRAR PRODUCTO'}</h3>
      <div className="inv-modal-grid">
        {fields.map(({ k, label, type = 'text', placeholder, inputMode }) => (
          <Input key={k} label={label} type={type} value={form[k]} placeholder={placeholder}
            inputMode={inputMode}
            autoFocus={!isEdit && k === 'name'} onChange={set(k)}
            readOnly={isEdit && !editField[k]} onEdit={isEdit ? () => toggleEdit(k) : undefined} required />
        ))}
        <Input
          label="Imagen del producto"
          type="url"
          value={form.imageUrl}
          placeholder="https://ejemplo.com/producto.jpg"
          onChange={set('imageUrl')}
          readOnly={isEdit && !editField.imageUrl}
          onEdit={isEdit ? () => toggleEdit('imageUrl') : undefined}
        />
      </div>
      {form.imageUrl && (
        <div className="inv-image-preview">
          <img src={form.imageUrl} alt="Vista previa del producto" />
          <span>Vista previa</span>
        </div>
      )}
      <div className="inv-modal-actions">
        <Button type="button" variant="ghost" onClick={onCancel}>Cancelar</Button>
        <Button type="submit" variant="secondary" loading={loading}>{isEdit ? 'Guardar' : 'Registrar'}</Button>
      </div>
    </form>
  )
}

// ── Recipe Form ────────────────────────────────────────────────────────────
function RecipeForm({ initial = {}, onSave, onCancel, isEdit }) {
  const [form, setForm] = useState({
    name: initial.name || '', volumePoints: initial.volumePoints || '',
    publicCost: initial.publicCost || '', category: initial.category || '',
    recipe: initial.recipe || '', ingredients: initial.ingredients || '',
  })
  const [editField, setEditField] = useState({})
  const [loading, setLoading] = useState(false)
  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }))
  const toggleEdit = k => setEditField(f => ({ ...f, [k]: !f[k] }))
  const handleSubmit = async (e) => {
    e.preventDefault(); setLoading(true)
    try { await onSave(form) } finally { setLoading(false) }
  }
  return (
    <form onSubmit={handleSubmit}>
      <h3 className="inv-modal-title">{isEdit ? 'EDITAR RECETA' : 'REGISTRAR RECETA'}</h3>
      <div className="inv-modal-grid">
        <Input label="Nombre de la receta" value={form.name} onChange={set('name')} readOnly={isEdit && !editField.name} onEdit={isEdit ? () => toggleEdit('name') : undefined} required />
        <Input label="Puntos de volumen" value={form.volumePoints} onChange={set('volumePoints')} readOnly={isEdit && !editField.volumePoints} onEdit={isEdit ? () => toggleEdit('volumePoints') : undefined} required />
        <Input label="Costo público" type="number" value={form.publicCost} onChange={set('publicCost')} readOnly={isEdit && !editField.publicCost} onEdit={isEdit ? () => toggleEdit('publicCost') : undefined} required />
        <Input label="Categoría" value={form.category} onChange={set('category')} readOnly={isEdit && !editField.category} onEdit={isEdit ? () => toggleEdit('category') : undefined} required />
      </div>
      <div className="inv-modal-col">
        <div className="inv-textarea-group">
          <label className="gf-input-label">Receta {isEdit && <button type="button" className="gf-input-edit-btn-inline" onClick={() => toggleEdit('recipe')}><EditIcon /></button>}</label>
          <textarea className="gf-textarea" value={form.recipe} onChange={set('recipe')} readOnly={isEdit && !editField.recipe} rows={4} required />
        </div>
        <div className="inv-textarea-group">
          <label className="gf-input-label">Ingredientes {isEdit && <button type="button" className="gf-input-edit-btn-inline" onClick={() => toggleEdit('ingredients')}><EditIcon /></button>}</label>
          <textarea className="gf-textarea" value={form.ingredients} onChange={set('ingredients')} readOnly={isEdit && !editField.ingredients} rows={3} required />
        </div>
      </div>
      <div className="inv-modal-actions">
        <Button type="button" variant="ghost" onClick={onCancel}>Cancelar</Button>
        <Button type="submit" variant="secondary" loading={loading}>{isEdit ? 'Guardar' : 'Registrar'}</Button>
      </div>
    </form>
  )
}

// ── Combo Form ─────────────────────────────────────────────────────────────
function ComboForm({ initial = {}, onSave, onCancel, isEdit }) {
  const [form, setForm] = useState({
    name: initial.name || '', volumePoints: initial.volumePoints || '',
    publicCost: initial.publicCost || '', startTime: initial.startTime || '',
    endTime: initial.endTime || '', days: initial.days || '',
    clubs: initial.clubs || '', includes: initial.includes || '',
  })
  const [editField, setEditField] = useState({})
  const [loading, setLoading] = useState(false)
  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }))
  const toggleEdit = k => setEditField(f => ({ ...f, [k]: !f[k] }))
  const handleSubmit = async (e) => {
    e.preventDefault(); setLoading(true)
    try { await onSave(form) } finally { setLoading(false) }
  }
  return (
    <form onSubmit={handleSubmit}>
      <h3 className="inv-modal-title">{isEdit ? 'EDITAR COMBO' : 'REGISTRAR COMBO'}</h3>
      <div className="inv-modal-grid">
        <Input label="Nombre del combo" value={form.name} onChange={set('name')} readOnly={isEdit && !editField.name} onEdit={isEdit ? () => toggleEdit('name') : undefined} required />
        <Input label="Puntos de volumen" value={form.volumePoints} onChange={set('volumePoints')} readOnly={isEdit && !editField.volumePoints} onEdit={isEdit ? () => toggleEdit('volumePoints') : undefined} required />
        <Input label="Clubs que aplican" value={form.clubs} onChange={set('clubs')} readOnly={isEdit && !editField.clubs} onEdit={isEdit ? () => toggleEdit('clubs') : undefined} required />
        <div />
        <div>
          <label className="gf-input-label">Disponibilidad - Hora inicio</label>
          <Input type="time" value={form.startTime} onChange={set('startTime')} readOnly={isEdit && !editField.startTime} onEdit={isEdit ? () => toggleEdit('startTime') : undefined} />
        </div>
        <div>
          <label className="gf-input-label">Hora fin</label>
          <Input type="time" value={form.endTime} onChange={set('endTime')} readOnly={isEdit && !editField.endTime} onEdit={isEdit ? () => toggleEdit('endTime') : undefined} />
        </div>
        <Input label="Días" value={form.days} onChange={set('days')} placeholder="Ej: Lunes, Martes o Todos" readOnly={isEdit && !editField.days} onEdit={isEdit ? () => toggleEdit('days') : undefined} required />
      </div>
      <div className="inv-textarea-group" style={{ marginTop: 12 }}>
        <label className="gf-input-label">Que incluye: {isEdit && <button type="button" className="gf-input-edit-btn-inline" onClick={() => toggleEdit('includes')}><EditIcon /></button>}</label>
        <textarea className="gf-textarea" value={form.includes} onChange={set('includes')} readOnly={isEdit && !editField.includes} rows={4} required />
      </div>
      <div className="inv-modal-actions">
        <Button type="button" variant="ghost" onClick={onCancel}>Cancelar</Button>
        <Button type="submit" variant="secondary" loading={loading}>{isEdit ? 'Guardar' : 'Registrar'}</Button>
      </div>
    </form>
  )
}

// ── Main Inventory Component ────────────────────────────────────────────────
export default function Inventory() {
  const { club } = useClub()
  const [tab, setTab] = useState('Ingrediente primo')
  const [products, setProducts] = useState(DEMO_PRODUCTS)
  const [recipes, setRecipes] = useState(DEMO_RECIPES)
  const [combos, setCombos] = useState(DEMO_COMBOS)
  const [search, setSearch] = useState('')
  const [modal, setModal] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [recipeInfo, setRecipeInfo] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const TABS = ['Ingrediente primo', 'Recetas', 'Combos']

  useEffect(() => {
    if (!club?.id) return

    let cancelled = false
    productService.getAll(club.id)
      .then(({ data }) => {
        if (!cancelled && Array.isArray(data)) setProducts(data)
      })
      .catch(() => {})

    return () => { cancelled = true }
  }, [club?.id])

  const filteredProducts = products.filter(p => p.name.toLowerCase().includes(search.toLowerCase()))
  const filteredRecipes = recipes.filter(r => r.name.toLowerCase().includes(search.toLowerCase()))
  const filteredCombos = combos.filter(c => c.name.toLowerCase().includes(search.toLowerCase()))

  const handleDelete = () => {
    setDeleting(true)
    if (tab === 'Ingrediente primo') setProducts(p => p.filter(x => x.id !== deleteTarget.id))
    if (tab === 'Recetas') setRecipes(r => r.filter(x => x.id !== deleteTarget.id))
    if (tab === 'Combos') setCombos(c => c.filter(x => x.id !== deleteTarget.id))
    setDeleteTarget(null); setDeleting(false)
  }

  const saveProduct = async (form) => {
    const data = {
      ...form,
      volumePoints: Number(form.volumePoints) || 0,
      publicCost: Number(form.publicCost) || 0,
      buyCost: Number(form.buyCost) || 0,
      stock: Number(form.stock) || 0,
      clubId: club?.id,
    }

    if (club?.id) {
      const response = modal === 'add'
        ? await productService.create(data)
        : await productService.update(modal.id, data)
      if (modal === 'add') setProducts(p => [...p, response.data])
      else setProducts(p => p.map(x => x.id === modal.id ? response.data : x))
    } else if (modal === 'add') {
      setProducts(p => [...p, { ...data, id: Date.now() }])
    } else {
      setProducts(p => p.map(x => x.id === modal.id ? { ...x, ...data } : x))
    }
    setModal(null)
  }
  const saveRecipe = async (form) => {
    if (modal === 'add') setRecipes(r => [...r, { ...form, id: Date.now() }])
    else setRecipes(r => r.map(x => x.id === modal.id ? { ...x, ...form } : x))
    setModal(null)
  }
  const saveCombo = async (form) => {
    if (modal === 'add') setCombos(c => [...c, { ...form, id: Date.now() }])
    else setCombos(c => c.map(x => x.id === modal.id ? { ...x, ...form } : x))
    setModal(null)
  }

  const addLabel = tab === 'Ingrediente primo' ? 'Agregar producto' : tab === 'Recetas' ? 'Agregar recetas' : 'Agregar combos'
  const searchLabel = tab === 'Ingrediente primo' ? 'Buscar producto' : tab === 'Recetas' ? 'Buscar recetas' : 'Buscar combos'

  return (
    <AdminLayout>
      <div className="inv-page">
        {/* Toolbar */}
        <div className="inv-toolbar">
          <span className="inv-title">INVENTARIO</span>
          <div className="inv-tab-select">
            <select value={tab} onChange={e => { setTab(e.target.value); setSearch('') }} className="gf-select inv-tab-dropdown">
              {TABS.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div className="inv-search">
            <SearchIcon />
            <input className="inv-search-input" placeholder={searchLabel} value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <button className="inv-add-btn" onClick={() => setModal('add')}>
            {addLabel} <PlusIcon />
          </button>
        </div>

        {/* Table */}
        <div className="inv-table-wrapper">
          <table className="inv-table">
            {tab === 'Ingrediente primo' && (
              <>
                <thead>
                  <tr>
                    <th></th>
                    <th>Nombre del producto</th>
                    <th>Puntos de volumen</th>
                    <th>Costo público</th>
                    <th>Costo compra</th>
                    <th>Descuento proveedor</th>
                    <th>Base de ganancia</th>
                    <th>Stock</th>
                    <th>Editar</th>
                    <th>Eliminar</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProducts.map(p => (
                    <tr key={p.id}>
                      <td><span className="inv-product-icon">🧴</span></td>
                      <td>{p.name}</td>
                      <td>{p.volumePoints} pts</td>
                      <td>${p.publicCost}</td>
                      <td>${p.buyCost} ({p.supplierDiscount})</td>
                      <td>{p.supplierDiscount}</td>
                      <td>{p.profitBase}</td>
                      <td>&lt;{p.stock}&gt;</td>
                      <td><button className="inv-icon-btn" onClick={() => setModal(p)}><EditIcon /></button></td>
                      <td><button className="inv-icon-btn danger" onClick={() => setDeleteTarget(p)}><TrashIcon /></button></td>
                    </tr>
                  ))}
                </tbody>
              </>
            )}

            {tab === 'Recetas' && (
              <>
                <thead>
                  <tr>
                    <th></th>
                    <th>Nombre de la receta</th>
                    <th>Puntos de volumen</th>
                    <th>Costo público</th>
                    <th>Categoría</th>
                    <th>Cantidad</th>
                    <th>Ingredientes</th>
                    <th>Editar</th>
                    <th>Eliminar</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRecipes.map(r => (
                    <tr key={r.id}>
                      <td><span className="inv-product-icon">🥤</span></td>
                      <td>
                        <div>{r.name}</div>
                        {r.recipe && (
                          <button className="inv-recipe-link" onClick={() => setRecipeInfo(r)}>¿Cómo hacerlo?</button>
                        )}
                      </td>
                      <td>{r.volumePoints} pts</td>
                      <td>${r.publicCost}</td>
                      <td>{r.category}</td>
                      <td>{r.quantity}</td>
                      <td style={{ whiteSpace: 'pre-line', fontSize: 13 }}>{r.ingredients}</td>
                      <td><button className="inv-icon-btn" onClick={() => setModal(r)}><EditIcon /></button></td>
                      <td><button className="inv-icon-btn danger" onClick={() => setDeleteTarget(r)}><TrashIcon /></button></td>
                    </tr>
                  ))}
                </tbody>
              </>
            )}

            {tab === 'Combos' && (
              <>
                <thead>
                  <tr>
                    <th></th>
                    <th>Nombre del combo</th>
                    <th>Puntos de volumen</th>
                    <th>Costo público</th>
                    <th>Disponibilidad por horario y días</th>
                    <th>Clubs que aplican</th>
                    <th>Que incluye:</th>
                    <th>Editar</th>
                    <th>Eliminar</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCombos.map(c => (
                    <tr key={c.id}>
                      <td><span className="inv-product-icon">🍱</span></td>
                      <td>{c.name}</td>
                      <td>{c.volumePoints} pts</td>
                      <td style={{ color: 'var(--green-dark)', fontWeight: 700 }}>${c.publicCost}</td>
                      <td>{c.availability}<br /><small>{c.days}</small></td>
                      <td>{c.clubs}</td>
                      <td style={{ whiteSpace: 'pre-line', fontSize: 13 }}>{c.includes}</td>
                      <td><button className="inv-icon-btn" onClick={() => setModal(c)}><EditIcon /></button></td>
                      <td><button className="inv-icon-btn danger" onClick={() => setDeleteTarget(c)}><TrashIcon /></button></td>
                    </tr>
                  ))}
                </tbody>
              </>
            )}
          </table>
        </div>
      </div>

      {/* Product modal */}
      {tab === 'Ingrediente primo' && (
        <Modal open={modal !== null} onClose={() => setModal(null)} width={640}>
          <ProductForm
            initial={modal !== 'add' ? modal : {}}
            onSave={saveProduct}
            onCancel={() => setModal(null)}
            isEdit={modal !== 'add'}
          />
        </Modal>
      )}

      {/* Recipe modal */}
      {tab === 'Recetas' && (
        <Modal open={modal !== null} onClose={() => setModal(null)} width={640}>
          <RecipeForm
            initial={modal !== 'add' ? modal : {}}
            onSave={saveRecipe}
            onCancel={() => setModal(null)}
            isEdit={modal !== 'add'}
          />
        </Modal>
      )}

      {/* Combo modal */}
      {tab === 'Combos' && (
        <Modal open={modal !== null} onClose={() => setModal(null)} width={640}>
          <ComboForm
            initial={modal !== 'add' ? modal : {}}
            onSave={saveCombo}
            onCancel={() => setModal(null)}
            isEdit={modal !== 'add'}
          />
        </Modal>
      )}

      {/* Recipe "Cómo hacerlo" modal */}
      <Modal open={!!recipeInfo} onClose={() => setRecipeInfo(null)} title={`¿Cómo hacerlo? — ${recipeInfo?.name}`} width={420}>
        <p style={{ whiteSpace: 'pre-line', lineHeight: 1.7, color: 'var(--text-secondary)' }}>
          {recipeInfo?.recipe || 'Sin instrucciones registradas.'}
        </p>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="¿Eliminar elemento?"
        message={`¿Seguro que deseas eliminar "${deleteTarget?.name}"? Esta acción no se puede deshacer.`}
      />
    </AdminLayout>
  )
}
