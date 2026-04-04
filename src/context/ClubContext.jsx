import { createContext, useContext, useState } from 'react'

const ClubContext = createContext(null)

export function ClubProvider({ children }) {
  const [club, setClub] = useState(() => {
    try {
      const stored = localStorage.getItem('gf_club')
      return stored ? JSON.parse(stored) : null
    } catch { return null }
  })

  const selectClub = (clubData) => {
    setClub(clubData)
    localStorage.setItem('gf_club', JSON.stringify(clubData))
  }

  const clearClub = () => {
    setClub(null)
    localStorage.removeItem('gf_club')
  }

  return (
    <ClubContext.Provider value={{ club, selectClub, clearClub }}>
      {children}
    </ClubContext.Provider>
  )
}

export const useClub = () => useContext(ClubContext)
