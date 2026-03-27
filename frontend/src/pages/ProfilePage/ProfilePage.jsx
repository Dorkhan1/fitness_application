import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { getUserProfile } from '../../features/profile/api/profileApi'
import { getMatches } from '../../features/matching/api/matchingApi'
import SportBackground from '../../shared/ui/SportBackground'
import Navbar from '../../widgets/Navbar/Navbar'

const SPORT_COLORS = {
  tennis: { bg: '#2a1f18', border: '#3a2510', text: '#E07B39', dot: '#E07B39' },
  running: { bg: '#1a2420', border: '#2a3a30', text: '#4CAF82', dot: '#4CAF82' },
  football: { bg: '#1a2030', border: '#253050', text: '#378ADD', dot: '#378ADD' },
  basketball: { bg: '#2a1f18', border: '#3a2510', text: '#E07B39', dot: '#E07B39' },
  swimming: { bg: '#1a2030', border: '#253050', text: '#378ADD', dot: '#378ADD' },
  cycling: { bg: '#1a2420', border: '#2a3a30', text: '#4CAF82', dot: '#4CAF82' },
  boxing: { bg: '#2a1a1a', border: '#3a2020', text: '#E05555', dot: '#E05555' },
  volleyball: { bg: '#2a1f18', border: '#3a2510', text: '#E07B39', dot: '#E07B39' },
}

const getDefaultColor = () => ({ bg: '#252525', border: '#333', text: '#aaa', dot: '#aaa' })

