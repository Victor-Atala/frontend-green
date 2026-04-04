import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'
import { useClub } from '../../context/ClubContext.jsx'
import { clubService } from '../../services/api.js'
import './SelectClub.css'

function StoreIcon() {
  return (
    <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M3 9l1-6h16l1 6"/>
      <path d="M3 9a2 2 0 0 0 2 2 2 2 0 0 0 2-2 2 2 0 0 0 2 2 2 2 0 0 0 2-2 2 2 0 0 0 2 2 2 2 0 0 0 2-2"/>
      <path d="M5 11v8a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-8"/>
      <path d="M9 21v-6h6v6"/>
    </svg>
  )
}

export default function SelectClub() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const { selectClub } = useClub()
  const [clubs, setClubs] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    clubService.getAll()
      .then(r => setClubs(r.data || []))
      .catch(() => setClubs([]))
      .finally(() => setLoading(false))
  }, [])

  const handleSelect = (club) => {
    selectClub(club)
    navigate('/home')
  }

  // Demo clubs if API not ready
  const displayClubs = clubs.length ? clubs : [
    { id: 1, name: 'Club Centro', location: 'Centro' },
    { id: 2, name: 'Club Oriente', location: 'Oriente' },
  ]

  return (
    <div className="selclub-page">
      {/* Left panel */}
      <div className="selclub-left animate-fadeIn">
        <img src="/logo-dark.svg" alt="Green Friends" className="selclub-logo" />
        <div className="selclub-welcome">
          <p className="selclub-welcome-text">BIENVENIDO</p>
          <p className="selclub-username">{user?.name || 'Usuario'}</p>
        </div>
      </div>

      {/* Right panel */}
      <div className="selclub-right animate-slideInLeft">
        <h2 className="selclub-title">SELECCIONE UN CLUB</h2>

        <div className="selclub-list">
          {loading ? (
            <p style={{ color: 'white', padding: '20px' }}>Cargando...</p>
          ) : displayClubs.map((club, i) => (
            <button
              key={club.id}
              className="selclub-item animate-fadeIn"
              style={{ animationDelay: `${i * 0.08}s` }}
              onClick={() => handleSelect(club)}
            >
              <span className="selclub-item-icon"><StoreIcon /></span>
              <span className="selclub-item-name">{club.name}</span>
            </button>
          ))}

          <button
            className="selclub-item selclub-add animate-fadeIn"
            style={{ animationDelay: `${displayClubs.length * 0.08}s` }}
            onClick={() => navigate('/add-club')}
          >
            <span className="selclub-item-icon selclub-plus">+</span>
            <span className="selclub-item-name">AGREGAR</span>
          </button>
        </div>
      </div>
    </div>
  )
}
