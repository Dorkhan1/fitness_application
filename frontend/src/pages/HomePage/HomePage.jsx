import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../shared/context/AuthContext'
import {
  getSuggestions,
  likeUser,
  skipUser,
  getMatches,
  deleteMatch
} from '../../features/matching/api/matchingApi'
import { getUserProfile } from '../../features/profile/api/profileApi'
import SwipeCard from '../../widgets/PartnerCard/SwipeCard'
import SportBackground from '../../shared/ui/SportBackground'

const LEVELS = ['all', 'beginner', 'intermediate', 'advanced']

const HomePage = () => {
  const [suggestions, setSuggestions] = useState([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [loading, setLoading] = useState(true)
  const [swipeAnim, setSwipeAnim] = useState(null)
  const [matches, setMatches] = useState([])
  const [matchProfiles, setMatchProfiles] = useState({})
  const [showMatch, setShowMatch] = useState(null)
  const [showFilters, setShowFilters] = useState(false)
  const [filters, setFilters] = useState({ sport: '', level: 'all' })
  const [appliedFilters, setAppliedFilters] = useState({ sport: '', level: 'all' })
  const [myId, setMyId] = useState(null)

  const { logout, user } = useAuth()
  const navigate = useNavigate()

  // Загрузка матчей с профилями
  const fetchMatches = async () => {
    try {
      const data = await getMatches()
      const matchList = data.matches || []
      setMatches(matchList)

      // Загружаем профили собеседников
      const profiles = {}
      await Promise.all(matchList.map(async (match) => {
        const partnerId = match.sender_id === myId
          ? match.receiver_id
          : match.sender_id
        try {
          const profile = await getUserProfile(partnerId)
          profiles[match.id] = { ...profile, partnerId }
        } catch (e) {
          console.error(e)
        }
      }))
      setMatchProfiles(profiles)
    } catch (err) {
      console.error(err)
    }
  }

  const fetchSuggestions = async (f = appliedFilters) => {
    setLoading(true)
    try {
      const data = await getSuggestions({
        sport: f.sport,
        level: f.level === 'all' ? '' : f.level,
      })
      setSuggestions(data.suggestions || [])
      setCurrentIndex(0)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    // Получаем myId из токена
    const token = localStorage.getItem('token')
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]))
        setMyId(payload.user_id)
      } catch (e) {}
    }
    fetchSuggestions()
  }, [])

  useEffect(() => {
    if (myId) fetchMatches()
  }, [myId])

  const handleSwipeLeft = async () => {
    const current = suggestions[currentIndex]
    if (!current) return
    setSwipeAnim('left')
    try {
      await skipUser(current.profile.user_id)
    } catch (e) {
      console.error(e)
    }
    setTimeout(() => {
      setCurrentIndex(prev => prev + 1)
      setSwipeAnim(null)
    }, 350)
  }

  const handleSwipeRight = async () => {
    const current = suggestions[currentIndex]
    if (!current) return
    setSwipeAnim('right')
    try {
      const result = await likeUser(current.profile.user_id)
      if (result.is_match) {
        // Взаимный матч!
        setTimeout(() => {
          setShowMatch(current.profile)
          fetchMatches() // обновляем список матчей
        }, 400)
      }
    } catch (e) {
      console.error(e)
    }
    setTimeout(() => {
      setCurrentIndex(prev => prev + 1)
      setSwipeAnim(null)
    }, 350)
  }

  const handleDeleteMatch = async (matchId) => {
    try {
      await deleteMatch(matchId)
      setMatches(prev => prev.filter(m => m.id !== matchId))
    } catch (e) {
      console.error(e)
    }
  }

  const applyFilters = () => {
    setAppliedFilters(filters)
    setShowFilters(false)
    fetchSuggestions(filters)
  }

  const resetFilters = () => {
    const reset = { sport: '', level: 'all' }
    setFilters(reset)
    setAppliedFilters(reset)
    setShowFilters(false)
    fetchSuggestions(reset)
  }

  const getInitials = (first, last) =>
    `${first?.[0] || ''}${last?.[0] || ''}`.toUpperCase()

  const current = suggestions[currentIndex]
  const next = suggestions[currentIndex + 1]

  return (
    <div className="min-h-screen flex flex-col relative" style={{ background: '#141414' }}>
    {/* Background SVG */}
    <SportBackground />
    <div className="relative z-10 flex flex-col flex-1">

      {/* Navbar */}
      <div className="bg-[#111]/80 backdrop-blur border-b border-[#222] px-6 h-14 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 bg-[#E07B39] rounded-md flex items-center justify-center">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
              <path d="M13 10V3L4 14h7v7l9-11h-7z"/>
            </svg>
          </div>
          <span className="text-white font-medium text-sm">FitMatch</span>
        </div>
        <div className="flex items-center gap-5">
          <button onClick={() => navigate('/')} className="text-[#E07B39]">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
              <polyline points="9 22 9 12 15 12 15 22"/>
            </svg>
          </button>
          <button onClick={() => navigate('/activities')} className="text-[#555] hover:text-white transition-colors">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <rect x="3" y="4" width="18" height="18" rx="2"/>
              <line x1="16" y1="2" x2="16" y2="6"/>
              <line x1="8" y1="2" x2="8" y2="6"/>
              <line x1="3" y1="10" x2="21" y2="10"/>
            </svg>
          </button>
          <button onClick={() => navigate('/chat')} className="text-[#555] hover:text-white transition-colors relative">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
            </svg>
            {matches.length > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-[#E07B39] rounded-full text-white text-xs flex items-center justify-center">
                {matches.length}
              </span>
            )}
          </button>
          <button onClick={() => navigate('/profile/me')} className="text-[#555] hover:text-white transition-colors">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
              <circle cx="12" cy="7" r="4"/>
            </svg>
          </button>
          <button onClick={logout} className="text-[#555] hover:text-white transition-colors">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
              <polyline points="16 17 21 12 16 7"/>
              <line x1="21" y1="12" x2="9" y2="12"/>
            </svg>
          </button>
        </div>
      </div>

      {/* Matches strip */}
      {matches.length > 0 && (
        <div className="border-b border-[#ffffff08] px-5 py-3 bg-[#ffffff03]">
          <p className="text-[#555] text-xs uppercase tracking-wider mb-2">
            Your matches · {matches.length}
          </p>
          <div className="flex gap-3 overflow-x-auto pb-1">
            {matches.map(match => {
              const profile = matchProfiles[match.id]
              const partnerId = match.sender_id === myId ? match.receiver_id : match.sender_id
              return (
                <div key={match.id} className="flex flex-col items-center gap-1 shrink-0 relative group">
                  <button
                    onClick={() => handleDeleteMatch(match.id)}
                    className="absolute -top-1 -right-1 w-4 h-4 bg-[#E05555] rounded-full items-center justify-center z-10 hidden group-hover:flex"
                  >
                    <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3">
                      <line x1="18" y1="6" x2="6" y2="18"/>
                      <line x1="6" y1="6" x2="18" y2="18"/>
                    </svg>
                  </button>
                  <button
                    onClick={() => navigate(`/chat?userId=${partnerId}`)}
                    className="w-12 h-12 rounded-full bg-[#2a1f18] border-2 border-[#E07B39] flex items-center justify-center relative"
                  >
                    {profile?.avatar_url ? (
                      <img src={profile.avatar_url} alt="avatar" className="w-full h-full object-cover rounded-full"/>
                    ) : (
                      <span className="text-[#E07B39] text-sm font-medium">
                        {profile ? getInitials(profile.first_name, profile.last_name) : '?'}
                      </span>
                    )}
                    <div className="absolute bottom-0 right-0 w-3 h-3 bg-[#4CAF82] rounded-full border-2 border-[#141414]"></div>
                  </button>
                  <span className="text-[#666] text-xs">
                    {profile?.first_name || '...'}
                  </span>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Content */}
      <div className="flex-1 flex flex-col items-center justify-center px-4 py-6">


        {/* Top bar */}
        <div className="flex items-center justify-between w-full max-w-xs mb-5 relative z-10">
          <p className="text-[#555] text-xs uppercase tracking-wider">
            Partners · Astana
          </p>
          <button
            onClick={() => setShowFilters(true)}
            className={`flex items-center gap-1.5 text-xs px-3 h-7 rounded-full border transition-colors ${
              appliedFilters.sport || appliedFilters.level !== 'all'
                ? 'border-[#E07B39] text-[#E07B39]'
                : 'border-[#2a2a2a] text-[#555] hover:border-[#444]'
            }`}
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="4" y1="6" x2="20" y2="6"/>
              <line x1="8" y1="12" x2="16" y2="12"/>
              <line x1="12" y1="18" x2="12" y2="18" strokeLinecap="round"/>
            </svg>
            Filters {appliedFilters.sport || appliedFilters.level !== 'all' ? '·' : ''}
          </button>
        </div>

        {loading ? (
          <div className="flex flex-col items-center gap-3">
            <div className="w-8 h-8 border-2 border-[#E07B39] border-t-transparent rounded-full animate-spin"></div>
            <p className="text-[#555] text-sm">Finding partners...</p>
          </div>
        ) : !current ? (
          <div className="text-center relative z-10">
            <div className="w-16 h-16 bg-[#1e1e1e] rounded-full flex items-center justify-center mx-auto mb-4">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#444" strokeWidth="1.5">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                <circle cx="9" cy="7" r="4"/>
                <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
                <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
              </svg>
            </div>
            <p className="text-white text-lg font-medium mb-2">No more partners</p>
            <p className="text-[#555] text-sm mb-4">Check back later!</p>
            <button
              onClick={() => fetchSuggestions()}
              className="text-[#E07B39] text-sm border border-[#E07B39]/30 px-4 h-9 rounded-lg hover:bg-[#E07B39]/10 transition-colors"
            >
              Refresh
            </button>
          </div>
        ) : (
          <>
            <div className="relative mb-6 z-10" style={{ width: '300px', height: '420px' }}>
              {next && (
                <div
                  className="absolute inset-0 bg-[#1c1c1e] border border-[#2a2a2a] rounded-2xl"
                  style={{ transform: 'scale(0.95) translateY(10px)', zIndex: 0 }}
                />
              )}
              <div
                className="absolute inset-0"
                style={{
                  zIndex: 1,
                  transform: swipeAnim === 'left'
                    ? 'translateX(-150%) rotate(-20deg)'
                    : swipeAnim === 'right'
                    ? 'translateX(150%) rotate(20deg)'
                    : 'translateX(0) rotate(0)',
                  transition: swipeAnim ? 'transform 0.35s ease' : 'transform 0.1s ease',
                  pointerEvents: swipeAnim ? 'none' : 'auto',
                }}
              >
                <SwipeCard
                  key={current.profile.user_id}
                  profile={current.profile}
                  score={current.score}
                  onSwipeLeft={handleSwipeLeft}
                  onSwipeRight={handleSwipeRight}
                  onViewProfile={() => navigate(`/profile/${current.profile.user_id}`)}
                />
              </div>
            </div>

            {/* Buttons */}
            <div className="flex items-center gap-5 relative z-10">
              <button
                onClick={handleSwipeLeft}
                className="w-14 h-14 rounded-full bg-[#1e1e1e]/80 border border-[#333] flex items-center justify-center hover:border-red-500/50 hover:bg-red-500/10 transition-all"
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#E05555" strokeWidth="2">
                  <line x1="18" y1="6" x2="6" y2="18"/>
                  <line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
              </button>
              <button
                onClick={() => navigate(`/profile/${current.profile.user_id}`)}
                className="w-11 h-11 rounded-full bg-[#1e1e1e]/80 border border-[#333] flex items-center justify-center hover:border-[#E07B39]/50 transition-all"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#888" strokeWidth="1.8">
                  <circle cx="11" cy="11" r="8"/>
                  <line x1="21" y1="21" x2="16.65" y2="16.65"/>
                </svg>
              </button>
              <button
                onClick={handleSwipeRight}
                className="w-14 h-14 rounded-full bg-[#1e1e1e]/80 border border-[#333] flex items-center justify-center hover:border-green-500/50 hover:bg-green-500/10 transition-all"
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#4CAF82" strokeWidth="2.5">
                  <polyline points="20 6 9 17 4 12"/>
                </svg>
              </button>
            </div>
          </>
        )}
      </div>

      {/* Filters modal */}
      {showFilters && (
        <div className="fixed inset-0 bg-black/70 flex items-end justify-center z-50">
          <div className="bg-[#1c1c1e] border border-[#2a2a2a] rounded-t-2xl w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-white text-base font-medium">Filters</h2>
              <button onClick={() => setShowFilters(false)} className="text-[#555] hover:text-white transition-colors">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="18" y1="6" x2="6" y2="18"/>
                  <line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
              </button>
            </div>
            <div className="mb-5">
              <label className="block text-[#888] text-xs uppercase tracking-wider mb-2">Sport</label>
              <input
                type="text"
                value={filters.sport}
                onChange={e => setFilters({...filters, sport: e.target.value})}
                placeholder="tennis, running, football..."
                className="w-full bg-[#252525] border border-[#333] rounded-lg px-4 h-10 text-white text-sm outline-none placeholder-[#444] focus:border-[#E07B39]/50 transition-colors"
              />
            </div>
            <div className="mb-6">
              <label className="block text-[#888] text-xs uppercase tracking-wider mb-3">Fitness level</label>
              <div className="grid grid-cols-4 gap-2">
                {LEVELS.map(level => (
                  <button
                    key={level}
                    onClick={() => setFilters({...filters, level})}
                    className={`h-9 rounded-lg text-xs font-medium capitalize transition-colors ${
                      filters.level === level
                        ? 'bg-[#E07B39] text-white'
                        : 'bg-[#252525] border border-[#333] text-[#666] hover:border-[#E07B39]/50'
                    }`}
                  >
                    {level}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex gap-3">
              <button
                onClick={resetFilters}
                className="flex-1 h-10 bg-transparent border border-[#333] text-[#666] text-sm rounded-lg hover:border-[#555] transition-colors"
              >
                Reset
              </button>
              <button
                onClick={applyFilters}
                className="flex-1 h-10 bg-[#E07B39] hover:bg-[#c96d2e] text-white text-sm font-medium rounded-lg transition-colors"
              >
                Apply
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Match popup */}
      {showMatch && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 px-4">
          <div className="bg-[#1c1c1e] border border-[#2a2a2a] rounded-2xl w-full max-w-xs p-6 text-center">
            <div className="w-16 h-16 bg-[#E07B39]/10 rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="#E07B39" stroke="none">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
              </svg>
            </div>
            <h2 className="text-white text-lg font-medium mb-1">It's a Match!</h2>
            <p className="text-[#666] text-sm mb-6">
              You and <span className="text-white">{showMatch.first_name}</span> liked each other!
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowMatch(null)}
                className="flex-1 h-10 bg-transparent border border-[#333] text-[#666] text-sm rounded-lg hover:border-[#555] transition-colors"
              >
                Keep swiping
              </button>
              <button
                onClick={() => {
                  setShowMatch(null)
                  navigate(`/chat?userId=${showMatch.user_id}`)
                }}
                className="flex-1 h-10 bg-[#E07B39] hover:bg-[#c96d2e] text-white text-sm font-medium rounded-lg transition-colors"
              >
                Send message
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
   </div> 
  )
}

export default HomePage