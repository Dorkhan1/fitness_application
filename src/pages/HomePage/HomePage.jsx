import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../shared/context/AuthContext'
import { getSuggestions } from '../../features/matching/api/matchingApi'
import SwipeCard from '../../widgets/PartnerCard/SwipeCard'

const HomePage = () => {
  const [suggestions, setSuggestions] = useState([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [loading, setLoading] = useState(true)
  const [swipeAnim, setSwipeAnim] = useState(null) // 'left' | 'right'
  const { logout } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    const fetchSuggestions = async () => {
      try {
        const data = await getSuggestions()
        setSuggestions(data.suggestions || [])
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    fetchSuggestions()
  }, [])

  const handleSwipeLeft = () => {
    setSwipeAnim('left')
    setTimeout(() => {
      setCurrentIndex(prev => prev + 1)
      setSwipeAnim(null)
    }, 350)
  }

  const handleSwipeRight = () => {
    setSwipeAnim('right')
    setTimeout(() => {
      setCurrentIndex(prev => prev + 1)
      setSwipeAnim(null)
    }, 350)
  }

  const current = suggestions[currentIndex]
  const next = suggestions[currentIndex + 1]

  return (
    <div className="min-h-screen bg-[#141414] flex flex-col">

      {/* Navbar */}
      <div className="bg-[#111] border-b border-[#222] px-6 h-14 flex items-center justify-between">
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
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
              <line x1="16" y1="2" x2="16" y2="6"/>
              <line x1="8" y1="2" x2="8" y2="6"/>
              <line x1="3" y1="10" x2="21" y2="10"/>
            </svg>
          </button>
          <button onClick={() => navigate('/chat')} className="text-[#555] hover:text-white transition-colors">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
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

      {/* Content */}
      <div className="flex-1 flex flex-col items-center justify-center px-4 py-8">
        <p className="text-[#555] text-xs uppercase tracking-wider mb-6">
          Partners near you · Astana
        </p>

        {loading ? (
          <div className="text-[#555] text-sm">Loading...</div>
        ) : !current ? (
          <div className="text-center">
            <p className="text-white text-lg font-medium mb-2">No more partners</p>
            <p className="text-[#555] text-sm">Check back later!</p>
          </div>
        ) : (
          <>
            {/* Card stack */}
            <div className="relative w-[320px] h-105 mb-8">

              {/* Next card (behind) */}
              {next && (
                <div className="absolute inset-0 bg-[#1c1c1e] border border-[#2a2a2a] rounded-2xl"
                  style={{ transform: 'scale(0.95) translateY(10px)', zIndex: 0 }}
                />
              )}

              {/* Current card */}
              {current && (
                <div
                  className="absolute inset-0"
                  style={{
                    zIndex: 1,
                    transform: swipeAnim === 'left'
                      ? 'translateX(-150%) rotate(-20deg)'
                      : swipeAnim === 'right'
                      ? 'translateX(150%) rotate(20deg)'
                      : 'none',
                    transition: swipeAnim ? 'transform 0.35s ease' : 'none',
                  }}
                >
                  <SwipeCard
                    profile={current.profile}
                    score={current.score}
                    onSwipeLeft={handleSwipeLeft}
                    onSwipeRight={handleSwipeRight}
                  />
                </div>
              )}
            </div>

            {/* Buttons */}
            <div className="flex items-center gap-6">
              <button
                onClick={handleSwipeLeft}
                className="w-14 h-14 rounded-full bg-[#1e1e1e] border border-[#333] flex items-center justify-center hover:border-red-500/50 transition-colors"
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#E05555" strokeWidth="2">
                  <line x1="18" y1="6" x2="6" y2="18"/>
                  <line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
              </button>

              <button
                onClick={() => navigate(`/profile/${current.profile.user_id}`)}
                className="w-12 h-12 rounded-full bg-[#1e1e1e] border border-[#333] flex items-center justify-center hover:border-[#E07B39]/50 transition-colors"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#888" strokeWidth="1.8">
                  <circle cx="11" cy="11" r="8"/>
                  <line x1="21" y1="21" x2="16.65" y2="16.65"/>
                </svg>
              </button>

              <button
                onClick={handleSwipeRight}
                className="w-14 h-14 rounded-full bg-[#1e1e1e] border border-[#333] flex items-center justify-center hover:border-green-500/50 transition-colors"
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#4CAF82" strokeWidth="2.5">
                  <polyline points="20 6 9 17 4 12"/>
                </svg>
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default HomePage