import { useState, useEffect } from 'react'
import { Link, NavLink } from 'react-router-dom'
import './Header.css'
import { useAuth } from '../AuthContext'

function Header() {
  const [open, setOpen] = useState(false)
  const { user, logout } = useAuth()
  const closeMenu = () => setOpen(false)

  useEffect(() => {
    if (!open) return

    function handleKey(e) {
      if (e.key === 'Escape') {
        setOpen(false)
      }
    }

    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [open])

  return (
    <header className="header">
      <div className="header-top">
        <div className="container header-top-inner">
          <span>Fresh from Kilifi, direct from the producer</span>
        </div>
      </div>

      <div className="container header-main">
        <Link to="/" className="logo" onClick={closeMenu}>
          Pwani<span>Harvest</span>
        </Link>

        {user ? (
          <button className="btn header-login" onClick={logout}>
            Logout
          </button>
        ) : (
          <Link to="/login" className="btn header-login">
            Login
          </Link>
        )}

        <button
          type="button"
          className="menu-button"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? '✕' : '☰'}
        </button>

        <nav className={open ? 'nav nav-open' : 'nav'}>
          <NavLink to="/" end onClick={closeMenu}>Home</NavLink>
          <NavLink to="/listings" onClick={closeMenu}>Listings</NavLink>
          <NavLink to="/how-it-works" onClick={closeMenu}>How it works</NavLink>
          {user && <NavLink to="/orders" onClick={closeMenu}>Orders</NavLink>}
          {user?.role === 'producer' && (
            <NavLink to="/my-listings" onClick={closeMenu}>My listings</NavLink>
          )}
          {user?.role === 'admin' && (
            <NavLink to="/admin" onClick={closeMenu}>Admin</NavLink>
          )}
        </nav>
      </div>
    </header>
  )
}

export default Header