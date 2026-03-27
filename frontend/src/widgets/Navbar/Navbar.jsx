import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../shared/context/AuthContext'
import { getNotifications, markAsRead, markAllAsRead } from '../../features/notifications/api/notificationsApi'

const Navbar = ({ activePage }) => {
  const navigate = useNavigate()
  const { logout } = useAuth()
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
    fetchNotifications()
    const interval = setInterval(fetchNotifications, 30000)
    return () => clearInterval(interval)
  }, [])

  // Закрыть при клике вне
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

  return (
    <div className="bg-[#111]/80 backdrop-blur border-b border-[#222] px-6 h-14 flex items-center justify-between flex-shrink-0 relative z-20">
      {/* Logo */}
      <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate('/')}>
        <div className="w-7 h-7 bg-[#E07B39] rounded-md flex items-center justify-center">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
            <path d="M13 10V3L4 14h7v7l9-11h-7z"/>
          </svg>
        </div>
        <span className="text-white font-medium text-sm">FitMatch</span>
      </div>

      {/* Nav icons */}
      <div className="flex items-center gap-5">

        {/* Home */}
        <button onClick={() => navigate('/')} className={activePage === 'home' ? 'text-[#E07B39]' : 'text-[#555] hover:text-white transition-colors'}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
            <polyline points="9 22 9 12 15 12 15 22"/>
          </svg>
        </button>

        {/* Activities */}
        <button onClick={() => navigate('/activities')} className={activePage === 'activities' ? 'text-[#E07B39]' : 'text-[#555] hover:text-white transition-colors'}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <rect x="3" y="4" width="18" height="18" rx="2"/>
            <line x1="16" y1="2" x2="16" y2="6"/>
            <line x1="8" y1="2" x2="8" y2="6"/>
            <line x1="3" y1="10" x2="21" y2="10"/>
          </svg>
        </button>

        {/* Chat */}
        <button onClick={() => navigate('/chat')} className={activePage === 'chat' ? 'text-[#E07B39]' : 'text-[#555] hover:text-white transition-colors'}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
          </svg>
        </button>

        {/* Notifications */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => setShowNotifs(!showNotifs)}
            className={`relative ${showNotifs ? 'text-[#E07B39]' : 'text-[#555] hover:text-white transition-colors'}`}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
              <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
            </svg>
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-[#E07B39] rounded-full text-white text-xs flex items-center justify-center">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          {/* Notifications dropdown */}
          {showNotifs && (
            <div className="absolute right-0 top-8 w-72 bg-[#1c1c1e] border border-[#2a2a2a] rounded-xl shadow-xl overflow-hidden">
              <div className="flex items-center justify-between px-4 py-3 border-b border-[#2a2a2a]">
                <p className="text-white text-sm font-medium">Notifications</p>
                {unreadCount > 0 && (
                  <button onClick={handleMarkAll} className="text-[#E07B39] text-xs hover:text-[#c96d2e] transition-colors">
                    Mark all read
                  </button>
                )}
              </div>

              <div className="max-h-72 overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="px-4 py-6 text-center">
                    <p className="text-[#444] text-xs">No notifications yet</p>
                  </div>
                ) : (
                  notifications.map(notif => (
                    <button
                      key={notif.id}
                      onClick={() => handleNotifClick(notif)}
                      className={`w-full px-4 py-3 flex items-start gap-3 hover:bg-[#252525] transition-colors text-left border-b border-[#222] last:border-0 ${
                        !notif.is_read ? 'bg-[#1e1e1e]' : ''
                      }`}
                    >
                      <span className="text-base flex-shrink-0">{getNotifIcon(notif.type)}</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-white text-xs font-medium">{notif.title}</p>
                        <p className="text-[#555] text-xs mt-0.5 line-clamp-2">{notif.body}</p>
                        <p className="text-[#333] text-xs mt-1">{formatTime(notif.created_at)}</p>
                      </div>
                      {!notif.is_read && (
                        <div className="w-2 h-2 rounded-full bg-[#E07B39] flex-shrink-0 mt-1"></div>
                      )}
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Profile */}
        <button onClick={() => navigate('/profile/me')} className={activePage === 'profile' ? 'text-[#E07B39]' : 'text-[#555] hover:text-white transition-colors'}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
            <circle cx="12" cy="7" r="4"/>
          </svg>
        </button>

        {/* Logout */}
        <button onClick={logout} className="text-[#555] hover:text-white transition-colors">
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