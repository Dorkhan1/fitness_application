import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useTheme } from '../../shared/context/ThemeContext'
import { getUserProfile } from '../../features/profile/api/profileApi'
import { getMatches } from '../../features/matching/api/matchingApi'
import SportBackground from '../../shared/ui/SportBackground'
import Navbar from '../../widgets/Navbar/Navbar'

const SPORT_COLORS = {
  tennis:     { bg: 'var(--accent-bg)',      border: 'rgba(224,123,57,0.3)',  text: '#E07B39',       dot: '#E07B39' },
  running:    { bg: 'var(--green-bg)',       border: 'rgba(76,175,130,0.3)', text: 'var(--green)',  dot: 'var(--green)' },
  football:   { bg: 'rgba(34,102,187,0.1)', border: 'rgba(34,102,187,0.2)', text: 'var(--blue)',   dot: 'var(--blue)' },
  basketball: { bg: 'var(--accent-bg)',      border: 'rgba(224,123,57,0.3)', text: '#E07B39',       dot: '#E07B39' },
  swimming:   { bg: 'rgba(34,102,187,0.1)', border: 'rgba(34,102,187,0.2)', text: 'var(--blue)',   dot: 'var(--blue)' },
  cycling:    { bg: 'var(--green-bg)',       border: 'rgba(76,175,130,0.3)', text: 'var(--green)',  dot: 'var(--green)' },
  boxing:     { bg: 'rgba(204,51,51,0.1)',   border: 'rgba(204,51,51,0.2)',  text: 'var(--red)',    dot: 'var(--red)' },
  volleyball: { bg: 'var(--accent-bg)',      border: 'rgba(224,123,57,0.3)', text: '#E07B39',       dot: '#E07B39' },
}

const getDefaultColor = () => ({
  bg: 'var(--bg-hover)',
  border: 'var(--border)',
  text: 'var(--text-secondary)',
  dot: 'var(--text-secondary)',
})

