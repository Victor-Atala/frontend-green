import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useClub } from '../../context/ClubContext.jsx'
import EmployeeLayout from '../../components/layout/EmployeeLayout.jsx'
import Modal from '../../components/ui/Modal.jsx'
import { productService } from '../../services/api.js'
import './OrderEntry.css'

const TABS = ['Productos primos', 'Recetas', 'Combos']
const TEMPS = ['Caliente', 'Tibio', 'Ambiente', 'Frío']
const STYLES = ['Espeso', 'Normal', 'Líquido']

const DEMO_PRODUCTS = [
  { id: 'p1', name: 'Batido', volumePoints: 180, publicCost: 380, stock: 16, type: 'product',
    ingredients: 'Polvo de batido\nProteína\nManzana', recipe: 'Agrega dos cucharadas de polvo...\nColoca avena y mezcla.' },
  { id: 'p2', name: 'Té', volumePoints: 65, publicCost: 180, stock: 16, type: 'product',
    ingredients: 'Polvo de batido\nProteína\nManzana', recipe: 'Calienta agua a 80°C...\nAgrega el té y deja reposar.' },
]
const DEMO_RECIPES = [
  { id: 'r1', name: 'Batido (1L)', volumePoints: 180, publicCost: 120, stock: 10, type: 'recipe', category: 'Bebida',
    ingredients: 'Proteína\nManzana\nAvena', recipe: 'Mezcla todos los ingredientes...' },
]
const DEMO_COMBOS = [
  { id: 'c1', name: 'Desayuno completo', volumePoints: 180, publicCost: 120, stock: 99, type: 'combo',
    ingredients: 'Té, Aloe, Batido', recipe: '' },
]

function IngredientsModal({ open, onClose, item }) {
  return (
    <Modal open={open} onClose={onClose} title={`Ingredientes — ${item?.name}`} width={400}>
      <p style={{ whiteSpace: 'pre-line', lineHeight: 1.8, color: 'var(--text-secondary)', fontWeight: 600 }}>
        {item?.ingredients || 'Sin ingredientes registrados.'}
      </p>
      {item?.recipe && (
        <>
          <hr style={{ margin: '16px 0', borderColor: 'var(--border)' }} />
          <p style={{ fontWeight: 800, marginBottom: 8, fontSize: 14 }}>¿Cómo hacerlo?</p>
          <p style={{ whiteSpace: 'pre-line', lineHeight: 1.7, color: 'var(--text-secondary)', fontSize: 13 }}>
            {item.recipe}
          </p>
        </>
      )}
    </Modal>
  )
}

function VariantModal({ open, onClose, item, onSelect }) {
  // For products with variants (e.g. flavor), show picker
  const variants = item?.variants || []
  return (
    <Modal open={open} onClose={onClose} title={`Variantes — ${item?.name}`} width={340}>
      {variants.length === 0 ? (
        <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>Sin variantes registradas.</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {variants.map(v => (
            <button key={v} onClick={() => onSelect(v)} style={{
              padding: '12px 16px', background: 'var(--surface)', border: '2px solid var(--border)',
              borderRadius: 'var(--radius-sm)', fontFamily: 'Nunito', fontSize: 15, fontWeight: 700,
              cursor: 'pointer', textAlign: 'left', color: 'var(--text-primary)',
              transition: 'border-color 0.15s',
            }}
            onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--green-dark)'}
            onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
            >{v}</button>
          ))}
        </div>
      )}
    </Modal>
  )
}

function InlineDropdown({ options, value, onChange }) {
  return (
    <select
      className="order-inline-select"
      value={value}
      onChange={e => onChange(e.target.value)}
    >
      {options.map(o => <option key={o} value={o}>{o}</option>)}
    </select>
  )
}

function ProductImage({ item }) {
  const image = item.imageUrl || item.image_url || item.image || item.photoUrl || item.photo

  return image ? (
    <img className="order-item-image" src={image} alt="" />
  ) : (
    <span className="order-item-image-placeholder" aria-hidden="true">
      {item.name?.charAt(0).toUpperCase()}
    </span>
  )
}

