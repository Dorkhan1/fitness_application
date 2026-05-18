import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../shared/context/AuthContext'
import { getMatches } from '../../features/matching/api/matchingApi'
import { getUserProfile, getUserOnlineStatus } from '../../features/profile/api/profileApi'
import SportBackground from '../../shared/ui/SportBackground'
import Navbar from '../../widgets/Navbar/Navbar'

const FriendsPage = () => {
  const navigate = useNavigate()
  const { token } = useAuth()

  const [matches, setMatches] = useState([])
  const [matchProfiles, setMatchProfiles] = useState({})
  const [onlineStatuses, setOnlineStatuses] = useState({}) // ← ДОБАВЛЕНО
  const [loading, setLoading] = useState(true)
  const [visible, setVisible] = useState(false)
  const [myId, setMyId] = useState(null)
  const [searchQuery, setSearchQuery] = useState('')

  // Decode JWT
  useEffect(() => {
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]))
        setMyId(payload.user_id)
      } catch (e) {}
    }
  }, [token])

  // Fetch matches, profiles и онлайн статусы
  useEffect(() => {
    const fetchData = async () => {
      if (!myId) return
      setLoading(true)
      try {
        const data = await getMatches()
        const matchList = data.matches || []
        setMatches(matchList)

        const profiles = {}
        const statuses = {}

        await Promise.all(matchList.map(async (match) => {
          const partnerId = match.sender_id === myId ? match.receiver_id : match.sender_id
          try {
            // Загружаем профиль
            const profile = await getUserProfile(partnerId)
            profiles[partnerId] = profile

            // ← ДОБАВЛЕНО: Загружаем онлайн статус
            const onlineData = await getUserOnlineStatus(partnerId)
            statuses[partnerId] = onlineData.online === true
          } catch (e) {
            console.error('Error loading profile:', e)
            statuses[partnerId] = false
          }
        }))

        setMatchProfiles(profiles)
        setOnlineStatuses(statuses) // ← ДОБАВЛЕНО
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
        setTimeout(() => setVisible(true), 50)
      }
    }
    fetchData()
  }, [myId])

  // ← ДОБАВЛЕНО: Polling статусов каждые 15 секунд
  useEffect(() => {
    if (matches.length === 0 || !myId) return

    const pollStatuses = async () => {
      const statuses = {}
      await Promise.all(matches.map(async (match) => {
        const partnerId = match.sender_id === myId ? match.receiver_id : match.sender_id
        try {
          const data = await getUserOnlineStatus(partnerId)
          statuses[partnerId] = data.online === true
        } catch {
          statuses[partnerId] = false
        }
      }))
      setOnlineStatuses(statuses)
    }

    const interval = setInterval(pollStatuses, 15000)
    return () => clearInterval(interval)
  }, [matches, myId])

  const getInitials = (first, last) =>
    `${first?.[0] || ''}${last?.[0] || ''}`.toUpperCase()

  const filteredMatches = matches.filter(match => {
    const partnerId = match.sender_id === myId ? match.receiver_id : match.sender_id
    const profile = matchProfiles[partnerId]
    if (!profile) return false
    const fullName = `${profile.first_name} ${profile.last_name}`.toLowerCase()
    return fullName.includes(searchQuery.toLowerCase())
  })

  const anim = (delay) => ({
    transition: `opacity 0.5s ease ${delay}s, transform 0.5s ease ${delay}s`,
    opacity: visible ? 1 : 0,
    transform: visible ? 'translateY(0)' : 'translateY(20px)',
  })

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col" style={{ backgroundColor: 'var(--bg-primary)' }}>
        <Navbar activePage="friends" />
        <div className="flex-1 flex items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <div className="w-8 h-8 border-2 border-[#E07B39] border-t-transparent rounded-full animate-spin"></div>
            <p style={{ color: 'var(--text-muted)' }} className="text-sm">Loading friends...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: 'var(--bg-primary)' }}>
      <SportBackground />
      <div className="relative z-10 flex flex-col flex-1">

        <Navbar activePage="friends" />

        <div className="flex-1 max-w-6xl mx-auto w-full px-4 py-8">

          {/* Header */}
          <div style={anim(0.1)} className="mb-8">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-8 h-8 bg-[#E07B39] rounded-lg flex items-center justify-center">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="white">
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                  <circle cx="9" cy="7" r="4"/>
                  <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
                  <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
                </svg>
              </div>
              <h1 style={{ color: 'var(--text-primary)' }} className="text-3xl font-bold">Friends</h1>
              <span className="bg-[#E07B39] text-white text-xs font-bold px-2.5 py-1 rounded-full">
                {filteredMatches.length}
              </span>
            </div>
            <p style={{ color: 'var(--text-muted)' }} className="text-sm">
              Connect with your fitness partners
            </p>
          </div>

          {/* Search */}
          <div style={anim(0.15)} className="mb-8">
            <div className="relative rounded-lg" style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border)' }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="2"
                className="absolute left-4 top-1/2 transform -translate-y-1/2">
                <circle cx="11" cy="11" r="8"/>
                <line x1="21" y1="21" x2="16.65" y2="16.65"/>
              </svg>
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search friends..."
                className="w-full pl-12 pr-4 py-3 bg-transparent text-sm outline-none"
                style={{ color: 'var(--text-primary)' }}
              />
            </div>
          </div>

          {/* Friends Grid */}
          {filteredMatches.length === 0 ? (
            <div style={anim(0.2)} className="text-center py-16">
              <div className="text-5xl mb-4">👥</div>
              <p style={{ color: 'var(--text-primary)' }} className="text-lg font-semibold mb-2">
                {searchQuery ? 'No friends found' : 'No friends yet'}
              </p>
              <p style={{ color: 'var(--text-muted)' }} className="text-sm mb-6">
                {searchQuery ? 'Try searching with a different name' : 'Start swiping to make new fitness friends!'}
              </p>
              {!searchQuery && (
                <button onClick={() => navigate('/')}
                  className="bg-[#E07B39] hover:bg-[#c96d2e] text-white text-sm font-semibold px-6 h-10 rounded-lg transition-all hover:scale-105">
                  Find Partners
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredMatches.map((match, index) => {
                const partnerId = match.sender_id === myId ? match.receiver_id : match.sender_id
                const profile = matchProfiles[partnerId]
                const isOnline = onlineStatuses[partnerId] === true // ← ДОБАВЛЕНО

                if (!profile) return null

                return (
                  <div
                    key={match.id}
                    style={anim(0.2 + index * 0.05)}
                    className="rounded-xl overflow-hidden hover:scale-105 transition-transform cursor-pointer"
                    onClick={() => navigate(`/profile/${partnerId}`)}
                  >
                    <div className="relative p-4"
                      style={{
                        backgroundColor: 'var(--bg-card)',
                        border: '1px solid var(--border)',
                        minHeight: '280px',
                        display: 'flex',
                        flexDirection: 'column',
                      }}>

                      {/* Avatar */}
                      <div className="mb-4 relative">
                        <div className="w-full aspect-square rounded-lg overflow-hidden flex items-center justify-center mb-3"
                          style={{ backgroundColor: 'var(--accent-bg)', border: '2px solid #E07B39' }}>
                          {profile.avatar_url ? (
                            <img src={profile.avatar_url} alt={profile.first_name} className="w-full h-full object-cover"/>
                          ) : (
                            <span className="text-4xl font-bold text-[#E07B39]">
                              {getInitials(profile.first_name, profile.last_name)}
                            </span>
                          )}
                        </div>

                        {/* ← ДОБАВЛЕНО: Онлайн точка на аватаре */}
                        <div
                          className="absolute top-2 right-2 w-4 h-4 rounded-full border-2 border-white"
                          style={{ backgroundColor: isOnline ? '#4CAF82' : 'var(--text-dim)' }}
                        />
                      </div>

                      {/* Info */}
                      <div className="flex-1">
                        <h3 style={{ color: 'var(--text-primary)' }} className="text-lg font-bold mb-1">
                          {profile.first_name} {profile.last_name}
                        </h3>

                        {/* ← ИСПРАВЛЕНО: Реальный статус вместо хардкода */}
                        <div className="flex items-center gap-1.5 mb-2">
                          <div
                            className="w-1.5 h-1.5 rounded-full"
                            style={{ backgroundColor: isOnline ? '#4CAF82' : 'var(--text-dim)' }}
                          />
                          <p style={{ color: isOnline ? '#4CAF82' : 'var(--text-muted)' }} className="text-xs font-medium">
                            {isOnline ? 'Online' : 'Offline'}
                          </p>
                          <span style={{ color: 'var(--text-dim)' }}>·</span>
                          <p style={{ color: 'var(--text-muted)' }} className="text-xs">
                            {profile.city} · {profile.age} y.o.
                          </p>
                        </div>

                        <p style={{ color: 'var(--text-secondary)' }} className="text-xs capitalize mb-3">
                          {profile.fitness_level} • {profile.gender}
                        </p>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex gap-2">
                        <button
                          onClick={(e) => { e.stopPropagation(); navigate(`/profile/${partnerId}`) }}
                          className="flex-1 h-9 rounded-lg text-xs font-semibold transition-all hover:scale-105"
                          style={{ backgroundColor: 'var(--bg-input)', border: '1px solid var(--border)', color: 'var(--text-secondary)' }}>
                           View
                        </button>
                        <button
                          onClick={(e) => { e.stopPropagation(); navigate(`/chat?userId=${partnerId}`) }}
                          className="flex-1 h-9 bg-[#E07B39] hover:bg-[#c96d2e] text-white rounded-lg text-xs font-semibold transition-all hover:scale-105">
                           Chat
                        </button>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}

        </div>
      </div>
    </div>
  )
}

export default FriendsPage