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
import Navbar from '../../widgets/Navbar/Navbar'
import { searchUsers } from '../../features/profile/api/searchApi'

const LEVELS = ['all', 'beginner', 'intermediate', 'advanced']

// ─── Ключ для хранения просмотренных пользователей ────────────────
const SEEN_KEY = 'fitmatch_seen_users'

const getSeenUsers = () => {
  try {
    return new Set(JSON.parse(localStorage.getItem(SEEN_KEY) || '[]'))
  } catch {
    return new Set()
  }
}

const addSeenUser = (userId) => {
  try {
    const seen = getSeenUsers()
    seen.add(userId)
    localStorage.setItem(SEEN_KEY, JSON.stringify([...seen]))
  } catch {}
}

const clearSeenUsers = () => {
  localStorage.removeItem(SEEN_KEY)
}

const HomePage = () => {
  const [suggestions, setSuggestions] = useState([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [loading, setLoading] = useState(true)
  const [swipeAnim, setSwipeAnim] = useState(null)
  const [matches, setMatches] = useState([])
  const [matchProfiles, setMatchProfiles] = useState({})
  const [showMatch, setShowMatch] = useState(null)
  const [showFilters, setShowFilters] = useState(false)
  const [filters, setFilters] = useState({ sport: '', level: 'all', name: '', gender: 'all', minAge: '', maxAge: '' })
  const [appliedFilters, setAppliedFilters] = useState({ sport: '', level: 'all', name: '', gender: 'all', minAge: '', maxAge: '' })
  const [myId, setMyId] = useState(null)
  const [showSearch, setShowSearch] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState([])
  const [searchLoading, setSearchLoading] = useState(false)

  const { logout } = useAuth()
  const navigate = useNavigate()

  // ─── Decode JWT ────────────────────────────────────────────────
  useEffect(() => {
    // ← ИСПРАВЛЕНО: был 'token', должен быть 'access_token'
    const token = localStorage.getItem('access_token')
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]))
        setMyId(payload.user_id)
      } catch (e) {}
    }
  }, [])

  // ─── Загрузка матчей ───────────────────────────────────────────
  const fetchMatches = async () => {
    try {
      const data = await getMatches()
      const matchList = data.matches || []
      setMatches(matchList)
      const profiles = {}
      await Promise.all(matchList.map(async (match) => {
        const partnerId = match.sender_id === myId
          ? match.receiver_id
          : match.sender_id
        try {
          const profile = await getUserProfile(partnerId)
          profiles[match.id] = { ...profile, partnerId }
        } catch (e) {}
      }))
      setMatchProfiles(profiles)
    } catch (err) {
      console.error(err)
    }
  }

  // ─── Загрузка предложений ──────────────────────────────────────
  const fetchSuggestions = async (f = appliedFilters) => {
    setLoading(true)
    try {
      const [suggestionsData, matchesData] = await Promise.all([
        getSuggestions({
          sport: f.sport,
          level: f.level === 'all' ? '' : f.level,
          name: f.name,
          gender: f.gender === 'all' ? '' : f.gender,
          minAge: f.minAge,
          maxAge: f.maxAge,
        }),
        getMatches(),
      ])

      const matchList = matchesData.matches || []

      // ID всех уже заматченных пользователей
      const matchedIds = new Set(
        matchList.flatMap(m => [m.sender_id, m.receiver_id])
      )

      // ID просмотренных (лайк/скип) из localStorage
      const seenIds = getSeenUsers()

      // Фильтруем: убираем матчей и просмотренных
      const filtered = (suggestionsData.suggestions || []).filter(s => {
        const uid = s.profile.user_id
        return !matchedIds.has(uid) && !seenIds.has(uid)
      })

      setSuggestions(filtered)
      setCurrentIndex(0)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchSuggestions()
  }, [])

  useEffect(() => {
    if (myId) fetchMatches()
  }, [myId])

  // ─── Свайп влево (скип) ────────────────────────────────────────
  const handleSwipeLeft = async () => {
    const current = suggestions[currentIndex]
    if (!current || swipeAnim) return

    setSwipeAnim('left')

    try {
      await skipUser(current.profile.user_id)
      // ← Сохраняем в localStorage чтобы после обновления не показывать
      addSeenUser(current.profile.user_id)
    } catch (e) {}

    setTimeout(() => {
      setCurrentIndex(prev => prev + 1)
      setSwipeAnim(null)
    }, 350)
  }

  // ─── Свайп вправо (лайк) ──────────────────────────────────────
  const handleSwipeRight = async () => {
    const current = suggestions[currentIndex]
    if (!current || swipeAnim) return

    setSwipeAnim('right')

    try {
      const result = await likeUser(current.profile.user_id)
      // ← Сохраняем в localStorage
      addSeenUser(current.profile.user_id)

      if (result.is_match) {
        setTimeout(() => {
          setShowMatch(current.profile)
          fetchMatches()
        }, 400)
      }
    } catch (e) {
      if (e.response?.status !== 409) console.error(e)
    }

    setTimeout(() => {
      setCurrentIndex(prev => prev + 1)
      setSwipeAnim(null)
    }, 350)
  }

  // ─── Удалить матч ──────────────────────────────────────────────
  const handleDeleteMatch = async (matchId) => {
    try {
      await deleteMatch(matchId)
      setMatches(prev => prev.filter(m => m.id !== matchId))
    } catch (e) {}
  }

  // ─── Фильтры ───────────────────────────────────────────────────
  const applyFilters = () => {
    setAppliedFilters(filters)
    setShowFilters(false)
    fetchSuggestions(filters)
  }

  const resetFilters = () => {
    const reset = { sport: '', level: 'all', name: '', gender: 'all', minAge: '', maxAge: '' }
    setFilters(reset)
    setAppliedFilters(reset)
    setShowFilters(false)
    fetchSuggestions(reset)
  }

  // ─── Сброс просмотренных (кнопка Refresh) ─────────────────────
  const handleRefresh = () => {
    clearSeenUsers()
    fetchSuggestions()
  }

  // ─── Поиск ─────────────────────────────────────────────────────
  const handleSearch = async (query) => {
    setSearchQuery(query)
    if (query.length < 1) {
      setSearchResults([])
      return
    }
    setSearchLoading(true)
    try {
      const data = await searchUsers(query)
      setSearchResults(data.profiles || [])
    } catch (e) {
      console.error(e)
    } finally {
      setSearchLoading(false)
    }
  }

  const getInitials = (first, last) =>
    `${first?.[0] || ''}${last?.[0] || ''}`.toUpperCase()

  const current = suggestions[currentIndex]
  const next = suggestions[currentIndex + 1]
  const hasActiveFilters = appliedFilters.sport || appliedFilters.level !== 'all' || appliedFilters.name || appliedFilters.gender !== 'all' || appliedFilters.minAge || appliedFilters.maxAge

  return (
    <div className="min-h-screen flex flex-col relative" style={{ backgroundColor: 'var(--bg-primary)' }}>
      <SportBackground />
      <div className="relative z-10 flex flex-col flex-1">

        <Navbar activePage="home" />

        {/* Matches strip */}
        {matches.length > 0 && (
          <div className="px-5 py-3" style={{ borderBottom: '1px solid var(--border)', backgroundColor: 'var(--bg-secondary)' }}>
            <p style={{ color: 'var(--text-muted)' }} className="text-xs uppercase tracking-wider mb-2">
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
                      className="w-12 h-12 rounded-full border-2 border-[#E07B39] flex items-center justify-center"
                      style={{ backgroundColor: 'var(--accent-bg)' }}
                    >
                      {profile?.avatar_url ? (
                        <img src={profile.avatar_url} alt="avatar" className="w-full h-full object-cover rounded-full"/>
                      ) : (
                        <span className="text-[#E07B39] text-sm font-medium">
                          {profile ? getInitials(profile.first_name, profile.last_name) : '?'}
                        </span>
                      )}
                    </button>
                    <span style={{ color: 'var(--text-muted)' }} className="text-xs">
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
          <div
            className="flex items-center justify-between w-full max-w-xs mb-5 relative z-10"
            style={{ animation: 'fadeDown 0.4s ease both' }}
          >
            <p style={{ color: 'var(--text-muted)' }} className="text-xs uppercase tracking-wider">
              Partners
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowSearch(true)}
                className="flex items-center gap-1.5 text-xs px-3 h-7 rounded-full border transition-all hover:scale-105"
                style={{ borderColor: 'var(--border)', color: 'var(--text-muted)' }}
              >
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="11" cy="11" r="8"/>
                  <line x1="21" y1="21" x2="16.65" y2="16.65"/>
                </svg>
                Search
              </button>

              <button
                onClick={() => setShowFilters(true)}
                className="flex items-center gap-1.5 text-xs px-3 h-7 rounded-full border transition-all hover:scale-105"
                style={{
                  borderColor: hasActiveFilters ? '#E07B39' : 'var(--border)',
                  color: hasActiveFilters ? '#E07B39' : 'var(--text-muted)',
                }}
              >
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="4" y1="6" x2="20" y2="6"/>
                  <line x1="8" y1="12" x2="16" y2="12"/>
                  <line x1="12" y1="18" x2="12" y2="18" strokeLinecap="round"/>
                </svg>
                Filters{hasActiveFilters ? ' ·' : ''}
              </button>
            </div>
          </div>

          {loading ? (
            <div className="flex flex-col items-center gap-3">
              <div className="w-8 h-8 border-2 border-[#E07B39] border-t-transparent rounded-full animate-spin"></div>
              <p style={{ color: 'var(--text-muted)' }} className="text-sm">Finding partners...</p>
            </div>
          ) : !current ? (
            <div className="text-center relative z-10" style={{ animation: 'fadeUp 0.5s ease both' }}>
              <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4"
                style={{ backgroundColor: 'var(--bg-card)' }}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--text-dim)" strokeWidth="1.5">
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                  <circle cx="9" cy="7" r="4"/>
                  <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
                  <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
                </svg>
              </div>
              <p style={{ color: 'var(--text-primary)' }} className="text-lg font-medium mb-2">
                No more partners
              </p>
              <p style={{ color: 'var(--text-muted)' }} className="text-sm mb-4">
                You've seen everyone for now
              </p>
              {/* ← Кнопка Refresh сбрасывает просмотренных */}
              <button
                onClick={handleRefresh}
                className="text-[#E07B39] text-sm border border-[#E07B39]/30 px-4 h-9 rounded-lg hover:bg-[#E07B39]/10 transition-colors"
              >
                Show again
              </button>
            </div>
          ) : (
            <>
              {/* Card stack */}
              <div
                className="relative mb-6 z-10"
                style={{ width: '300px', height: '420px', animation: 'fadeUp 0.5s ease 0.1s both' }}
              >
                {next && (
                  <div
                    className="absolute inset-0 rounded-2xl"
                    style={{
                      backgroundColor: 'var(--bg-card)',
                      border: '1px solid var(--border)',
                      transform: 'scale(0.95) translateY(10px)',
                      zIndex: 0,
                    }}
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

              {/* Счётчик */}
              <p style={{ color: 'var(--text-dim)' }} className="text-xs mb-4 relative z-10">
                {currentIndex + 1} / {suggestions.length}
              </p>

              {/* Buttons */}
              <div className="flex items-center gap-5 relative z-10"
                style={{ animation: 'fadeUp 0.5s ease 0.2s both' }}>
                <button
                  onClick={handleSwipeLeft}
                  disabled={!!swipeAnim}
                  className="w-14 h-14 rounded-full flex items-center justify-center hover:border-red-500/50 hover:bg-red-500/10 hover:scale-110 transition-all disabled:opacity-50"
                  style={{
                    backgroundColor: 'var(--bg-card)',
                    border: '1.5px solid var(--border)',
                    boxShadow: '0 2px 8px var(--shadow)',
                  }}
                >
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#E05555" strokeWidth="2">
                    <line x1="18" y1="6" x2="6" y2="18"/>
                    <line x1="6" y1="6" x2="18" y2="18"/>
                  </svg>
                </button>

                <button
                  onClick={() => navigate(`/profile/${current.profile.user_id}`)}
                  className="w-11 h-11 rounded-full flex items-center justify-center hover:border-[#E07B39]/50 hover:scale-110 transition-all"
                  style={{
                    backgroundColor: 'var(--bg-card)',
                    border: '1.5px solid var(--border)',
                    boxShadow: '0 2px 8px var(--shadow)',
                  }}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="1.8">
                    <circle cx="11" cy="11" r="8"/>
                    <line x1="21" y1="21" x2="16.65" y2="16.65"/>
                  </svg>
                </button>

                <button
                  onClick={handleSwipeRight}
                  disabled={!!swipeAnim}
                  className="w-14 h-14 rounded-full flex items-center justify-center hover:border-green-500/50 hover:bg-green-500/10 hover:scale-110 transition-all disabled:opacity-50"
                  style={{
                    backgroundColor: 'var(--bg-card)',
                    border: '1.5px solid var(--border)',
                    boxShadow: '0 2px 8px var(--shadow)',
                  }}
                >
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#4CAF82" strokeWidth="2.5">
                    <polyline points="20 6 9 17 4 12"/>
                  </svg>
                </button>
              </div>
            </>
          )}
        </div>

        {/* Search modal */}
        {showSearch && (
          <div
            className="fixed inset-0 flex items-end justify-center z-50 anim-fade-in"
            style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
          >
            <div
              className="rounded-t-2xl w-full max-w-md p-6 anim-slide-up"
              style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border)' }}
            >
              <div className="flex items-center justify-between mb-4">
                <h2 style={{ color: 'var(--text-primary)' }} className="text-base font-medium">Search Partners</h2>
                <button
                  onClick={() => { setShowSearch(false); setSearchQuery(''); setSearchResults([]) }}
                  style={{ color: 'var(--text-muted)' }}
                  className="hover:text-[#E07B39] hover:rotate-90 transition-all duration-200"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <line x1="18" y1="6" x2="6" y2="18"/>
                    <line x1="6" y1="6" x2="18" y2="18"/>
                  </svg>
                </button>
              </div>

              <div
                className="rounded-lg px-4 h-11 flex items-center gap-3 mb-4"
                style={{ backgroundColor: 'var(--bg-input)', border: '1px solid var(--border)' }}
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="2">
                  <circle cx="11" cy="11" r="8"/>
                  <line x1="21" y1="21" x2="16.65" y2="16.65"/>
                </svg>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={e => handleSearch(e.target.value)}
                  placeholder="Search by name..."
                  autoFocus
                  className="flex-1 bg-transparent text-sm outline-none"
                  style={{ color: 'var(--text-primary)' }}
                />
                {searchQuery && (
                  <button onClick={() => { setSearchQuery(''); setSearchResults([]) }}
                    style={{ color: 'var(--text-dim)' }}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <line x1="18" y1="6" x2="6" y2="18"/>
                      <line x1="6" y1="6" x2="18" y2="18"/>
                    </svg>
                  </button>
                )}
              </div>

              <div className="max-h-64 overflow-y-auto flex flex-col gap-2">
                {searchLoading ? (
                  <div className="flex justify-center py-6">
                    <div className="w-6 h-6 border-2 border-[#E07B39] border-t-transparent rounded-full animate-spin"></div>
                  </div>
                ) : searchQuery.length > 0 && searchResults.length === 0 ? (
                  <div className="text-center py-6">
                    <p style={{ color: 'var(--text-muted)' }} className="text-sm">No users found</p>
                  </div>
                ) : searchQuery.length === 0 ? (
                  <div className="text-center py-6">
                    <p style={{ color: 'var(--text-dim)' }} className="text-xs">Type at least 1 character to search</p>
                  </div>
                ) : (
                  searchResults.map(profile => (
                    <button
                      key={profile.user_id}
                      onClick={() => {
                        navigate(`/profile/${profile.user_id}`)
                        setShowSearch(false)
                        setSearchQuery('')
                        setSearchResults([])
                      }}
                      className="flex items-center gap-3 p-3 rounded-xl transition-all text-left hover:scale-[1.01]"
                      style={{ backgroundColor: 'var(--bg-input)', border: '1px solid var(--border)' }}
                    >
                      <div
                        className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
                        style={{ backgroundColor: 'var(--accent-bg)', border: '1.5px solid #E07B39' }}
                      >
                        {profile.avatar_url ? (
                          <img src={profile.avatar_url} alt="" className="w-full h-full object-cover rounded-full"/>
                        ) : (
                          <span className="text-[#E07B39] text-sm font-medium">
                            {profile.first_name?.[0]}{profile.last_name?.[0]}
                          </span>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p style={{ color: 'var(--text-primary)' }} className="text-sm font-medium truncate">
                          {profile.first_name} {profile.last_name}
                        </p>
                        <p style={{ color: 'var(--text-muted)' }} className="text-xs mt-0.5">
                          {profile.city} · {profile.fitness_level}
                        </p>
                      </div>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--text-dim)" strokeWidth="2">
                        <path d="M9 18l6-6-6-6"/>
                      </svg>
                    </button>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* Filters modal */}
        {showFilters && (
          <div className="fixed inset-0 flex items-end justify-center z-50 anim-fade-in"
            style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
            <div
              className="rounded-t-2xl w-full max-w-md p-6 anim-slide-up max-h-[90vh] overflow-y-auto"
              style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border)' }}
            >
              <div className="flex items-center justify-between mb-6">
                <h2 style={{ color: 'var(--text-primary)' }} className="text-base font-medium">Filters</h2>
                <button onClick={() => setShowFilters(false)} style={{ color: 'var(--text-muted)' }}
                  className="hover:text-[#E07B39] hover:rotate-90 transition-all duration-200">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <line x1="18" y1="6" x2="6" y2="18"/>
                    <line x1="6" y1="6" x2="18" y2="18"/>
                  </svg>
                </button>
              </div>

              <div className="mb-5">
                <label style={{ color: 'var(--text-muted)' }} className="block text-xs uppercase tracking-wider mb-2">Name</label>
                <input type="text" value={filters.name}
                  onChange={e => setFilters({...filters, name: e.target.value})}
                  placeholder="Search by name..."
                  className="w-full rounded-lg px-4 h-10 text-sm outline-none"
                  style={{ backgroundColor: 'var(--bg-input)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}/>
              </div>

              <div className="mb-5">
                <label style={{ color: 'var(--text-muted)' }} className="block text-xs uppercase tracking-wider mb-2">Sport</label>
                <input type="text" value={filters.sport}
                  onChange={e => setFilters({...filters, sport: e.target.value})}
                  placeholder="tennis, running, football..."
                  className="w-full rounded-lg px-4 h-10 text-sm outline-none"
                  style={{ backgroundColor: 'var(--bg-input)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}/>
              </div>

              <div className="mb-5">
                <label style={{ color: 'var(--text-muted)' }} className="block text-xs uppercase tracking-wider mb-3">Gender</label>
                <div className="grid grid-cols-3 gap-2">
                  {['all', 'male', 'female'].map(g => (
                    <button key={g} onClick={() => setFilters({...filters, gender: g})}
                      className="h-9 rounded-lg text-xs font-medium capitalize transition-all hover:scale-105"
                      style={{
                        backgroundColor: filters.gender === g ? '#E07B39' : 'var(--bg-input)',
                        border: `1px solid ${filters.gender === g ? '#E07B39' : 'var(--border)'}`,
                        color: filters.gender === g ? 'white' : 'var(--text-muted)',
                      }}>
                      {g}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mb-5">
                <label style={{ color: 'var(--text-muted)' }} className="block text-xs uppercase tracking-wider mb-3">Fitness level</label>
                <div className="grid grid-cols-4 gap-2">
                  {LEVELS.map(level => (
                    <button key={level} onClick={() => setFilters({...filters, level})}
                      className="h-9 rounded-lg text-xs font-medium capitalize transition-all hover:scale-105"
                      style={{
                        backgroundColor: filters.level === level ? '#E07B39' : 'var(--bg-input)',
                        border: `1px solid ${filters.level === level ? '#E07B39' : 'var(--border)'}`,
                        color: filters.level === level ? 'white' : 'var(--text-muted)',
                      }}>
                      {level}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mb-6">
                <label style={{ color: 'var(--text-muted)' }} className="block text-xs uppercase tracking-wider mb-2">Age range</label>
                <div className="grid grid-cols-2 gap-3">
                  <input type="number" value={filters.minAge}
                    onChange={e => setFilters({...filters, minAge: e.target.value})}
                    placeholder="Min age" className="rounded-lg px-4 h-10 text-sm outline-none"
                    style={{ backgroundColor: 'var(--bg-input)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}/>
                  <input type="number" value={filters.maxAge}
                    onChange={e => setFilters({...filters, maxAge: e.target.value})}
                    placeholder="Max age" className="rounded-lg px-4 h-10 text-sm outline-none"
                    style={{ backgroundColor: 'var(--bg-input)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}/>
                </div>
              </div>

              <div className="flex gap-3">
                <button onClick={resetFilters} className="flex-1 h-10 text-sm rounded-lg transition-colors"
                  style={{ backgroundColor: 'transparent', border: '1px solid var(--border)', color: 'var(--text-muted)' }}>
                  Reset
                </button>
                <button onClick={applyFilters}
                  className="flex-1 h-10 text-white text-sm font-medium rounded-lg transition-colors"
                  style={{ background: 'linear-gradient(to right, #E07B39, #c96d2e)' }}>
                  Apply
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Match popup */}
        {showMatch && (
          <div className="fixed inset-0 flex items-center justify-center z-50 px-4 anim-fade-in"
            style={{ backgroundColor: 'rgba(0,0,0,0.7)' }}>
            <div className="rounded-2xl w-full max-w-xs p-6 text-center anim-scale-bounce"
              style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border)' }}>
              <div className="w-16 h-16 bg-[#E07B39]/10 rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="#E07B39" stroke="none">
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
                </svg>
              </div>
              <h2 style={{ color: 'var(--text-primary)' }} className="text-lg font-medium mb-1">It's a Match!</h2>
              <p style={{ color: 'var(--text-muted)' }} className="text-sm mb-6">
                You and <span style={{ color: 'var(--text-primary)' }}>{showMatch.first_name}</span> liked each other!
              </p>
              <div className="flex gap-3">
                <button onClick={() => setShowMatch(null)} className="flex-1 h-10 text-sm rounded-lg transition-colors"
                  style={{ backgroundColor: 'transparent', border: '1px solid var(--border)', color: 'var(--text-muted)' }}>
                  Keep swiping
                </button>
                <button
                  onClick={() => { setShowMatch(null); navigate(`/chat?userId=${showMatch.user_id}`) }}
                  className="flex-1 h-10 text-white text-sm font-medium rounded-lg transition-colors"
                  style={{ background: 'linear-gradient(to right, #E07B39, #c96d2e)' }}>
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