export default function OrderEntry() {
  const navigate = useNavigate()
  const { club } = useClub()
  const [tab, setTab] = useState('Productos primos')
  const [items, setItems] = useState({ 'Productos primos': DEMO_PRODUCTS, Recetas: DEMO_RECIPES, Combos: DEMO_COMBOS })
  const [search, setSearch] = useState('')
  const [cart, setCart] = useState([]) // { id, name, qty, temp, style, publicCost, volumePoints, variant }
  const [ingrModal, setIngrModal] = useState(null) // item
  const [variantModal, setVariantModal] = useState(null) // item

  const currentItems = (items[tab] || []).filter(i =>
    i.name.toLowerCase().includes(search.toLowerCase())
  )

  useEffect(() => {
    if (!club?.id) return

    let cancelled = false
    productService.getAll(club.id)
      .then(({ data }) => {
        if (!cancelled && Array.isArray(data)) {
          setItems(previous => ({ ...previous, 'Productos primos': data }))
        }
      })
      .catch(() => {})

    return () => { cancelled = true }
  }, [club?.id])

  const cartRow = (id) => cart.find(x => x.id === id)

  const addItem = (item) => {
    if (item.variants?.length) { setVariantModal(item); return }
    setCart(c => {
      const ex = c.find(x => x.id === item.id)
      if (ex) return c.map(x => x.id === item.id ? { ...x, qty: x.qty + 1 } : x)
      return [...c, { ...item, qty: 1, temp: 'Ambiente', style: 'Normal', variant: null }]
    })
  }

  const removeItem = (id) => {
    setCart(c => {
      const ex = c.find(x => x.id === id)
      if (ex?.qty === 1) return c.filter(x => x.id !== id)
      return c.map(x => x.id === id ? { ...x, qty: x.qty - 1 } : x)
    })
  }

  const updateCartProp = (id, key, val) => {
    setCart(c => c.map(x => x.id === id ? { ...x, [key]: val } : x))
  }

  const handleVariantSelect = (variant) => {
    const item = variantModal
    setVariantModal(null)
    setCart(c => {
      const vid = `${item.id}_${variant}`
      const ex = c.find(x => x.id === vid)
      if (ex) return c.map(x => x.id === vid ? { ...x, qty: x.qty + 1 } : x)
      return [...c, { ...item, id: vid, qty: 1, temp: 'Ambiente', style: 'Normal', variant }]
    })
  }

  const handleContinue = () => {
    if (cart.length === 0) return
    navigate('/employee/create-ticket', { state: { cart } })
  }

  return (
    <EmployeeLayout backTo="/employee/home" title="Club 1">
      <div className="order-page">
        <h2 className="order-page-title">Tomar orden</h2>

        {/* Toolbar */}
        <div className="order-toolbar">
          <div className="order-tab-wrap">
            <select className="order-tab-select" value={tab} onChange={e => { setTab(e.target.value); setSearch('') }}>
              {TABS.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="order-tab-chevron">
              <polyline points="6 9 12 15 18 9"/>
            </svg>
          </div>
          <div className="order-search-box">
            <input
              className="order-search-inp"
              placeholder="Buscar producto"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>
          </div>
        </div>

        {/* Table */}
        <div className="order-table-wrap">
          <table className="order-table">
            <thead>
              <tr>
                <th></th>
                <th>Nombre del producto</th>
                <th>Puntos de volumen</th>
                <th>Costo público</th>
                {tab !== 'Combos' && <th>Estilo</th>}
                {tab !== 'Combos' && <th>Temperatura</th>}
                <th>Ingredientes</th>
                <th>Stock</th>
                <th>Agregar</th>
              </tr>
            </thead>
            <tbody>
              {currentItems.map(item => {
                const row = cartRow(item.id)
                return (
                  <tr key={item.id}>
                    <td><ProductImage item={item} /></td>
                    <td className="order-item-name-cell">
                      {item.name}
                      {item.variant && <span className="order-variant-tag">{item.variant}</span>}
                    </td>
                    <td>{item.volumePoints} pts</td>
                    <td>${Number(item.publicCost || 0).toFixed(2)}</td>
                    {tab !== 'Combos' && (
                      <td>
                        <InlineDropdown
                          options={STYLES}
                          value={row?.style || 'Normal'}
                          onChange={v => row ? updateCartProp(item.id, 'style', v) : null}
                        />
                      </td>
                    )}
                    {tab !== 'Combos' && (
                      <td>
                        <InlineDropdown
                          options={TEMPS}
                          value={row?.temp || 'Ambiente'}
                          onChange={v => row ? updateCartProp(item.id, 'temp', v) : null}
                        />
                      </td>
                    )}
                    <td>
                      <div className="order-ingr-cell">
                        <span style={{ whiteSpace: 'pre-line', fontSize: 12 }}>
                          {(item.ingredients || '').split('\n').slice(0, 3).join('\n')}
                        </span>
                        <button
                          className="order-ingr-btn"
                          onClick={() => setIngrModal(item)}
                          title="Ver receta"
                        >
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>
                            <polyline points="15 3 21 3 21 9"/>
                            <line x1="10" y1="14" x2="21" y2="3"/>
                          </svg>
                        </button>
                      </div>
                    </td>
                    <td className="order-stock-cell">&lt;{item.stock}&gt;</td>
                    <td>
                      <div className="order-qty-controls">
                        <button className="order-qty-btn plus" onClick={() => addItem(item)}>+</button>
                        {row && <span className="order-qty-num">{row.qty}</span>}
                        {row && <button className="order-qty-btn minus" onClick={() => removeItem(item.id)}>−</button>}
                      </div>
                    </td>
                  </tr>
                )
              })}
              {currentItems.length === 0 && (
                <tr>
                  <td colSpan={9} style={{ textAlign: 'center', padding: '32px', color: 'var(--text-muted)' }}>
                    Sin resultados
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Continue button */}
        {cart.length > 0 && (
          <div className="order-footer animate-fadeIn">
            <span className="order-footer-summary">
              {cart.reduce((s,x) => s+x.qty, 0)} artículo(s) ·{' '}
              ${cart.reduce((s,x) => s + x.publicCost * x.qty, 0).toFixed(2)}
            </span>
            <button className="order-continue-btn" onClick={handleContinue}>
              Continuar
            </button>
          </div>
        )}
      </div>

      <IngredientsModal open={!!ingrModal} onClose={() => setIngrModal(null)} item={ingrModal} />
      <VariantModal
        open={!!variantModal}
        onClose={() => setVariantModal(null)}
        item={variantModal}
        onSelect={handleVariantSelect}
      />
    </EmployeeLayout>
  )
}
