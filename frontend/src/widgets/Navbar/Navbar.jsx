import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../shared/context/AuthContext'
import { getNotifications, markAsRead, markAllAsRead } from '../../features/notifications/api/notificationsApi'
import { requestNotificationPermission, showLocalNotification } from '../../shared/lib/pushNotifications'
import ThemeToggle from '../../shared/ui/ThemeToggle'
import { useTheme } from '../../shared/context/ThemeContext'

const Navbar = ({ activePage }) => {
  const navigate = useNavigate()
  const { logout } = useAuth()
  const { theme } = useTheme()
  const [notifications, setNotifications] = useState([])
  const [showNotifs, setShowNotifs] = useState(false)
  const [showMenu, setShowMenu] = useState(false)
  const notifRef = useRef(null)
  const menuRef = useRef(null)

  const unreadCount = notifications.filter(n => !n.is_read).length

  const fetchNotifications = async () => {
    try {
      const data = await getNotifications()
      setNotifications(data.data || data.notifications || [])
    } catch (e) {
      console.error(e)
    }
  }

  useEffect(() => {
    requestNotificationPermission()
    fetchNotifications()
    const interval = setInterval(async () => {
      try {
        const data = await getNotifications()
        const newNotifs = data.data || data.notifications || []
        setNotifications(prev => {
          const prevUnread = prev.filter(n => !n.is_read).length
          const newUnread = newNotifs.filter(n => !n.is_read).length
          if (newUnread > prevUnread) {
            const latest = newNotifs.find(n => !n.is_read)
            if (latest) showLocalNotification(latest.title, latest.body)
          }
          return newNotifs
        })
      } catch (e) {}
    }, 30000)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    const handleClick = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setShowNotifs(false)
      }
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setShowMenu(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  const handleNotifClick = async (notif) => {
    try {
      await markAsRead(notif.id)
      setNotifications(prev => prev.map(n => n.id === notif.id ? {...n, is_read: true} : n))
      setShowNotifs(false)
      if (notif.type === 'match') navigate('/chat')
      if (notif.type === 'message') navigate('/chat')
      if (notif.type === 'activity') navigate('/activities')
    } catch (e) {}
  }

  const handleMarkAll = async () => {
    try {
      await markAllAsRead()
      setNotifications(prev => prev.map(n => ({...n, is_read: true})))
    } catch (e) {}
  }

  const handleLogout = async () => {
    await logout()
  }

  const getNotifIcon = (type) => {
    if (type === 'match') return '💕'
    if (type === 'message') return '💬'
    if (type === 'activity') return '📅'
    return '🔔'
  }

  const formatTime = (dateStr) => {
    const date = new Date(dateStr)
    const now = new Date()
    const diff = Math.floor((now - date) / 1000)
    
    if (diff < 60) return 'Just now'
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`
    return date.toLocaleDateString()
  }

  const navItems = [
    { page: 'home', label: 'Home', icon: '🏠', path: '/' },
    { page: 'activities', label: 'Activities', icon: '📅', path: '/activities' },
    { page: 'chat', label: 'Messages', icon: '💬', path: '/chat' },
    { page: 'ai', label: 'AI Coach', icon: '🤖', path: '/ai' },
    { page: 'profile', label: 'Profile', icon: '👤', path: '/profile/me' },
  ]

  return (
    <nav
      className="sticky top-0 z-50 backdrop-blur-sm"
      style={{
        backgroundColor: theme === 'light' 
          ? 'rgba(255, 255, 255, 0.85)' 
          : 'rgba(20, 20, 20, 0.85)',
        borderBottom: '1px solid var(--border)',
      }}
    >
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        
        {/* Logo + Brand */}
        <div
          className="flex items-center gap-3 cursor-pointer group"
          onClick={() => navigate('/')}
        >
          <div className="w-8 h-8 bg-gradient-to-br from-[#E07B39] to-[#c96d2e] rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="white" strokeWidth="2">
              <path d="M13 10V3L4 14h7v7l9-11h-7z"/>
            </svg>
          </div>
          <div className="hidden sm:flex flex-col">
            <span style={{ color: 'var(--text-primary)' }} className="font-bold text-sm">FitMatch</span>
            <span style={{ color: 'var(--text-dim)' }} className="text-xs">Find Your Partner</span>
          </div>
        </div>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center gap-1">
          {navItems.map(item => (
            <button
              key={item.page}
              onClick={() => navigate(item.path)}
              className="relative px-3 py-2 rounded-lg text-sm font-medium transition-all hover:scale-105"
              style={{
                color: activePage === item.page ? '#E07B39' : 'var(--text-secondary)',
                backgroundColor: activePage === item.page ? 'var(--accent-bg)' : 'transparent',
              }}
            >
              <span className="flex items-center gap-1.5">
                <span className="text-base">{item.icon}</span>
                {item.label}
              </span>
            </button>
          ))}
        </div>

        {/* Right side actions */}
        <div className="flex items-center gap-2">
          
          {/* Notifications */}
          <div className="relative" ref={notifRef}>
            <button
              onClick={() => setShowNotifs(!showNotifs)}
              className="relative p-2 rounded-lg transition-all hover:scale-110 active:scale-95"
              style={{
                color: showNotifs ? '#E07B39' : 'var(--text-secondary)',
                backgroundColor: showNotifs ? 'var(--accent-bg)' : 'transparent',
              }}
              title="Notifications"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
                <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
              </svg>
              {unreadCount > 0 && (
                <span className="absolute top-0 right-0 w-5 h-5 bg-[#E05555] text-white text-xs font-bold rounded-full flex items-center justify-center animate-pulse">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>

            {/* Notifications Dropdown */}
            {showNotifs && (
              <div
                className="absolute right-0 top-12 w-80 rounded-xl shadow-2xl overflow-hidden anim-scale-in"
                style={{
                  backgroundColor: 'var(--bg-card)',
                  border: '1px solid var(--border)',
                }}
              >
                {/* Header */}
                <div
                  className="flex items-center justify-between p-4 border-b"
                  style={{ borderColor: 'var(--border)' }}
                >
                  <div className="flex items-center gap-2">
                    <h3 style={{ color: 'var(--text-primary)' }} className="font-bold text-sm">
                      Notifications
                    </h3>
                    {unreadCount > 0 && (
                      <span className="bg-[#E07B39] text-white text-xs font-bold px-2 py-0.5 rounded-full">
                        {unreadCount}
                      </span>
                    )}
                  </div>
                  {unreadCount > 0 && (
                    <button
                      onClick={handleMarkAll}
                      className="text-[#E07B39] text-xs font-semibold hover:text-[#c96d2e] transition-colors"
                    >
                      Mark all
                    </button>
                  )}
                </div>

                {/* Notifications List */}
                <div className="max-h-96 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <div className="px-4 py-12 text-center">
                      <div className="text-4xl mb-3">🔔</div>
                      <p style={{ color: 'var(--text-dim)' }} className="text-sm">No notifications yet</p>
                    </div>
                  ) : (
                    notifications.map((notif, index) => (
                      <button
                        key={notif.id}
                        onClick={() => handleNotifClick(notif)}
                        className="w-full px-4 py-3 flex items-start gap-3 transition-colors text-left border-b last:border-0 hover:opacity-100"
                        style={{
                          backgroundColor: !notif.is_read ? 'var(--bg-input)' : 'transparent',
                          borderColor: 'var(--border)',
                          opacity: !notif.is_read ? 1 : 0.7,
                        }}
                      >
                        <span className="text-lg shrink-0 mt-0.5">{getNotifIcon(notif.type)}</span>
                        <div className="flex-1 min-w-0">
                          <p style={{ color: 'var(--text-primary)' }} className="text-sm font-semibold">
                            {notif.title}
                          </p>
                          <p style={{ color: 'var(--text-muted)' }} className="text-xs mt-0.5 line-clamp-2">
                            {notif.body}
                          </p>
                          <p style={{ color: 'var(--text-dim)' }} className="text-xs mt-1.5">
                            {formatTime(notif.created_at)}
                          </p>
                        </div>
                        {!notif.is_read && (
                          <div className="w-2.5 h-2.5 rounded-full bg-[#E07B39] shrink-0 mt-1.5 animate-pulse"></div>
                        )}
                      </button>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Theme Toggle */}
          <ThemeToggle />

          {/* User Menu */}
          <div className="relative" ref={menuRef}>
            <button
              onClick={() => setShowMenu(!showMenu)}
              className="p-2 rounded-lg transition-all hover:scale-110"
              style={{
                color: showMenu ? '#E07B39' : 'var(--text-secondary)',
                backgroundColor: showMenu ? 'var(--accent-bg)' : 'transparent',
              }}
              title="Menu"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="1"/>
                <circle cx="19" cy="12" r="1"/>
                <circle cx="5" cy="12" r="1"/>
              </svg>
            </button>

            {/* User Menu Dropdown */}
            {showMenu && (
              <div
                className="absolute right-0 top-12 w-48 rounded-xl shadow-2xl overflow-hidden anim-scale-in"
                style={{
                  backgroundColor: 'var(--bg-card)',
                  border: '1px solid var(--border)',
                }}
              >
                <button
                  onClick={() => {
                    navigate('/profile/me')
                    setShowMenu(false)
                  }}
                  className="w-full px-4 py-3 text-left text-sm font-medium transition-colors border-b flex items-center gap-2"
                  style={{
                    color: 'var(--text-primary)',
                    borderColor: 'var(--border)',
                    backgroundColor: 'transparent',
                  }}
                  onMouseEnter={e => e.currentTarget.style.backgroundColor = 'var(--bg-input)'}
                  onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
                >
                  <span>👤</span> My Profile
                </button>
                
                <button
                  onClick={handleLogout}
                  className="w-full px-4 py-3 text-left text-sm font-medium transition-colors flex items-center gap-2"
                  style={{
                    color: '#E05555',
                    backgroundColor: 'transparent',
                  }}
                  onMouseEnter={e => e.currentTarget.style.backgroundColor = 'rgba(224, 85, 85, 0.1)'}
                  onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
                >
                  <span>🚪</span> Logout
                </button>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden p-2 rounded-lg transition-all"
            style={{ color: 'var(--text-secondary)' }}
            title="Navigation"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="3" y1="12" x2="21" y2="12"/>
              <line x1="3" y1="6" x2="21" y2="6"/>
              <line x1="3" y1="18" x2="21" y2="18"/>
            </svg>
          </button>
        </div>

      </div>
    </nav>
  )
}

export default Navbar