import './Button.css'

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  fullWidth,
  loading,
  disabled,
  onClick,
  type = 'button',
  className = '',
  ...props
}) {
  return (
    <button
      type={type}
      className={`gf-btn gf-btn-${variant} gf-btn-${size} ${fullWidth ? 'gf-btn-full' : ''} ${className}`}
      onClick={onClick}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? (
        <span className="gf-btn-spinner" />
      ) : children}
    </button>
  )
}
