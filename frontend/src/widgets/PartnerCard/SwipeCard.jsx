import { useRef, useState, useEffect } from 'react'

const SwipeCard = ({ profile, score, onSwipeLeft, onSwipeRight, onViewProfile }) => {
  const cardRef = useRef(null)
  const [dragging, setDragging] = useState(false)
  const [offsetX, setOffsetX] = useState(0)
  const startX = useRef(0)

  // Сбрасываем offsetX при смене профиля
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
    if (offsetX > 100) {
      onSwipeRight()
    } else if (offsetX < -100) {
      onSwipeLeft()
    } else {
      setOffsetX(0)
    }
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
    if (offsetX > 100) {
      onSwipeRight()
    } else if (offsetX < -100) {
      onSwipeLeft()
    } else {
      setOffsetX(0)
    }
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
      }}
      className="absolute inset-0 bg-[#1c1c1e] border border-[#2a2a2a] rounded-2xl overflow-hidden flex flex-col"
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

      {/* Avatar */}
      <div className="bg-[#252525] h-52 flex items-center justify-center relative">
        {profile.avatar_url ? (
          <img
            src={profile.avatar_url}
            alt="avatar"
            className="w-full h-full object-cover"
            draggable={false}
          />
        ) : (
          <div className="w-20 h-20 rounded-full border-2 border-[#E07B39] bg-[#2a1f18] flex items-center justify-center">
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
        <div className="absolute top-3 left-3 flex items-center gap-1.5 bg-black/40 border border-white/10 px-2 py-1 rounded-full">
          <div className="w-1.5 h-1.5 rounded-full bg-[#4CAF82]"></div>
          <span className="text-white/70 text-xs">Online</span>
        </div>

        {/* View profile button */}
        <button
          onClick={(e) => {
            e.stopPropagation()
            onViewProfile && onViewProfile()
          }}
          className="absolute bottom-3 right-3 bg-black/40 border border-white/10 text-white/70 text-xs px-3 py-1 rounded-md hover:bg-black/60 transition-colors"
        >
          View profile
        </button>
      </div>

      {/* Info */}
      <div className="p-4 flex flex-col gap-3">
        <div>
          <div className="flex items-baseline gap-2">
            <h3 className="text-white text-lg font-medium">
              {profile.first_name} {profile.last_name}
            </h3>
            <span className="text-[#666] text-sm">{profile.age}</span>
          </div>
          <div className="flex items-center gap-2 mt-1">
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#555" strokeWidth="2">
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
              <circle cx="12" cy="10" r="3"/>
            </svg>
            <span className="text-[#555] text-xs">{profile.city}</span>
            <span className="text-[#333]">·</span>
            <span className="text-[#555] text-xs capitalize">{profile.fitness_level}</span>
          </div>
        </div>

        {/* Sports */}
        <div className="flex flex-wrap gap-2">
          {getSports().map(sport => (
            <span
              key={sport}
              className="bg-[#252525] border border-[#333] text-[#aaa] text-xs px-3 py-1 rounded-full capitalize"
            >
              {sport}
            </span>
          ))}
        </div>

        {/* Days */}
        <div className="flex flex-wrap gap-2">
          {getDays().map(day => (
            <span
              key={day}
              className="text-[#555] text-xs capitalize"
            >
              {day}
            </span>
          ))}
        </div>

        {/* Bio */}
        {profile.bio && (
          <p className="text-[#555] text-xs leading-relaxed line-clamp-2">{profile.bio}</p>
        )}
      </div>
    </div>
  )
}

export default SwipeCard