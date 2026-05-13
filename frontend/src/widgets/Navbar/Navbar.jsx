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
  const notifRef = useRef(null)

  const unreadCount = notifications.filter(n => !n.is_read).length

  const fetchNotifications = async () => {
    try {
      const data = await getNotifications()
      setNotifications(data.notifications || [])
    } catch (e) {}
  }

  useEffect(() => {
    requestNotificationPermission()
    fetchNotifications()
    const interval = setInterval(async () => {
      try {
        const data = await getNotifications()
        const newNotifs = data.notifications || []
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
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  const handleNotifClick = async (notif) => {
    await markAsRead(notif.id)
    setNotifications(prev => prev.map(n => n.id === notif.id ? {...n, is_read: true} : n))
    setShowNotifs(false)
    if (notif.type === 'match') navigate('/chat')
    if (notif.type === 'message') navigate('/chat')
    if (notif.type === 'activity') navigate('/activities')
  }

  const handleMarkAll = async () => {
    await markAllAsRead()
    setNotifications(prev => prev.map(n => ({...n, is_read: true})))
  }

  const getNotifIcon = (type) => {
    if (type === 'match') return '🎉'
    if (type === 'message') return '💬'
    if (type === 'activity') return '🏃'
    return '🔔'
  }

  const formatTime = (dateStr) => {
    const date = new Date(dateStr)
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }

  // ✅ navBtn теперь использует CSS переменные вместо хардкоженных цветов
  const navBtn = (page, onClick, icon) => (
    <button
      onClick={onClick}
      style={{
        color: activePage === page ? '#E07B39' : 'var(--text-muted)',
      }}
      className="relative transition-all hover:scale-110 active:scale-95"
      onMouseEnter={e => { if (activePage !== page) e.currentTarget.style.color = 'var(--text-primary)' }}
      onMouseLeave={e => { if (activePage !== page) e.currentTarget.style.color = 'var(--text-muted)' }}
    >
      {icon}
      {activePage === page && (
        <div
          className="absolute w-1 h-1 rounded-full bg-[#E07B39]"
          style={{ bottom: '-18px', left: '50%', transform: 'translateX(-50%)' }}
        />
      )}
    </button>
  )

  return (
    <div
      className="navbar px-6 h-14 flex items-center justify-between shrink-0 relative z-20 anim-fade-down"
    >
      {/* Logo */}
      <div
        className="flex items-center gap-2 cursor-pointer hover:opacity-80 transition-opacity"
        onClick={() => navigate('/')}
      >
        <div className="w-7 h-7 bg-[#E07B39] rounded-md flex items-center justify-center hover:scale-110 transition-transform">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
            <path d="M13 10V3L4 14h7v7l9-11h-7z"/>
          </svg>
        </div>
        <span style={{ color: 'var(--text-primary)' }} className="font-medium text-sm">FitMatch</span>
      </div>

      {/* Nav icons */}
      <div className="flex items-center gap-5">

        {/* Home */}
        {navBtn('home', () => navigate('/'), (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
            <polyline points="9 22 9 12 15 12 15 22"/>
          </svg>
        ))}

        {/* Activities */}
        {navBtn('activities', () => navigate('/activities'), (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <rect x="3" y="4" width="18" height="18" rx="2"/>
            <line x1="16" y1="2" x2="16" y2="6"/>
            <line x1="8" y1="2" x2="8" y2="6"/>
            <line x1="3" y1="10" x2="21" y2="10"/>
          </svg>
        ))}

        {/* Chat */}
        {navBtn('chat', () => navigate('/chat'), (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
          </svg>
        ))}

        {/* AI */}
        {navBtn('ai', () => navigate('/ai'), (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M12 2a2 2 0 0 1 2 2c0 .74-.4 1.39-1 1.73V7h1a7 7 0 0 1 7 7h1a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1h-1v1a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-1H2a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1h1a7 7 0 0 1 7-7h1V5.73c-.6-.34-1-.99-1-1.73a2 2 0 0 1 2-2z"/>
            <circle cx="9" cy="14" r="1" fill="currentColor" stroke="none"/>
            <circle cx="15" cy="14" r="1" fill="currentColor" stroke="none"/>
          </svg>
        ))}

        {/* Notifications */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => setShowNotifs(!showNotifs)}
            style={{ color: showNotifs ? '#E07B39' : 'var(--text-muted)' }}
            className="relative transition-all hover:scale-110 active:scale-95"
            onMouseEnter={e => { if (!showNotifs) e.currentTarget.style.color = 'var(--text-primary)' }}
            onMouseLeave={e => { if (!showNotifs) e.currentTarget.style.color = 'var(--text-muted)' }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
              <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
            </svg>
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-[#E07B39] rounded-full text-white text-xs flex items-center justify-center pulse-orange">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          {/* Dropdown */}
          {showNotifs && (
            <div
              className="absolute right-0 top-8 w-72 rounded-xl shadow-xl overflow-hidden anim-scale-in"
              style={{
                backgroundColor: 'var(--bg-card)',
                border: '1px solid var(--border)',
                boxShadow: '0 20px 60px var(--shadow)',
              }}
            >
              {/* Header */}
              <div
                className="flex items-center justify-between px-4 py-3"
                style={{ borderBottom: '1px solid var(--border)' }}
              >
                <div className="flex items-center gap-2">
                  <p style={{ color: 'var(--text-primary)' }} className="text-sm font-medium">
                    Notifications
                  </p>
                  {unreadCount > 0 && (
                    <span className="bg-[#E07B39] text-white text-xs px-1.5 py-0.5 rounded-full">
                      {unreadCount}
                    </span>
                  )}
                </div>
                {unreadCount > 0 && (
                  <button
                    onClick={handleMarkAll}
                    className="text-[#E07B39] text-xs hover:text-[#c96d2e] transition-colors"
                  >
                    Mark all read
                  </button>
                )}
              </div>

              <div className="max-h-72 overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="px-4 py-8 text-center">
                    <div
                      className="w-10 h-10 rounded-full flex items-center justify-center mx-auto mb-3"
                      style={{ backgroundColor: 'var(--bg-input)' }}
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--text-dim)" strokeWidth="1.5">
                        <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
                        <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
                      </svg>
                    </div>
                    <p style={{ color: 'var(--text-dim)' }} className="text-xs">No notifications yet</p>
                  </div>
                ) : (
                  notifications.map((notif, index) => (
                    <button
                      key={notif.id}
                      onClick={() => handleNotifClick(notif)}
                      className="w-full px-4 py-3 flex items-start gap-3 transition-colors text-left last:border-0"
                      style={{
                        backgroundColor: !notif.is_read ? 'var(--bg-input)' : 'transparent',
                        borderBottom: '1px solid var(--border)',
                        animation: `fadeUp 0.3s ease ${index * 0.05}s both`,
                      }}
                      onMouseEnter={e => e.currentTarget.style.backgroundColor = 'var(--bg-hover)'}
                      onMouseLeave={e => e.currentTarget.style.backgroundColor = !notif.is_read ? 'var(--bg-input)' : 'transparent'}
                    >
                      <span className="text-base shrink-0" style={{ fontSize: '16px' }}>
                        {getNotifIcon(notif.type)}
                      </span>
                      <div className="flex-1 min-w-0">
                        <p style={{ color: 'var(--text-primary)' }} className="text-xs font-medium">
                          {notif.title}
                        </p>
                        <p style={{ color: 'var(--text-muted)' }} className="text-xs mt-0.5 line-clamp-2">
                          {notif.body}
                        </p>
                        <p style={{ color: 'var(--text-dim)' }} className="text-xs mt-1">
                          {formatTime(notif.created_at)}
                        </p>
                      </div>
                      {!notif.is_read && (
                        <div className="w-2 h-2 rounded-full bg-[#E07B39] shrink-0 mt-1 pulse-orange"></div>
                      )}
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Profile */}
        {navBtn('profile', () => navigate('/profile/me'), (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
            <circle cx="12" cy="7" r="4"/>
          </svg>
        ))}

        {/* Theme toggle */}
        <ThemeToggle />

        {/* Logout */}
        <button
          onClick={logout}
          style={{ color: 'var(--text-muted)' }}
          className="hover:scale-110 active:scale-95 transition-all"
          onMouseEnter={e => e.currentTarget.style.color = '#E05555'}
          onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
            <polyline points="16 17 21 12 16 7"/>
            <line x1="21" y1="12" x2="9" y2="12"/>
          </svg>
        </button>

      </div>
    </div>
  )
}

export default Navbar