import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext.jsx'
import { ClubProvider, useClub } from './context/ClubContext.jsx'
import { ThemeProvider } from './context/ThemeContext.jsx'

// Auth pages
import SelectRole      from './pages/auth/SelectRole.jsx'
import Login           from './pages/auth/Login.jsx'
import Register        from './pages/auth/Register.jsx'
import RecoverPassword from './pages/auth/RecoverPassword.jsx'
import NewPassword     from './pages/auth/NewPassword.jsx'
import SelectClub      from './pages/auth/SelectClub.jsx'
import AddClub         from './pages/auth/AddClub.jsx'
import EditClub        from './pages/auth/EditClub.jsx'

// Admin pages
import Home      from './pages/admin/Home.jsx'
import Staff     from './pages/admin/Staff.jsx'
import Inventory from './pages/admin/Inventory.jsx'
import Profile   from './pages/admin/Profile.jsx'
import Referrals from './pages/admin/Referrals.jsx'
import Loyalty   from './pages/admin/Loyalty.jsx'
import Tickets   from './pages/admin/Tickets.jsx'

// Employee pages
import EmployeeLogin   from './pages/employee/EmployeeLogin.jsx'
import EmployeeHome    from './pages/employee/EmployeeHome.jsx'
import OrderEntry      from './pages/employee/OrderEntry.jsx'
import CreateTicket    from './pages/employee/CreateTicket.jsx'
import EmployeeTickets from './pages/employee/EmployeeTickets.jsx'
import AddClient       from './pages/employee/AddClient.jsx'
import PendingOrders   from './pages/employee/PendingOrders.jsx'

function RequireAuth({ children }) {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  return children
}

function RequireClub({ children }) {
  const { user } = useAuth()
  const { club } = useClub()
  if (!user) return <Navigate to="/login" replace />
  if (!club) return <Navigate to="/select-club" replace />
  return children
}

function AppRoutes() {
  return (
    <Routes>
      {/* Role selector */}
      <Route path="/"  element={<SelectRole />} />

      {/* Admin auth */}
      <Route path="/login"            element={<Login />} />
      <Route path="/register"         element={<Register />} />
      <Route path="/recover-password" element={<RecoverPassword />} />
      <Route path="/new-password"     element={<NewPassword />} />

      {/* Admin — needs auth */}
      <Route path="/select-club" element={<RequireAuth><SelectClub /></RequireAuth>} />
      <Route path="/add-club"    element={<RequireAuth><AddClub /></RequireAuth>} />
      <Route path="/edit-club"   element={<RequireAuth><EditClub /></RequireAuth>} />

      {/* Admin — needs auth + club */}
      <Route path="/home"       element={<RequireClub><Home /></RequireClub>} />
      <Route path="/staff"      element={<RequireClub><Staff /></RequireClub>} />
      <Route path="/inventory"  element={<RequireClub><Inventory /></RequireClub>} />
      <Route path="/profile"    element={<RequireClub><Profile /></RequireClub>} />
      <Route path="/referrals"  element={<RequireClub><Referrals /></RequireClub>} />
      <Route path="/loyalty"    element={<RequireClub><Loyalty /></RequireClub>} />
      <Route path="/tickets"    element={<RequireClub><Tickets /></RequireClub>} />

      {/* Employee */}
      <Route path="/employee"               element={<EmployeeLogin />} />
      <Route path="/employee/home"          element={<RequireAuth><EmployeeHome /></RequireAuth>} />
      <Route path="/employee/order"         element={<RequireAuth><OrderEntry /></RequireAuth>} />
      <Route path="/employee/create-ticket" element={<RequireAuth><CreateTicket /></RequireAuth>} />
      <Route path="/employee/tickets"       element={<RequireAuth><EmployeeTickets /></RequireAuth>} />
      <Route path="/employee/add-client"    element={<RequireAuth><AddClient /></RequireAuth>} />
      <Route path="/employee/orders"        element={<RequireAuth><PendingOrders /></RequireAuth>} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <ClubProvider>
            <AppRoutes />
          </ClubProvider>
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  )
}
