import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'
import { useClub } from '../../context/ClubContext.jsx'
import EmployeeLayout from '../../components/layout/EmployeeLayout.jsx'
import './EmployeeHome.css'

const MENU_ITEMS = [
  {
    label: 'Tomar orden',
    path: '/employee/order',
    icon: (
      <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.5" xmlns="http://www.w3.org/2000/svg">
        <rect x="10" y="6" width="36" height="48" rx="3"/>
        <line x1="18" y1="18" x2="38" y2="18"/><line x1="18" y1="26" x2="38" y2="26"/>
        <line x1="18" y1="34" x2="30" y2="34"/>
        <rect x="14" y="15" width="5" height="5" rx="1"/>
        <rect x="14" y="23" width="5" height="5" rx="1"/>
        <rect x="14" y="31" width="5" height="5" rx="1"/>
        <line x1="42" y1="38" x2="56" y2="52"/><line x1="56" y1="38" x2="42" y2="52"/>
        <circle cx="49" cy="45" r="10"/>
        <line x1="49" y1="39" x2="49" y2="51"/><line x1="43" y1="45" x2="55" y2="45"/>
      </svg>
    ),
  },
  {
    label: 'Imprimir tickets',
    path: '/employee/tickets',
    icon: (
      <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.5" xmlns="http://www.w3.org/2000/svg">
        <rect x="12" y="4" width="40" height="52" rx="3"/>
        <line x1="20" y1="20" x2="44" y2="20"/>
        <line x1="20" y1="28" x2="44" y2="28"/>
        <line x1="20" y1="36" x2="36" y2="36"/>
        <text x="30" y="52" textAnchor="middle" fontSize="14" fontWeight="bold" stroke="none" fill="currentColor">$</text>
        <path d="M12 50 Q16 54 20 50 Q24 46 28 50 Q32 54 36 50 Q40 46 44 50 Q48 54 52 50" strokeLinecap="round"/>
      </svg>
    ),
  },
  {
    label: 'Agregar cliente',
    path: '/employee/add-client',
    icon: (
      <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.5" xmlns="http://www.w3.org/2000/svg">
        <rect x="8" y="8" width="48" height="48" rx="4"/>
        <circle cx="32" cy="24" r="8"/>
        <line x1="20" y1="38" x2="44" y2="38"/>
        <line x1="20" y1="44" x2="44" y2="44"/>
        <circle cx="14" cy="14" r="6" fill="var(--green-primary)" stroke="var(--green-dark)"/>
        <line x1="14" y1="11" x2="14" y2="17"/><line x1="11" y1="14" x2="17" y2="14"/>
      </svg>
    ),
  },
  {
    label: 'Ordenes pendientes/ Pagos',
    path: '/employee/orders',
    icon: (
      <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.5" xmlns="http://www.w3.org/2000/svg">
        <circle cx="32" cy="24" r="14"/>
        <text x="32" y="29" textAnchor="middle" fontSize="14" fontWeight="bold" stroke="none" fill="currentColor">$</text>
        <path d="M10 50 Q18 42 26 46 Q32 50 38 46 Q46 40 54 48"/>
        <line x1="14" y1="58" x2="50" y2="58"/>
      </svg>
    ),
  },
]

export default function EmployeeHome() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const { club } = useClub()

  return (
    <EmployeeLayout>
      <div className="emph-page">
        <div className="emph-grid">
          {MENU_ITEMS.map((item, i) => (
            <button
              key={item.path}
              className="emph-card animate-fadeIn"
              style={{ animationDelay: `${i * 0.07}s` }}
              onClick={() => navigate(item.path)}
            >
              <div className="emph-card-icon">{item.icon}</div>
              <span className="emph-card-label">{item.label}</span>
            </button>
          ))}
        </div>
      </div>
    </EmployeeLayout>
  )
}
