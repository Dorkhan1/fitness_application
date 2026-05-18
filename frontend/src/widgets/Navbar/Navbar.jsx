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
  const [showMobileMenu, setShowMobileMenu] = useState(false) // ← ДОБАВЛЕНО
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

  // ← ДОБАВЛЕНО: Закрываем мобильное меню при навигации
  const handleNavigate = (path) => {
    navigate(path)
    setShowMobileMenu(false)
  }

  const handleNotifClick = async (notif) => {
    try {
      await markAsRead(notif.id)
      setNotifications(prev => prev.map(n => n.id === notif.id ? { ...n, is_read: true } : n))
      setShowNotifs(false)
      if (notif.type === 'match') navigate('/chat')
      if (notif.type === 'message') navigate('/chat')
      if (notif.type === 'activity') navigate('/activities')
    } catch (e) {}
  }

  const handleMarkAll = async () => {
    try {
      await markAllAsRead()
      setNotifications(prev => prev.map(n => ({ ...n, is_read: true })))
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
    {
      page: 'home',
      label: 'Home',
      path: '/',
      icon: (color) => (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2">
          <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
          <polyline points="9 22 9 12 15 12 15 22"/>
        </svg>
      )
    },
    {
      page: 'friends',
      label: 'Friends',
      path: '/friends',
      icon: (color) => (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2">
          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
          <circle cx="9" cy="7" r="4"/>
          <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
          <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
        </svg>
      )
    },
    {
      page: 'activities',
      label: 'Activities',
      path: '/activities',
      icon: (color) => (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2">
          <rect x="3" y="4" width="18" height="18" rx="2"/>
          <line x1="16" y1="2" x2="16" y2="6"/>
          <line x1="8" y1="2" x2="8" y2="6"/>
          <line x1="3" y1="10" x2="21" y2="10"/>
        </svg>
      )
    },
    {
      page: 'chat',
      label: 'Messages',
      path: '/chat',
      icon: (color) => (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
        </svg>
      )
    },
    {
      page: 'ai',
      label: 'AI Coach',
      path: '/ai',
      icon: (color) => (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2">
          <path d="M12 2a2 2 0 0 1 2 2c0 .74-.4 1.39-1 1.73V7h1a7 7 0 0 1 7 7h1a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1h-1v1a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-1H2a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1h1a7 7 0 0 1 7-7h1V5.73c-.6-.34-1-.99-1-1.73a2 2 0 0 1 2-2z"/>
          <circle cx="9" cy="14" r="1" fill={color}/>
          <circle cx="15" cy="14" r="1" fill={color}/>
        </svg>
      )
    },
    {
      page: 'profile',
      label: 'Profile',
      path: '/profile/me',
      icon: (color) => (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2">
          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
          <circle cx="12" cy="7" r="4"/>
        </svg>
      )
    },
  ]

  return (
    <>
      <nav
        className="sticky top-0 z-50 backdrop-blur-md"
        style={{
          backgroundColor: theme === 'light'
            ? 'rgba(255, 255, 255, 0.9)'
            : 'rgba(20, 20, 20, 0.9)',
          borderBottom: '1px solid var(--border)',
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)',
        }}
      >
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">

          {/* Logo */}
          <div
            className="flex items-center gap-3 cursor-pointer group"
            onClick={() => navigate('/')}
          >
            <div
              className="w-9 h-9 rounded-lg flex items-center justify-center group-hover:scale-110 transition-all shadow-md"
              style={{ background: 'linear-gradient(135deg, #E07B39 0%, #c96d2e 100%)' }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="white" strokeWidth="2.5">
                <path d="M13 10V3L4 14h7v7l9-11h-7z"/>
              </svg>
            </div>
            <div className="hidden sm:flex flex-col">
              <span style={{ color: 'var(--text-primary)' }} className="font-bold text-sm">FitMatch</span>
              <span style={{ color: 'var(--text-dim)' }} className="text-xs">Fitness Partner</span>
            </div>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center gap-0.5">
            {navItems.map(item => {
              const isActive = activePage === item.page
              return (
                <button
                  key={item.page}
                  onClick={() => navigate(item.path)}
                  className="relative px-4 py-2 rounded-lg text-sm font-medium transition-all hover:scale-105"
                  style={{
                    color: isActive ? '#E07B39' : 'var(--text-secondary)',
                    backgroundColor: isActive ? 'var(--accent-bg)' : 'transparent',
                  }}
                >
                  <span className="flex items-center gap-2">
                    {item.icon(isActive ? '#E07B39' : 'var(--text-secondary)')}
                    <span className="hidden xl:inline">{item.label}</span>
                  </span>
                  {isActive && (
                    <div
                      className="absolute bottom-0 left-0 right-0 h-1 rounded-t-full"
                      style={{ background: 'linear-gradient(90deg, transparent, #E07B39, transparent)' }}
                    />
                  )}
                </button>
              )
            })}
          </div>

          {/* Right side */}
          <div className="flex items-center gap-1.5">

            {/* Notifications */}
            <div className="relative" ref={notifRef}>
              <button
                onClick={() => setShowNotifs(!showNotifs)}
                className="relative p-2 rounded-lg transition-all hover:scale-110 active:scale-95"
                style={{
                  color: showNotifs ? '#E07B39' : 'var(--text-secondary)',
                  backgroundColor: showNotifs ? 'var(--accent-bg)' : 'transparent',
                }}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
                  <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
                </svg>
                {unreadCount > 0 && (
                  <div className="absolute -top-1 -right-1 w-5 h-5 bg-[#E05555] text-white text-xs font-bold rounded-full flex items-center justify-center animate-pulse">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </div>
                )}
              </button>

              {showNotifs && (
                <div
                  className="absolute right-0 top-14 w-80 rounded-xl shadow-2xl overflow-hidden"
                  style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border)' }}
                >
                  <div className="flex items-center justify-between p-4 border-b" style={{ borderColor: 'var(--border)' }}>
                    <div className="flex items-center gap-2">
                      <h3 style={{ color: 'var(--text-primary)' }} className="font-bold text-sm">Notifications</h3>
                      {unreadCount > 0 && (
                        <span className="bg-[#E07B39] text-white text-xs font-bold px-2 py-0.5 rounded-full">
                          {unreadCount}
                        </span>
                      )}
                    </div>
                    {unreadCount > 0 && (
                      <button onClick={handleMarkAll} className="text-[#E07B39] text-xs font-semibold">
                        Mark all
                      </button>
                    )}
                  </div>
                  <div className="max-h-80 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <div className="px-4 py-10 text-center">
                        <div className="text-4xl mb-2">🔔</div>
                        <p style={{ color: 'var(--text-dim)' }} className="text-sm">No notifications yet</p>
                      </div>
                    ) : (
                      notifications.map(notif => (
                        <button
                          key={notif.id}
                          onClick={() => handleNotifClick(notif)}
                          className="w-full px-4 py-3 flex items-start gap-3 text-left border-b last:border-0"
                          style={{
                            backgroundColor: !notif.is_read ? 'var(--bg-input)' : 'transparent',
                            borderColor: 'var(--border)',
                            opacity: !notif.is_read ? 1 : 0.7,
                          }}
                        >
                          <span className="text-lg shrink-0 mt-0.5">{getNotifIcon(notif.type)}</span>
                          <div className="flex-1 min-w-0">
                            <p style={{ color: 'var(--text-primary)' }} className="text-sm font-semibold">{notif.title}</p>
                            <p style={{ color: 'var(--text-muted)' }} className="text-xs mt-0.5 line-clamp-2">{notif.body}</p>
                            <p style={{ color: 'var(--text-dim)' }} className="text-xs mt-1">{formatTime(notif.created_at)}</p>
                          </div>
                          {!notif.is_read && (
                            <div className="w-2 h-2 rounded-full bg-[#E07B39] shrink-0 mt-1.5 animate-pulse" />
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

            {/* User Menu (desktop) */}
            <div className="relative hidden lg:block" ref={menuRef}>
              <button
                onClick={() => setShowMenu(!showMenu)}
                className="p-2 rounded-lg transition-all hover:scale-110"
                style={{
                  color: showMenu ? '#E07B39' : 'var(--text-secondary)',
                  backgroundColor: showMenu ? 'var(--accent-bg)' : 'transparent',
                }}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="1"/>
                  <circle cx="19" cy="12" r="1"/>
                  <circle cx="5" cy="12" r="1"/>
                </svg>
              </button>

              {showMenu && (
                <div
                  className="absolute right-0 top-14 w-52 rounded-xl shadow-2xl overflow-hidden"
                  style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border)' }}
                >
                  <button
                    onClick={() => { navigate('/profile/me'); setShowMenu(false) }}
                    className="w-full px-4 py-3 text-left text-sm font-semibold border-b flex items-center gap-3"
                    style={{ color: 'var(--text-primary)', borderColor: 'var(--border)' }}
                    onMouseEnter={e => e.currentTarget.style.backgroundColor = 'var(--bg-input)'}
                    onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                      <circle cx="12" cy="7" r="4"/>
                    </svg>
                    My Profile
                  </button>
                  <button
                    onClick={handleLogout}
                    className="w-full px-4 py-3 text-left text-sm font-semibold flex items-center gap-3"
                    style={{ color: '#E05555' }}
                    onMouseEnter={e => e.currentTarget.style.backgroundColor = 'rgba(224,85,85,0.1)'}
                    onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
                      <polyline points="16 17 21 12 16 7"/>
                      <line x1="21" y1="12" x2="9" y2="12"/>
                    </svg>
                    Logout
                  </button>
                </div>
              )}
            </div>

            {/* ← Мобильная кнопка бургер */}
            <button
              className="lg:hidden p-2 rounded-lg transition-all"
              style={{
                color: showMobileMenu ? '#E07B39' : 'var(--text-secondary)',
                backgroundColor: showMobileMenu ? 'var(--accent-bg)' : 'transparent',
              }}
              onClick={() => setShowMobileMenu(!showMobileMenu)}
            >
              {showMobileMenu ? (
                // Крестик когда открыто
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="18" y1="6" x2="6" y2="18"/>
                  <line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
              ) : (
                // Бургер когда закрыто
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="3" y1="12" x2="21" y2="12"/>
                  <line x1="3" y1="6" x2="21" y2="6"/>
                  <line x1="3" y1="18" x2="21" y2="18"/>
                </svg>
              )}
            </button>
          </div>
        </div>
      </nav>

      {/* ← МОБИЛЬНОЕ МЕНЮ - полноэкранное снизу */}
      {showMobileMenu && (
        <>
          {/* Затемнение фона */}
          <div
            className="fixed inset-0 z-40 lg:hidden"
            style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
            onClick={() => setShowMobileMenu(false)}
          />

          {/* Само меню снизу */}
          <div
            className="fixed bottom-0 left-0 right-0 z-50 lg:hidden rounded-t-2xl overflow-hidden"
            style={{
              backgroundColor: 'var(--bg-card)',
              border: '1px solid var(--border)',
              boxShadow: '0 -8px 32px rgba(0,0,0,0.2)',
            }}
          >
            {/* Ручка для свайпа */}
            <div className="flex justify-center pt-3 pb-2">
              <div
                className="w-10 h-1 rounded-full"
                style={{ backgroundColor: 'var(--border)' }}
              />
            </div>

            {/* Навигационные пункты */}
            <div className="px-4 pb-2">
              {navItems.map(item => {
                const isActive = activePage === item.page
                return (
                  <button
                    key={item.page}
                    onClick={() => handleNavigate(item.path)}
                    className="w-full flex items-center gap-4 px-4 py-3.5 rounded-xl mb-1 transition-all active:scale-98"
                    style={{
                      backgroundColor: isActive ? 'var(--accent-bg)' : 'transparent',
                      color: isActive ? '#E07B39' : 'var(--text-primary)',
                    }}
                  >
                    {item.icon(isActive ? '#E07B39' : 'var(--text-secondary)')}
                    <span className="text-sm font-medium">{item.label}</span>
                    {isActive && (
                      <div className="ml-auto w-1.5 h-1.5 rounded-full bg-[#E07B39]" />
                    )}
                  </button>
                )
              })}
            </div>

            {/* Разделитель */}
            <div className="mx-4 my-2" style={{ borderTop: '1px solid var(--border)' }} />

            {/* Профиль и Выход */}
            <div className="px-4 pb-8">
              <button
                onClick={() => handleNavigate('/profile/me')}
                className="w-full flex items-center gap-4 px-4 py-3.5 rounded-xl mb-1 transition-all"
                style={{ color: 'var(--text-primary)' }}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                  <circle cx="12" cy="7" r="4"/>
                </svg>
                <span className="text-sm font-medium">My Profile</span>
              </button>

              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-4 px-4 py-3.5 rounded-xl transition-all"
                style={{ color: '#E05555' }}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
                  <polyline points="16 17 21 12 16 7"/>
                  <line x1="21" y1="12" x2="9" y2="12"/>
                </svg>
                <span className="text-sm font-medium">Logout</span>
              </button>
            </div>
          </div>
        </>
      )}
    </>
  )
}

export default Navbar