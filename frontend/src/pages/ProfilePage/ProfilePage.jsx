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
    transition: `opacity 0.5s ease ${delay}s, transform 0.5s ease ${delay}s`,
    opacity: visible ? 1 : 0,
    transform: visible ? 'translateY(0)' : 'translateY(20px)',
  })

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: 'var(--bg-primary)' }}>
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-[#E07B39] border-t-transparent rounded-full animate-spin"></div>
          <p style={{ color: 'var(--text-muted)' }} className="text-sm">Loading profile...</p>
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
            className="text-[#E07B39] text-sm border border-[#E07B39]/30 px-4 h-9 rounded-lg hover:bg-[#E07B39]/10 transition-colors"
          >
            Go back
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

        <div className="max-w-2xl mx-auto pb-12">

          {/* Cover banner — зелёный для партнёра */}
          <div className="relative mb-20">
            <div
              className="h-40 overflow-hidden rounded-b-2xl"
              style={{
                background: theme === 'light'
                  ? 'linear-gradient(135deg, #e8f5ef 0%, #d8f0e5 50%, #e0f0e8 100%)'
                  : 'linear-gradient(135deg, #1a2e1a 0%, #162116 50%, #0a1a08 100%)'
              }}
            >
              <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} viewBox="0 0 600 160" preserveAspectRatio="xMidYMid slice">
                <g opacity="0.3" transform="translate(520,80)">
                  <circle cx="0" cy="0" r="50" fill="none" stroke="#4CAF82" strokeWidth="2"/>
                  <line x1="-50" y1="0" x2="50" y2="0" stroke="#4CAF82" strokeWidth="1.5"/>
                  <line x1="0" y1="-50" x2="0" y2="50" stroke="#4CAF82" strokeWidth="1.5"/>
                </g>
              </svg>

              {/* Back button */}
              <button
                onClick={() => navigate(-1)}
                className="absolute top-4 left-4 w-9 h-9 rounded-lg flex items-center justify-center transition-all hover:scale-110"
                style={{
                  backgroundColor: theme === 'light' ? 'rgba(255,255,255,0.8)' : 'rgba(0,0,0,0.5)',
                  border: '1px solid var(--border)',
                }}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--text-primary)" strokeWidth="2.5">
                  <path d="M19 12H5M12 5l-7 7 7 7"/>
                </svg>
              </button>

              {/* Partner badge */}
              {isMatch && (
                <div className="absolute top-4 right-4 bg-[#4CAF82] rounded-full px-3 py-1.5 flex items-center gap-2 shadow-md">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="white">
                    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                  </svg>
                  <span className="text-white text-xs font-semibold">Matched</span>
                </div>
              )}
            </div>

            {/* Avatar */}
            <div
              className="absolute -bottom-16 left-6 rounded-full flex items-center justify-center"
              style={{
                width: '120px',
                height: '120px',
                backgroundColor: 'var(--green-bg)',
                border: `4px solid var(--bg-primary)`,
                boxShadow: '0 0 0 4px #4CAF82, 0 8px 24px rgba(76,175,130,0.3)',
                transition: 'transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)',
                transform: visible ? 'scale(1)' : 'scale(0.3)',
              }}
            >
              {profile.avatar_url ? (
                <img src={profile.avatar_url} alt="avatar" className="w-full h-full object-cover rounded-full"/>
              ) : (
                <span className="text-[#4CAF82] text-4xl font-bold">
                  {getInitials(profile.first_name, profile.last_name)}
                </span>
              )}
            </div>
          </div>

          {/* Content */}
          <div className="px-6">

            {/* Name + action button */}
            <div style={anim(0.1)} className="flex items-start justify-between gap-4 mb-6">
              <div className="flex-1">
                <h1 style={{ color: 'var(--text-primary)' }} className="text-2xl font-bold mb-2">
                  {profile.first_name} {profile.last_name}
                </h1>
                <div className="flex items-center gap-2 flex-wrap text-sm">
                  <span style={{ color: 'var(--text-secondary)' }}>{profile.city}</span>
                  <span style={{ color: 'var(--border-light)' }}>·</span>
                  <span style={{ color: 'var(--text-secondary)' }}>{profile.age} y.o.</span>
                  <span style={{ color: 'var(--border-light)' }}>·</span>
                  <span style={{ color: 'var(--text-secondary)' }} className="capitalize">{profile.fitness_level}</span>
                </div>
              </div>

              {isMatch ? (
                <button
                  onClick={() => navigate(`/chat?userId=${userId}`)}
                  className="bg-[#4CAF82] hover:bg-[#3a9460] text-white text-xs font-bold px-4 h-10 rounded-lg flex items-center gap-2 transition-all hover:scale-105 shrink-0 whitespace-nowrap shadow-md"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
                    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
                  </svg>
                  Message
                </button>
              ) : (
                <div
                  className="text-xs px-4 h-10 rounded-lg flex items-center gap-2 shrink-0 whitespace-nowrap font-medium shadow-sm"
                  style={{
                    backgroundColor: 'var(--bg-input)',
                    border: '1px solid var(--border)',
                    color: 'var(--text-muted)',
                  }}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
                  </svg>
                  Like to chat
                </div>
              )}
            </div>

            {/* Stats grid */}
            <div style={anim(0.15)} className="grid grid-cols-3 gap-2 mb-5">
              {[
                { label: 'Weight', value: profile.weight ? `${profile.weight}kg` : '—', icon: (color) => (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2">
                    <circle cx="12" cy="5" r="3"/><path d="M6.5 8a3 3 0 0 0-3 3v6a3 3 0 0 0 3 3h11a3 3 0 0 0 3-3v-6a3 3 0 0 0-3-3"/><path d="M9 15v-2m6 2v-2"/>
                  </svg>
                ) },
                { label: 'Height', value: profile.height ? `${profile.height}cm` : '—', icon: (color) => (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2">
                    <path d="M12 2v20m-3-18h6m-3 4h-4m4 4h-6m6 4h-4m4 4h-6"/><line x1="6" y1="22" x2="18" y2="22"/>
                  </svg>
                ) },
                { label: 'Level', value: profile.fitness_level?.[0]?.toUpperCase() || '—', icon: (color) => (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2">
                    <path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><polyline points="13 2 13 9 20 9"/>
                  </svg>
                ) },
              ].map((stat, i) => (
                <div
                  key={stat.label}
                  className="rounded-xl p-3 text-center hover:scale-105 transition-transform"
                  style={{
                    backgroundColor: 'var(--bg-card)',
                    border: '1px solid var(--border)',
                    transitionDelay: `${i * 0.05}s`,
                  }}
                >
                  <div className="flex justify-center mb-1">
                    {stat.icon('#4CAF82')}
                  </div>
                  <p className="text-[#4CAF82] text-base font-bold">{stat.value}</p>
                  <p style={{ color: 'var(--text-muted)' }} className="text-xs mt-1">{stat.label}</p>
                </div>
              ))}
            </div>

            {/* Sports */}
            {getSports().length > 0 && (
              <div
                style={{ ...anim(0.2), backgroundColor: 'var(--bg-card)', border: '1px solid var(--border)' }}
                className="rounded-xl p-4 mb-3"
              >
                <div className="flex items-center gap-2 mb-3">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" style={{ color: 'var(--text-muted)' }}>
                    <path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/>
                  </svg>
                  <p style={{ color: 'var(--text-muted)' }} className="text-xs uppercase tracking-widest font-semibold">Sports</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {getSports().map(sport => {
                    const color = SPORT_COLORS[sport.trim()] || getDefaultColor()
                    return (
                      <div
                        key={sport}
                        className="px-3 py-1.5 rounded-full text-xs font-medium capitalize transition-all hover:scale-110"
                        style={{
                          background: color.bg,
                          border: `1.5px solid ${color.border}`,
                          color: color.text,
                          boxShadow: `0 2px 8px ${color.text}20`
                        }}
                      >
                        {sport.trim()}
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            {/* Availability */}
            {getDays().length > 0 && (
              <div
                style={{ ...anim(0.25), backgroundColor: 'var(--bg-card)', border: '1px solid var(--border)' }}
                className="rounded-xl p-4 mb-3"
              >
                <div className="flex items-center gap-2 mb-3">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ color: 'var(--text-muted)' }}>
                    <rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
                  </svg>
                  <p style={{ color: 'var(--text-muted)' }} className="text-xs uppercase tracking-widest font-semibold">Availability</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {getDays().map(day => (
                    <span
                      key={day}
                      className="text-xs px-3 py-1.5 rounded-full capitalize font-medium transition-all hover:scale-110"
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

            {/* Goal & Bio */}
            {(profile.goal || profile.bio) && (
              <div
                style={{ ...anim(0.3), backgroundColor: 'var(--bg-card)', border: '1px solid var(--border)' }}
                className="rounded-xl p-4"
              >
                {profile.goal && (
                  <>
                    <div className="flex items-center gap-2 mb-2">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ color: 'var(--text-muted)' }}>
                        <circle cx="12" cy="12" r="10"/><polyline points="12 7 12 12 16 14"/>
                      </svg>
                      <p style={{ color: 'var(--text-muted)' }} className="text-xs uppercase tracking-widest font-semibold">Goal</p>
                    </div>
                    <p style={{ color: 'var(--text-secondary)' }} className="text-sm mb-4">{profile.goal}</p>
                  </>
                )}
                {profile.bio && (
                  <>
                    <div className="flex items-center gap-2 mb-2">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ color: 'var(--text-muted)' }}>
                        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
                      </svg>
                      <p style={{ color: 'var(--text-muted)' }} className="text-xs uppercase tracking-widest font-semibold">About me</p>
                    </div>
                    <p style={{ color: 'var(--text-secondary)' }} className="text-sm leading-relaxed">{profile.bio}</p>
                  </>
                )}
              </div>
            )}

          </div>
        </div>
      </div>
    </div>
  )
}

export default ProfilePage