const ProfilePage = () => {
  const { userId } = useParams()
  const navigate = useNavigate()

  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [visible, setVisible] = useState(false)
  const [isMatch, setIsMatch] = useState(false)
  const [matchId, setMatchId] = useState(null)
  const [myId, setMyId] = useState(null)

  useEffect(() => {
    const token = localStorage.getItem('token')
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

        // Проверяем есть ли матч с этим пользователем
        const matches = matchesData.matches || []
        const match = matches.find(m =>
          m.sender_id === userId || m.receiver_id === userId
        )
        if (match) {
          setIsMatch(true)
          setMatchId(match.id)
        }
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
        setTimeout(() => setVisible(true), 50)
      }
    }
    fetchData()
  }, [userId])

  const getSports = () =>
    profile?.sports?.split(',').filter(Boolean) || []

  const getDays = () =>
    profile?.availability?.split(',').filter(Boolean) || []

  const getInitials = (first, last) =>
    `${first?.[0] || ''}${last?.[0] || ''}`.toUpperCase()

  const animStyle = (delay, extra = {}) => ({
    transition: `all 0.5s ease ${delay}s`,
    opacity: visible ? 1 : 0,
    transform: visible ? 'translateY(0)' : 'translateY(24px)',
    ...extra,
  })

  if (loading) {
    return (
      <div className="min-h-screen bg-[#141414] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#E07B39] border-t-transparent rounded-full animate-spin"></div>
      </div>
    )
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-[#141414] flex items-center justify-center">
        <p className="text-[#555]">Profile not found</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#141414] relative">
      <SportBackground />
      <div className="relative z-10">

        <Navbar activePage="" />

        <div className="max-w-lg mx-auto pb-12">

          {/* Cover */}
          <div
            className="relative h-36 overflow-hidden"
            style={{ background: 'linear-gradient(135deg, #1a2e1a 0%, #162116 50%, #0a1a08 100%)' }}
          >
            <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} viewBox="0 0 600 144" preserveAspectRatio="xMidYMid slice">
              <g opacity="0.3" transform="translate(520,72)">
                <circle cx="0" cy="0" r="50" fill="none" stroke="#4CAF82" strokeWidth="2"/>
                <line x1="-50" y1="0" x2="50" y2="0" stroke="#4CAF82" strokeWidth="1.5"/>
                <line x1="0" y1="-50" x2="0" y2="50" stroke="#4CAF82" strokeWidth="1.5"/>
                <path d="M-50,0 Q-30,-35 0,-50" fill="none" stroke="#4CAF82" strokeWidth="1.5"/>
                <path d="M-50,0 Q-30,35 0,50" fill="none" stroke="#4CAF82" strokeWidth="1.5"/>
                <path d="M50,0 Q30,-35 0,-50" fill="none" stroke="#4CAF82" strokeWidth="1.5"/>
                <path d="M50,0 Q30,35 0,50" fill="none" stroke="#4CAF82" strokeWidth="1.5"/>
              </g>
              <g opacity="0.25" transform="translate(80,72)">
                <circle cx="0" cy="0" r="45" fill="none" stroke="#E07B39" strokeWidth="2"/>
                <path d="M-45,0 Q-22,-32 0,-45 Q22,-32 45,0" fill="none" stroke="#E07B39" strokeWidth="2"/>
                <path d="M-45,0 Q-22,32 0,45 Q22,32 45,0" fill="none" stroke="#E07B39" strokeWidth="2"/>
              </g>
              <line x1="0" y1="0" x2="600" y2="144" stroke="#4CAF82" strokeWidth="0.5" opacity="0.15"/>
            </svg>

            {/* Back button */}
            <button
              onClick={() => navigate(-1)}
              className="absolute top-3 left-3 w-8 h-8 bg-black/40 border border-white/20 rounded-lg flex items-center justify-center hover:bg-black/60 transition-colors"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                <path d="M19 12H5M12 5l-7 7 7 7"/>
              </svg>
            </button>

            {/* Score badge */}
            <div className="absolute top-3 right-3 bg-[#E07B39] rounded-full px-3 py-1 flex items-center gap-1.5">
              <svg width="10" height="10" viewBox="0 0 24 24" fill="white">
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
              </svg>
              <span className="text-white text-xs font-medium">Partner</span>
            </div>

            {/* Avatar */}
            <div
              className="absolute -bottom-9 left-6 rounded-full bg-[#1a2420] flex items-center justify-center"
              style={{
                width: '72px',
                height: '72px',
                border: '3px solid #141414',
                boxShadow: '0 0 0 3px #4CAF82',
                transition: 'transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)',
                transform: visible ? 'scale(1)' : 'scale(0.3)',
              }}
            >
              {profile.avatar_url ? (
                <img src={profile.avatar_url} alt="avatar" className="w-full h-full object-cover rounded-full"/>
              ) : (
                <span className="text-[#4CAF82] text-2xl font-medium">
                  {getInitials(profile.first_name, profile.last_name)}
                </span>
              )}
            </div>
          </div>

          {/* Content */}
          <div className="px-6 pt-12">

            {/* Name + actions */}
            <div style={animStyle(0.1)} className="flex items-start justify-between mb-4">
              <div>
                <h1 className="text-white text-xl font-medium mb-1">
                  {profile.first_name} {profile.last_name}
                </h1>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[#555] text-xs">{profile.city}</span>
                  <span className="text-[#333]">·</span>
                  <span className="text-[#555] text-xs">{profile.age} y.o.</span>
                  <span className="text-[#333]">·</span>
                  <span className="text-[#555] text-xs capitalize">{profile.fitness_level}</span>
                  <span className="text-[#333]">·</span>
                  <span className="text-[#555] text-xs capitalize">{profile.gender}</span>
                </div>
              </div>

              {/* Message button — только если есть матч */}
              {isMatch ? (
                <button
                  onClick={() => navigate(`/chat?userId=${userId}`)}
                  className="bg-[#E07B39] hover:bg-[#c96d2e] text-white text-xs font-medium px-4 h-9 rounded-lg flex items-center gap-2 transition-colors shrink-0"
                >
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
                  </svg>
                  Message
                </button>
              ) : (
                <div className="bg-[#1e1e1e] border border-[#2a2a2a] text-[#555] text-xs px-4 h-9 rounded-lg flex items-center gap-2 shrink-0">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
                  </svg>
                  Match to chat
                </div>
              )}
            </div>

            {/* Body stats */}
            <div style={animStyle(0.2)} className="grid grid-cols-3 gap-2 mb-3">
              {[
                { label: 'Weight', value: profile.weight ? `${profile.weight} kg` : '—' },
                { label: 'Height', value: profile.height ? `${profile.height} cm` : '—' },
                { label: 'Gender', value: profile.gender?.[0]?.toUpperCase() || '—' },
              ].map(stat => (
                <div key={stat.label} className="bg-[#1c1c1e] border border-[#2a2a2a] rounded-xl p-3 text-center">
                  <p className="text-[#4CAF82] text-lg font-medium">{stat.value}</p>
                  <p className="text-[#555] text-xs mt-1">{stat.label}</p>
                </div>
              ))}
            </div>

            {/* Sports */}
            {getSports().length > 0 && (
              <div style={animStyle(0.3)} className="bg-[#1c1c1e] border border-[#2a2a2a] rounded-xl p-4 mb-3">
                <p className="text-[#555] text-xs uppercase tracking-wider mb-3">Sports</p>
                <div className="flex flex-wrap gap-2">
                  {getSports().map(sport => {
                    const color = SPORT_COLORS[sport.trim()] || getDefaultColor()
                    return (
                      <div
                        key={sport}
                        className="flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium capitalize"
                        style={{ background: color.bg, border: `1px solid ${color.border}`, color: color.text }}
                      >
                        <div className="w-1.5 h-1.5 rounded-full" style={{ background: color.dot }}></div>
                        {sport.trim()}
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            {/* Availability */}
            {getDays().length > 0 && (
              <div style={animStyle(0.35)} className="bg-[#1c1c1e] border border-[#2a2a2a] rounded-xl p-4 mb-3">
                <p className="text-[#555] text-xs uppercase tracking-wider mb-3">Availability</p>
                <div className="flex flex-wrap gap-2">
                  {getDays().map(day => (
                    <span
                      key={day}
                      className="bg-[#252525] border border-[#333] text-[#aaa] text-xs px-3 py-1.5 rounded-full capitalize"
                    >
                      {day.trim()}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Goal & Bio */}
            {(profile.goal || profile.bio) && (
              <div style={animStyle(0.4)} className="bg-[#1c1c1e] border border-[#2a2a2a] rounded-xl p-4">
                {profile.goal && (
                  <>
                    <p className="text-[#555] text-xs uppercase tracking-wider mb-2">Goal</p>
                    <p className="text-[#aaa] text-sm mb-4">{profile.goal}</p>
                  </>
                )}
                {profile.bio && (
                  <>
                    <p className="text-[#555] text-xs uppercase tracking-wider mb-2">Bio</p>
                    <p className="text-[#aaa] text-sm leading-relaxed">{profile.bio}</p>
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