import { useState, useRef, useEffect } from 'react'
import AdminLayout from '../../components/layout/AdminLayout.jsx'
import { useClub } from '../../context/ClubContext.jsx'
import Modal from '../../components/ui/Modal.jsx'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  Legend, ResponsiveContainer
} from 'recharts'
import './Home.css'

const MONTHS = ['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic']

// Demo data
const generateData = (period) => {
  const labels = period === 'Día actual' ? ['08:00','10:00','12:00','14:00','16:00','18:00']
    : period === 'Semana' ? ['Lun','Mar','Mié','Jue','Vie','Sáb','Dom']
    : period === 'Año' ? MONTHS
    : MONTHS

  return labels.map((name, i) => ({
    name,
    ventas: Math.floor(Math.random() * 40000) + 50000,
    previas: Math.floor(Math.random() * 20000) + 60000,
    reembolso: Math.floor(Math.random() * 5000),
    descuentos: Math.floor(Math.random() * 8000),
  }))
}

const SALE_TYPES = ['Ventas brutas', 'Ventas netas', 'Reembolso', 'Descuentos', 'Beneficio bruto']
const PERIODS = ['Día actual', 'Semana', 'Mes', 'Año']
const SUMMARIES = ['Resumen ventas', 'Ventas por artículos', 'Resumen por categorías']

function DropdownModal({ open, onClose, options, selected, onSelect, title }) {
  return (
    <Modal open={open} onClose={onClose} title={title} width={320}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        {options.map(opt => (
          <button
            key={opt}
            onClick={() => { onSelect(opt); onClose() }}
            style={{
              padding: '14px 16px',
              background: selected === opt ? 'var(--green-dark)' : 'transparent',
              color: selected === opt ? 'white' : 'var(--text-primary)',
              border: 'none',
              borderRadius: 'var(--radius-sm)',
              cursor: 'pointer',
              fontFamily: 'Nunito',
              fontWeight: 700,
              fontSize: 16,
              textAlign: 'left',
              transition: 'background 0.15s',
            }}
            onMouseEnter={e => { if (selected !== opt) e.currentTarget.style.background = 'var(--table-row-hover)' }}
            onMouseLeave={e => { if (selected !== opt) e.currentTarget.style.background = 'transparent' }}
          >
            {opt}
          </button>
        ))}
      </div>
    </Modal>
  )
}

function ChevronDown() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
      <polyline points="6 9 12 15 18 9"/>
    </svg>
  )
}

export default function Home() {
  const { club } = useClub()
  const [saleType, setSaleType] = useState('Ventas brutas')
  const [period, setPeriod] = useState('Mes')
  const [summary, setSummary] = useState('Resumen ventas')
  const [data, setData] = useState(() => generateData('Mes'))
  const [modalOpen, setModalOpen] = useState(null) // 'type' | 'period' | 'summary'

  useEffect(() => { setData(generateData(period)) }, [period])

  const handleExport = (format) => {
    alert(`Exportando en ${format}... (conectar con backend)`)
  }

  return (
    <AdminLayout>
      <div className="home-page">
        <div className="home-top-row">
          <h2 className="home-section-title">RESUMEN</h2>

          <button className="home-dropdown-btn" onClick={() => setModalOpen('summary')}>
            {summary} <ChevronDown />
          </button>
        </div>

        <div className="home-controls-row">
          <button className="home-dropdown-btn" onClick={() => setModalOpen('type')}>
            {saleType} <ChevronDown />
          </button>
          <button className="home-dropdown-btn" onClick={() => setModalOpen('period')}>
            {period} <ChevronDown />
          </button>

          <div className="home-export-group">
            {['PDF', 'Excel', 'PNG'].map(f => (
              <button key={f} className="home-export-btn" onClick={() => handleExport(f)}>{f}</button>
            ))}
          </div>
        </div>

        <div className="home-chart-container animate-fadeIn">
          <ResponsiveContainer width="100%" height={340}>
            <LineChart data={data} margin={{ top: 10, right: 20, bottom: 0, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
              <XAxis dataKey="name" tick={{ fill: '#ccc', fontSize: 12 }} />
              <YAxis tick={{ fill: '#ccc', fontSize: 12 }} tickFormatter={v => `${(v/1000).toFixed(0)}K`} />
              <Tooltip
                contentStyle={{ background: '#1a2a1a', border: '1px solid rgba(124,216,81,0.3)', borderRadius: 8 }}
                labelStyle={{ color: '#7CD851', fontWeight: 700 }}
                formatter={(v) => [`$${v.toLocaleString()}`, '']}
              />
              <Legend wrapperStyle={{ paddingTop: 12 }} />
              <Line type="monotone" dataKey="previas" stroke="#d4a017" strokeWidth={2} dot={{ r: 4, fill: '#d4a017' }} name="Período anterior" />
              <Line type="monotone" dataKey="ventas" stroke="#7CD851" strokeWidth={2} dot={{ r: 4, fill: '#7CD851' }} name={saleType} />
              {(saleType === 'Reembolso' || saleType === 'Ventas netas') && (
                <Line type="monotone" dataKey="reembolso" stroke="#60a5fa" strokeWidth={2} dot={{ r: 4 }} name="Reembolso" />
              )}
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Modals */}
      <DropdownModal
        open={modalOpen === 'type'}
        onClose={() => setModalOpen(null)}
        options={SALE_TYPES}
        selected={saleType}
        onSelect={setSaleType}
        title="Tipo de venta"
      />
      <DropdownModal
        open={modalOpen === 'period'}
        onClose={() => setModalOpen(null)}
        options={PERIODS}
        selected={period}
        onSelect={setPeriod}
        title="Período"
      />
      <DropdownModal
        open={modalOpen === 'summary'}
        onClose={() => setModalOpen(null)}
        options={SUMMARIES}
        selected={summary}
        onSelect={setSummary}
        title="Tipo de resumen"
      />
    </AdminLayout>
  )
}
