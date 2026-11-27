import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  StickyNote,
  Menu,
  X,
  Home,
  FileText,
  Users,
  LogIn,
  LogOut,
  UserPlus,
  ChevronDown,
  RotateCcw,
  ShieldCheck,
  Mail,
} from 'lucide-react'

import '../styles/header.css'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const profileRef = useRef(null)
  const navigate = useNavigate()
  const { name, email, role, avatar, isLoggedIn, logout, resetDemo } = useAuth()
  const { showToast } = useToast()

  const closeMenu = () => {
    setMenuOpen(false)
    setProfileOpen(false)
  }

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleLogout = async () => {
    await logout()
    closeMenu()
    showToast('You have been logged out of the demo.')
    navigate('/')
  }

  const handleReset = async () => {
    try {
      await resetDemo()
      closeMenu()
      showToast('Demo data restored to its original state.')
      navigate('/')
    } catch (error) {
      showToast(error?.data?.message || 'Could not reset the demo.', 'error')
    }
  }

  return (
    <header className="header">
      <div className="header-container">

        <Link to="/" className="logo" onClick={closeMenu}>
          <span className="logo-icon">
            <StickyNote size={20} />
          </span>

          <span>
            Sticky<span>Notes</span>
          </span>
        </Link>

        <nav className={`nav ${menuOpen ? 'nav-open' : ''}`}>

          <Link to="/" onClick={closeMenu}>
            <Home size={18} />
            <span>Home</span>
          </Link>

          <Link to="/notes" onClick={closeMenu}>
            <FileText size={18} />
            <span>My Notes</span>
          </Link>

          <Link to="/users" onClick={closeMenu}>
            <Users size={18} />
            <span>Users</span>
          </Link>

          <span className="demo-mode-badge">Demo Mode</span>

          {isLoggedIn ? (
            <div className="profile-wrap" ref={profileRef}>
              <button
                type="button"
                className="user-chip"
                onClick={() => setProfileOpen(!profileOpen)}
                aria-expanded={profileOpen}
                aria-haspopup="menu"
              >
                <img src={avatar} alt={`${name} avatar`} className="user-chip-avatar" />
                <span>{name}</span>
                <ChevronDown size={15} className={profileOpen ? 'chevron-open' : ''} />
              </button>

              {profileOpen && (
                <div className="profile-menu" role="menu">
                  <div className="profile-menu-head">
                    <img src={avatar} alt="" className="profile-menu-avatar" />
                    <div>
                      <strong>{name}</strong>
                      <span className="profile-role"><ShieldCheck size={12} /> {role}</span>
                    </div>
                  </div>

                  <div className="profile-menu-email">
                    <Mail size={14} />
                    <span>{email}</span>
                  </div>

                  <button type="button" className="profile-menu-item" onClick={handleReset}>
                    <RotateCcw size={16} />
                    Reset Demo Data
                  </button>

                  <button type="button" className="profile-menu-item logout" onClick={handleLogout}>
                    <LogOut size={16} />
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link to="/login" onClick={closeMenu}>
                <LogIn size={18} />
                <span>Login</span>
              </Link>

              <Link
                to="/register"
                className="signup-btn"
                onClick={closeMenu}
              >
                <UserPlus size={18} />
                <span>Get Started</span>
              </Link>
            </>
          )}

        </nav>

        <button
          className="menu-btn"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation"
        >
          {menuOpen ? <X size={25} /> : <Menu size={25} />}
        </button>

      </div>
    </header>
  )
}
