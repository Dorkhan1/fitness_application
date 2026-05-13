import { useRef, useState, useEffect } from 'react'
import { useTheme } from '../../shared/context/ThemeContext'

const SPORT_COLORS = {
  tennis:     { bg: 'var(--accent-bg)',              border: 'rgba(224,123,57,0.3)',  text: '#E07B39' },
  running:    { bg: 'var(--green-bg)',               border: 'rgba(76,175,130,0.3)', text: 'var(--green)' },
  football:   { bg: 'rgba(34,102,187,0.1)',          border: 'rgba(34,102,187,0.2)', text: 'var(--blue)' },
  basketball: { bg: 'var(--accent-bg)',              border: 'rgba(224,123,57,0.3)', text: '#E07B39' },
  swimming:   { bg: 'rgba(34,102,187,0.1)',          border: 'rgba(34,102,187,0.2)', text: 'var(--blue)' },
  cycling:    { bg: 'var(--green-bg)',               border: 'rgba(76,175,130,0.3)', text: 'var(--green)' },
  boxing:     { bg: 'rgba(204,51,51,0.1)',           border: 'rgba(204,51,51,0.2)',  text: 'var(--red)' },
  volleyball: { bg: 'var(--accent-bg)',              border: 'rgba(224,123,57,0.3)', text: '#E07B39' },
}

const getDefaultColor = () => ({
  bg: 'var(--bg-hover)',
  border: 'var(--border)',
  text: 'var(--text-secondary)',
})

