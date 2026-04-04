import { useEffect } from 'react'
import './Modal.css'

export default function Modal({ open, onClose, title, children, width = 420 }) {
  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => { document.body.style.overflow = '' }
  }, [open])

  if (!open) return null

  return (
    <div className="gf-modal-overlay" onClick={onClose}>
      <div
        className="gf-modal animate-scaleIn"
        style={{ maxWidth: width }}
        onClick={e => e.stopPropagation()}
      >
        {title && (
          <div className="gf-modal-header">
            <h3 className="gf-modal-title">{title}</h3>
            <button className="gf-modal-close" onClick={onClose} aria-label="Cerrar">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
          </div>
        )}
        <div className="gf-modal-body">{children}</div>
      </div>
    </div>
  )
}