const ProfilePage = () => {
  const { userId } = useParams()
  const navigate = useNavigate()
  const { theme } = useTheme()

  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [visible, setVisible] = useState(false)
  const [isMatch, setIsMatch] = useState(false)
  const [myId, setMyId] = useState(null)

  useEffect(() => {
    const token = localStorage.getItem('access_token')
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]))
        setMyId(payload.user_id)
      } catch (e) {}
    }
  }, [])

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [profileData, matchesData] = await Promise.all([
          getUserProfile(userId),
          getMatches(),
        ])
        setProfile(profileData)
        const matches = matchesData.matches || []
        const match = matches.find(m =>
          m.sender_id === parseInt(userId) || m.receiver_id === parseInt(userId)
        )
        if (match) setIsMatch(true)
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
        setTimeout(() => setVisible(true), 50)
      }
    }
    if (myId) fetchData()
  }, [userId, myId])

  const getSports = () => profile?.sports?.split(',').filter(Boolean) || []
  const getDays = () => profile?.availability?.split(',').filter(Boolean) || []
  const getInitials = (first, last) => `${first?.[0] || ''}${last?.[0] || ''}`.toUpperCase()

  const anim = (delay) => ({
    transition: `all 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) ${delay}s`,
    opacity: visible ? 1 : 0,
    transform: visible ? 'translateY(0) scale(1)' : 'translateY(30px) scale(0.95)',
  })

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: 'var(--bg-primary)' }}>
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-3 border-[#4CAF82] border-t-transparent rounded-full animate-spin"></div>
          <p style={{ color: 'var(--text-muted)' }} className="text-sm font-medium">Loading profile...</p>
        </div>
      </div>
    )
  }

  if (!profile) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center" style={{ backgroundColor: 'var(--bg-primary)' }}>
        <div className="text-center">
          <p style={{ color: 'var(--text-muted)' }} className="text-sm mb-4">Profile not found</p>
          <button
            onClick={() => navigate(-1)}
            className="text-[#4CAF82] text-sm px-4 h-9 rounded-lg border border-[#4CAF82]/30 hover:bg-[#4CAF82]/10 transition-all"
          >
            ← Go back
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: 'var(--bg-primary)' }}>
      <SportBackground />
      <div className="relative z-10">
        <Navbar activePage="" />

        <div className="max-w-3xl mx-auto pb-16">

          {/* Hero Section with Cover */}
          <div style={anim(0)} className="relative mb-32">
            {/* Cover Banner with Gradient */}
            <div
              className="h-48 rounded-b-3xl overflow-hidden relative"
              style={{
                background: theme === 'light'
                  ? 'linear-gradient(135deg, #e8f5ef 0%, #d0eae0 50%, #c8e5da 100%)'
                  : 'linear-gradient(135deg, #0f2e1a 0%, #1a3f2a 50%, #0f2e1a 100%)',
              }}
            >
              <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} viewBox="0 0 800 200" preserveAspectRatio="xMidYMid slice">
                <defs>
                  <pattern id="dots" x="40" y="40" width="80" height="80" patternUnits="userSpaceOnUse">
                    <circle cx="40" cy="40" r="2" fill="#4CAF82" opacity="0.15"/>
                  </pattern>
                </defs>
                <rect width="800" height="200" fill="url(#dots)"/>
              </svg>

              {/* Back Button */}
              <button
                onClick={() => navigate(-1)}
                className="absolute top-6 left-6 w-10 h-10 rounded-lg flex items-center justify-center backdrop-blur-md transition-all hover:scale-110 active:scale-95 z-10"
                style={{
                  backgroundColor: theme === 'light' ? 'rgba(255,255,255,0.9)' : 'rgba(0,0,0,0.6)',
                  border: '1px solid var(--border)',
                }}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--text-primary)" strokeWidth="2.5">
                  <path d="M19 12H5M12 5l-7 7 7 7"/>
                </svg>
              </button>

              {/* Matched Badge */}
              {isMatch && (
                <div className="absolute top-6 right-6 bg-linear-to-r from-[#4CAF82] to-[#3a9460] rounded-full px-4 py-2 flex items-center gap-2 shadow-lg backdrop-blur-sm">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="white" className="animate-pulse">
                    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                  </svg>
                  <span className="text-white text-sm font-bold">Matched</span>
                </div>
              )}
            </div>

            {/* Avatar Card */}
            <div
              className="absolute left-6 -bottom-20 rounded-2xl shadow-xl overflow-hidden"
              style={{
                width: '140px',
                height: '140px',
                backgroundColor: 'var(--bg-card)',
                border: '6px solid var(--bg-primary)',
                transition: 'transform 0.6s cubic-bezier(0.34, 1.56, 0.64, 1)',
                transform: visible ? 'scale(1) translateY(0)' : 'scale(0.7) translateY(-30px)',
              }}
            >
              {profile.avatar_url ? (
                <img src={profile.avatar_url} alt="avatar" className="w-full h-full object-cover"/>
              ) : (
                <div className="w-full h-full flex items-center justify-center" style={{ backgroundColor: 'var(--green-bg)' }}>
                  <span className="text-[#4CAF82] text-5xl font-bold">
                    {getInitials(profile.first_name, profile.last_name)}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Main Content */}
          <div className="px-6">

            {/* Header Section */}
            <div style={anim(0.1)} className="mb-8">
              <div className="flex items-start justify-between gap-4 mb-4">
                <div className="flex-1">
                  <h1 style={{ color: 'var(--text-primary)' }} className="text-3xl font-bold mb-2">
                    {profile.first_name} {profile.last_name}
                  </h1>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span style={{ color: 'var(--text-secondary)' }} className="text-sm">{profile.city}</span>
                    <span style={{ color: 'var(--border)' }}>•</span>
                    <span style={{ color: 'var(--text-secondary)' }} className="text-sm">{profile.age} y.o.</span>
                    <span style={{ color: 'var(--border)' }}>•</span>
                    <span style={{ color: 'var(--text-secondary)' }} className="text-sm capitalize font-medium">{profile.fitness_level}</span>
                  </div>
                </div>

                {isMatch ? (
                  <button
                    onClick={() => navigate(`/chat?userId=${userId}`)}
                    className="bg-linear-to-r from-[#4CAF82] to-[#3a9460] hover:shadow-lg text-white text-sm font-bold px-6 h-11 rounded-xl flex items-center gap-2 transition-all hover:scale-105 active:scale-95 shrink-0 whitespace-nowrap shadow-md"
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
                      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
                    </svg>
                    Message
                  </button>
                ) : (
                  <div
                    className="text-sm px-6 h-11 rounded-xl flex items-center gap-2 shrink-0 whitespace-nowrap font-medium shadow-sm border"
                    style={{
                      backgroundColor: 'var(--bg-input)',
                      borderColor: 'var(--border)',
                      color: 'var(--text-muted)',
                    }}
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
                    </svg>
                    Like to chat
                  </div>
                )}
              </div>
            </div>

            {/* Stats Grid */}
            <div style={anim(0.15)} className="grid grid-cols-3 gap-3 mb-8">
              {[
                { label: 'Weight', value: profile.weight ? `${profile.weight}` : '—', unit: 'kg', icon: (color) => (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2">
                    <circle cx="12" cy="5" r="3"/><path d="M6.5 8a3 3 0 0 0-3 3v6a3 3 0 0 0 3 3h11a3 3 0 0 0 3-3v-6a3 3 0 0 0-3-3"/><path d="M9 15v-2m6 2v-2"/>
                  </svg>
                ) },
                { label: 'Height', value: profile.height ? `${profile.height}` : '—', unit: 'cm', icon: (color) => (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2">
                    <line x1="12" y1="2" x2="12" y2="22"/><polyline points="18 7 12 2 6 7"/><polyline points="6 17 12 22 18 17"/>
                  </svg>
                ) },
                { label: 'Level', value: profile.fitness_level?.[0]?.toUpperCase() || '—', unit: '', icon: (color) => (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2">
                    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                  </svg>
                ) },
              ].map((stat, i) => (
                <div
                  key={stat.label}
                  className="rounded-xl p-4 hover:shadow-md transition-all"
                  style={{
                    backgroundColor: 'var(--bg-card)',
                    border: '1px solid var(--border)',
                    transitionDelay: `${i * 0.05}s`,
                  }}
                >
                  <div className="flex items-center gap-2 mb-3">
                    {stat.icon('#4CAF82')}
                    <p style={{ color: 'var(--text-muted)' }} className="text-xs font-medium uppercase tracking-wide">{stat.label}</p>
                  </div>
                  <div className="flex items-baseline gap-1">
                    <p className="text-[#4CAF82] text-2xl font-bold">{stat.value}</p>
                    {stat.unit && <p style={{ color: 'var(--text-secondary)' }} className="text-xs">{stat.unit}</p>}
                  </div>
                </div>
              ))}
            </div>

            {/* About Section */}
            {(profile.goal || profile.bio) && (
              <div
                style={anim(0.2)}
                className="rounded-xl p-6 mb-8"
                style={{
                  backgroundColor: 'var(--bg-card)',
                  border: '1px solid var(--border)',
                }}
              >
                <div className="space-y-4">
                  {profile.goal && (
                    <div>
                      <div className="flex items-center gap-2 mb-3">
                        <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: 'var(--green-bg)' }}>
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#4CAF82" strokeWidth="2.5">
                            <circle cx="12" cy="12" r="10"/><polyline points="12 8 12 12 16 14"/>
                          </svg>
                        </div>
                        <p style={{ color: 'var(--text-muted)' }} className="text-xs font-semibold uppercase tracking-wider">Goal</p>
                      </div>
                      <p style={{ color: 'var(--text-secondary)' }} className="text-sm leading-relaxed">{profile.goal}</p>
                    </div>
                  )}
                  {profile.bio && (
                    <div>
                      <div className="flex items-center gap-2 mb-3">
                        <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: 'var(--green-bg)' }}>
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#4CAF82" strokeWidth="2.5">
                            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
                          </svg>
                        </div>
                        <p style={{ color: 'var(--text-muted)' }} className="text-xs font-semibold uppercase tracking-wider">About</p>
                      </div>
                      <p style={{ color: 'var(--text-secondary)' }} className="text-sm leading-relaxed">{profile.bio}</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Sports Section */}
            {getSports().length > 0 && (
              <div
                style={anim(0.25)}
                className="rounded-xl p-6 mb-8"
                style={{
                  backgroundColor: 'var(--bg-card)',
                  border: '1px solid var(--border)',
                }}
              >
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: 'var(--accent-bg)' }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#E07B39" strokeWidth="2.5">
                      <circle cx="12" cy="12" r="10"/><circle cx="8" cy="14" r="2"/><path d="M12 6v2m0 4v2"/>
                    </svg>
                  </div>
                  <h3 style={{ color: 'var(--text-primary)' }} className="text-sm font-bold uppercase tracking-wider">Sports</h3>
                </div>
                <div className="flex flex-wrap gap-2">
                  {getSports().map(sport => {
                    const color = SPORT_COLORS[sport.trim()] || getDefaultColor()
                    return (
                      <div
                        key={sport}
                        className="px-3 py-2 rounded-lg text-xs font-semibold capitalize transition-all hover:scale-105 hover:shadow-md"
                        style={{
                          background: color.bg,
                          border: `1.5px solid ${color.border}`,
                          color: color.text,
                          boxShadow: `0 2px 8px ${color.text}15`
                        }}
                      >
                        {sport.trim()}
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            {/* Availability Section */}
            {getDays().length > 0 && (
              <div
                style={anim(0.3)}
                className="rounded-xl p-6"
                style={{
                  backgroundColor: 'var(--bg-card)',
                  border: '1px solid var(--border)',
                }}
              >
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: 'var(--green-bg)' }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#4CAF82" strokeWidth="2.5">
                      <rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
                    </svg>
                  </div>
                  <h3 style={{ color: 'var(--text-primary)' }} className="text-sm font-bold uppercase tracking-wider">Available</h3>
                </div>
                <div className="flex flex-wrap gap-2">
                  {getDays().map(day => (
                    <span
                      key={day}
                      className="text-xs px-3 py-2 rounded-lg capitalize font-semibold transition-all hover:scale-105"
                      style={{
                        backgroundColor: 'var(--green-bg)',
                        border: '1px solid #4CAF82',
                        color: '#4CAF82',
                      }}
                    >
                      {day.trim()}
                    </span>
                  ))}
                </div>
              </div>
            )}

          </div>
        </div>
      </div>
    </div>
  )
}

export default ProfilePage