const SwipeCard = ({ profile, score, onSwipeLeft, onSwipeRight, onViewProfile }) => {
  const { theme } = useTheme()
  const cardRef = useRef(null)
  const [dragging, setDragging] = useState(false)
  const [offsetX, setOffsetX] = useState(0)
  const startX = useRef(0)

  useEffect(() => {
    setOffsetX(0)
    setDragging(false)
  }, [profile.user_id])

  const getInitials = (first, last) =>
    `${first?.[0] || ''}${last?.[0] || ''}`.toUpperCase()

  const getSports = () =>
    profile.sports?.split(',').filter(Boolean) || []

  const getDays = () =>
    profile.availability?.split(',').filter(Boolean) || []

  const rotation = offsetX / 15
  const opacity = Math.max(0, 1 - Math.abs(offsetX) / 300)
  const likeOpacity = Math.min(1, offsetX / 80)
  const nopeOpacity = Math.min(1, -offsetX / 80)

  const onMouseDown = (e) => {
    setDragging(true)
    startX.current = e.clientX
  }

  const onMouseMove = (e) => {
    if (!dragging) return
    setOffsetX(e.clientX - startX.current)
  }

  const onMouseUp = () => {
    if (!dragging) return
    setDragging(false)
    if (offsetX > 100) onSwipeRight()
    else if (offsetX < -100) onSwipeLeft()
    else setOffsetX(0)
  }

  const onTouchStart = (e) => {
    startX.current = e.touches[0].clientX
    setDragging(true)
  }

  const onTouchMove = (e) => {
    if (!dragging) return
    setOffsetX(e.touches[0].clientX - startX.current)
  }

  const onTouchEnd = () => {
    setDragging(false)
    if (offsetX > 100) onSwipeRight()
    else if (offsetX < -100) onSwipeLeft()
    else setOffsetX(0)
  }

  return (
    <div
      ref={cardRef}
      onMouseDown={onMouseDown}
      onMouseMove={onMouseMove}
      onMouseUp={onMouseUp}
      onMouseLeave={onMouseUp}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
      style={{
        transform: `translateX(${offsetX}px) rotate(${rotation}deg)`,
        transition: dragging ? 'none' : 'transform 0.3s ease, opacity 0.3s ease',
        opacity,
        cursor: dragging ? 'grabbing' : 'grab',
        userSelect: 'none',
        willChange: 'transform',
        backgroundColor: 'var(--bg-card)',
        border: '1px solid var(--border)',
        boxShadow: '0 4px 20px var(--shadow)',
      }}
      className="absolute inset-0 rounded-2xl overflow-hidden flex flex-col"
    >
      {/* MATCH stamp */}
      <div
        style={{ opacity: likeOpacity }}
        className="absolute top-8 left-6 z-10 border-2 border-green-500 text-green-500 text-xl font-bold px-3 py-1 rounded-lg rotate-[-20deg]"
      >
        MATCH
      </div>

      {/* SKIP stamp */}
      <div
        style={{ opacity: nopeOpacity }}
        className="absolute top-8 right-6 z-10 border-2 border-red-500 text-red-500 text-xl font-bold px-3 py-1 rounded-lg rotate-20"
      >
        SKIP
      </div>

      {/* Avatar area */}
      <div
        className="h-52 flex items-center justify-center relative"
        style={{ backgroundColor: 'var(--bg-input)' }}
      >
        {profile.avatar_url ? (
          <img
            src={profile.avatar_url}
            alt="avatar"
            className="w-full h-full object-cover"
            draggable={false}
          />
        ) : (
          <div
            className="w-20 h-20 rounded-full border-2 border-[#E07B39] flex items-center justify-center"
            style={{ backgroundColor: 'var(--accent-bg)' }}
          >
            <span className="text-[#E07B39] text-2xl font-medium">
              {getInitials(profile.first_name, profile.last_name)}
            </span>
          </div>
        )}

        {/* Score badge */}
        <div className="absolute top-3 right-3 bg-[#E07B39] rounded-full px-3 py-1 flex items-center gap-1">
          <svg width="10" height="10" viewBox="0 0 24 24" fill="white">
            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
          </svg>
          <span className="text-white text-xs font-medium">{Math.round(score)}</span>
        </div>

        {/* Online indicator */}
        <div
          className="absolute top-3 left-3 flex items-center gap-1.5 px-2 py-1 rounded-full"
          style={{
            backgroundColor: theme === 'light' ? 'rgba(255,255,255,0.85)' : 'rgba(0,0,0,0.4)',
            border: theme === 'light' ? '1px solid var(--border)' : '1px solid rgba(255,255,255,0.1)',
          }}
        >
          <div className="w-1.5 h-1.5 rounded-full bg-[#4CAF82]"></div>
          <span
            className="text-xs"
            style={{ color: theme === 'light' ? 'var(--text-muted)' : 'rgba(255,255,255,0.7)' }}
          >
            Online
          </span>
        </div>

        {/* View profile button */}
        <button
          onClick={(e) => {
            e.stopPropagation()
            onViewProfile && onViewProfile()
          }}
          className="absolute bottom-3 right-3 text-xs px-3 py-1 rounded-md transition-colors"
          style={{
            backgroundColor: theme === 'light' ? 'rgba(255,255,255,0.85)' : 'rgba(0,0,0,0.4)',
            border: theme === 'light' ? '1px solid var(--border)' : '1px solid rgba(255,255,255,0.1)',
            color: theme === 'light' ? 'var(--text-muted)' : 'rgba(255,255,255,0.7)',
          }}
        >
          View profile
        </button>
      </div>

      {/* Info */}
      <div className="p-4 flex flex-col gap-3">
        <div>
          <div className="flex items-baseline gap-2">
            <h3 style={{ color: 'var(--text-primary)' }} className="text-lg font-medium">
              {profile.first_name} {profile.last_name}
            </h3>
            <span style={{ color: 'var(--text-muted)' }} className="text-sm">
              {profile.age}
            </span>
          </div>
          <div className="flex items-center gap-2 mt-1">
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="2">
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
              <circle cx="12" cy="10" r="3"/>
            </svg>
            <span style={{ color: 'var(--text-muted)' }} className="text-xs">{profile.city}</span>
            <span style={{ color: 'var(--border-light)' }}>·</span>
            <span style={{ color: 'var(--text-muted)' }} className="text-xs capitalize">
              {profile.fitness_level}
            </span>
          </div>
        </div>

        {/* Sports — цветные бейджи */}
        <div className="flex flex-wrap gap-2">
          {getSports().map(sport => {
            const color = SPORT_COLORS[sport.trim()] || getDefaultColor()
            return (
              <span
                key={sport}
                className="text-xs px-3 py-1 rounded-full capitalize font-medium"
                style={{
                  backgroundColor: color.bg,
                  border: `1px solid ${color.border}`,
                  color: color.text,
                }}
              >
                {sport.trim()}
              </span>
            )
          })}
        </div>

        {/* Days */}
        <div className="flex flex-wrap gap-2">
          {getDays().map(day => (
            <span
              key={day}
              className="text-xs capitalize px-2 py-0.5 rounded-full"
              style={{
                color: 'var(--text-muted)',
                backgroundColor: 'var(--bg-input)',
                border: '1px solid var(--border)',
              }}
            >
              {day.trim()}
            </span>
          ))}
        </div>

        {/* Bio */}
        {profile.bio && (
          <p style={{ color: 'var(--text-muted)' }} className="text-xs leading-relaxed line-clamp-2">
            {profile.bio}
          </p>
        )}
      </div>
    </div>
  )
}

export default SwipeCard