import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { getMyProfile } from '../../features/profile/api/profileApi'
import { getMatches } from '../../features/matching/api/matchingApi'
import { getMyActivities } from '../../features/activities/api/activitiesApi'
import SportBackground from '../../shared/ui/SportBackground'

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

const MyProfilePage = () => {
  const navigate = useNavigate()
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [matchesCount, setMatchesCount] = useState(0)
  const [activitiesCount, setActivitiesCount] = useState(0)
  const [showEdit, setShowEdit] = useState(false)
  const [editForm, setEditForm] = useState({})
  const [saving, setSaving] = useState(false)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [profileData, matchesData, activitiesData] = await Promise.all([
          getMyProfile(),
          getMatches(),
          getMyActivities(),
        ])
        setProfile(profileData)
        setEditForm({
          first_name: profileData.first_name || '',
          last_name: profileData.last_name || '',
          city: profileData.city || '',
          bio: profileData.bio || '',
          fitness_level: profileData.fitness_level || 'beginner',
          sports: profileData.sports || '',
          availability: profileData.availability || '',
          weight: profileData.weight || '',
          height: profileData.height || '',
          goal: profileData.goal || '',
        })
        setMatchesCount(matchesData.total || 0)
        setActivitiesCount(activitiesData.length || activitiesData.activities?.length || 0)
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
        setTimeout(() => setVisible(true), 50)
      }
    }
    fetchAll()
  }, [])

  const handleSave = async () => {
    setSaving(true)
    try {
      const { updateProfile } = await import('../../features/profile/api/profileApi')
      await updateProfile(editForm)
      const updated = await getMyProfile()
      setProfile(updated)
      setShowEdit(false)
    } catch (err) {
      console.error(err)
    } finally {
      setSaving(false)
    }
  }

  const getInitials = (first, last) =>
    `${first?.[0] || ''}${last?.[0] || ''}`.toUpperCase()

  const getSports = () =>
    profile?.sports?.split(',').filter(Boolean) || []

  const getDays = () =>
    profile?.availability?.split(',').filter(Boolean) || []

  if (loading) {
    return (
      <div className="min-h-screen bg-[#141414] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#E07B39] border-t-transparent rounded-full animate-spin"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#141414] relative">
      <SportBackground />
      <div className="relative z-10">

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
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate(-1)}
              className="text-[#555] hover:text-white transition-colors"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M19 12H5M12 5l-7 7 7 7"/>
              </svg>
            </button>
          </div>
        </div>

        <div className="max-w-lg mx-auto pb-12">

          {/* Cover banner */}
          <div
            className="relative h-36 overflow-hidden"
            style={{ background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #1a1208 100%)' }}
          >
            <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} viewBox="0 0 600 144" preserveAspectRatio="xMidYMid slice">
              <g opacity="0.3" transform="translate(520,72)">
                <circle cx="0" cy="0" r="50" fill="none" stroke="#E07B39" strokeWidth="2"/>
                <line x1="-50" y1="0" x2="50" y2="0" stroke="#E07B39" strokeWidth="1.5"/>
                <line x1="0" y1="-50" x2="0" y2="50" stroke="#E07B39" strokeWidth="1.5"/>
                <path d="M-50,0 Q-30,-35 0,-50" fill="none" stroke="#E07B39" strokeWidth="1.5"/>
                <path d="M-50,0 Q-30,35 0,50" fill="none" stroke="#E07B39" strokeWidth="1.5"/>
                <path d="M50,0 Q30,-35 0,-50" fill="none" stroke="#E07B39" strokeWidth="1.5"/>
                <path d="M50,0 Q30,35 0,50" fill="none" stroke="#E07B39" strokeWidth="1.5"/>
              </g>
              <g opacity="0.25" transform="translate(80,72)">
                <circle cx="0" cy="0" r="45" fill="none" stroke="#E07B39" strokeWidth="2"/>
                <path d="M-45,0 Q-22,-32 0,-45 Q22,-32 45,0" fill="none" stroke="#E07B39" strokeWidth="2"/>
                <path d="M-45,0 Q-22,32 0,45 Q22,32 45,0" fill="none" stroke="#E07B39" strokeWidth="2"/>
              </g>
              <g opacity="0.2" transform="translate(300,30)">
                <rect x="-40" y="-8" width="80" height="16" rx="4" fill="none" stroke="#fff" strokeWidth="1.5"/>
                <rect x="-54" y="-18" width="18" height="36" rx="5" fill="none" stroke="#fff" strokeWidth="1.5"/>
                <rect x="36" y="-18" width="18" height="36" rx="5" fill="none" stroke="#fff" strokeWidth="1.5"/>
              </g>
              <line x1="0" y1="0" x2="600" y2="144" stroke="#E07B39" strokeWidth="0.5" opacity="0.2"/>
            </svg>

            {/* Edit button */}
            <button
              onClick={() => setShowEdit(true)}
              className="absolute top-3 right-3 bg-black/40 border border-white/20 rounded-lg px-3 py-1.5 text-white/70 text-xs hover:bg-black/60 transition-colors"
            >
              Edit profile
            </button>

            {/* Avatar */}
            <div
              className="absolute -bottom-9 left-6 w-18 h-18 rounded-full bg-[#2a1f18] flex items-center justify-center"
              style={{
                width: '72px',
                height: '72px',
                border: '3px solid #141414',
                boxShadow: '0 0 0 3px #E07B39',
                transition: 'transform 0.4s ease',
                transform: visible ? 'scale(1)' : 'scale(0.5)',
              }}
            >
              {profile?.avatar_url ? (
                <img src={profile.avatar_url} alt="avatar" className="w-full h-full object-cover rounded-full"/>
              ) : (
                <span className="text-[#E07B39] text-2xl font-medium">
                  {getInitials(profile?.first_name, profile?.last_name)}
                </span>
              )}
            </div>
          </div>

          {/* Content */}
          <div className="px-6 pt-12">

            {/* Name */}
            <div
              style={{
                transition: 'all 0.5s ease 0.1s',
                opacity: visible ? 1 : 0,
                transform: visible ? 'translateY(0)' : 'translateY(20px)',
              }}
              className="mb-4"
            >
              <h1 className="text-white text-xl font-medium mb-1">
                {profile?.first_name} {profile?.last_name}
              </h1>
              <div className="flex items-center gap-2 flex-wrap">
                <div className="w-1.5 h-1.5 rounded-full bg-[#4CAF82]"></div>
                <span className="text-[#4CAF82] text-xs">Online</span>
                <span className="text-[#333]">·</span>
                <span className="text-[#555] text-xs">{profile?.city}</span>
                <span className="text-[#333]">·</span>
                <span className="text-[#555] text-xs capitalize">{profile?.fitness_level}</span>
                <span className="text-[#333]">·</span>
                <span className="text-[#555] text-xs capitalize">{profile?.gender}</span>
              </div>
            </div>

            {/* Body stats */}
            <div
              style={{
                transition: 'all 0.5s ease 0.2s',
                opacity: visible ? 1 : 0,
                transform: visible ? 'translateY(0)' : 'translateY(20px)',
              }}
              className="grid grid-cols-4 gap-2 mb-3"
            >
              {[
                { label: 'Age', value: profile?.age },
                { label: 'kg', value: profile?.weight },
                { label: 'cm', value: profile?.height },
                { label: 'Gender', value: profile?.gender?.[0]?.toUpperCase() },
              ].map(stat => (
                <div key={stat.label} className="bg-[#1c1c1e] border border-[#2a2a2a] rounded-xl p-3 text-center">
                  <p className="text-[#E07B39] text-lg font-medium">{stat.value || '—'}</p>
                  <p className="text-[#555] text-xs mt-1">{stat.label}</p>
                </div>
              ))}
            </div>

            {/* Activity stats */}
            <div
              style={{
                transition: 'all 0.5s ease 0.25s',
                opacity: visible ? 1 : 0,
                transform: visible ? 'translateY(0)' : 'translateY(20px)',
              }}
              className="grid grid-cols-2 gap-2 mb-3"
            >
              <div className="bg-[#1c1c1e] border border-[#2a2a2a] rounded-xl p-3 flex items-center gap-3">
                <div className="w-9 h-9 bg-[#2a1f18] rounded-lg flex items-center justify-center shrink-0">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="#E07B39" stroke="none">
                    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
                  </svg>
                </div>
                <div>
                  <p className="text-white text-lg font-medium">{matchesCount}</p>
                  <p className="text-[#555] text-xs">Matches</p>
                </div>
              </div>
              <div className="bg-[#1c1c1e] border border-[#2a2a2a] rounded-xl p-3 flex items-center gap-3">
                <div className="w-9 h-9 bg-[#1a2420] rounded-lg flex items-center justify-center shrink-0">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#4CAF82" strokeWidth="2">
                    <rect x="3" y="4" width="18" height="18" rx="2"/>
                    <line x1="16" y1="2" x2="16" y2="6"/>
                    <line x1="8" y1="2" x2="8" y2="6"/>
                    <line x1="3" y1="10" x2="21" y2="10"/>
                  </svg>
                </div>
                <div>
                  <p className="text-white text-lg font-medium">{activitiesCount}</p>
                  <p className="text-[#555] text-xs">Activities</p>
                </div>
              </div>
            </div>

            {/* Sports */}
            <div
              style={{
                transition: 'all 0.5s ease 0.3s',
                opacity: visible ? 1 : 0,
                transform: visible ? 'translateY(0)' : 'translateY(20px)',
              }}
              className="bg-[#1c1c1e] border border-[#2a2a2a] rounded-xl p-4 mb-3"
            >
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

            {/* Availability */}
            <div
              style={{
                transition: 'all 0.5s ease 0.35s',
                opacity: visible ? 1 : 0,
                transform: visible ? 'translateY(0)' : 'translateY(20px)',
              }}
              className="bg-[#1c1c1e] border border-[#2a2a2a] rounded-xl p-4 mb-3"
            >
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

            {/* Goal & Bio */}
            <div
              style={{
                transition: 'all 0.5s ease 0.4s',
                opacity: visible ? 1 : 0,
                transform: visible ? 'translateY(0)' : 'translateY(20px)',
              }}
              className="bg-[#1c1c1e] border border-[#2a2a2a] rounded-xl p-4"
            >
              {profile?.goal && (
                <>
                  <p className="text-[#555] text-xs uppercase tracking-wider mb-2">Goal</p>
                  <p className="text-[#aaa] text-sm mb-4">{profile.goal}</p>
                </>
              )}
              {profile?.bio && (
                <>
                  <p className="text-[#555] text-xs uppercase tracking-wider mb-2">Bio</p>
                  <p className="text-[#aaa] text-sm leading-relaxed">{profile.bio}</p>
                </>
              )}
            </div>

          </div>
        </div>

        {/* Edit Modal */}
        {showEdit && (
          <div className="fixed inset-0 bg-black/80 flex items-end justify-center z-50">
            <div className="bg-[#1c1c1e] border border-[#2a2a2a] rounded-t-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-white text-lg font-medium">Edit Profile</h2>
                  <button onClick={() => setShowEdit(false)} className="text-[#555] hover:text-white transition-colors">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <line x1="18" y1="6" x2="6" y2="18"/>
                      <line x1="6" y1="6" x2="18" y2="18"/>
                    </svg>
                  </button>
                </div>

                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[#888] text-xs uppercase tracking-wider mb-2">First name</label>
                      <input
                        type="text"
                        value={editForm.first_name}
                        onChange={e => setEditForm({...editForm, first_name: e.target.value})}
                        className="w-full bg-[#252525] border border-[#333] rounded-lg px-4 h-10 text-white text-sm outline-none focus:border-[#E07B39]/50 transition-colors"
                      />
                    </div>
                    <div>
                      <label className="block text-[#888] text-xs uppercase tracking-wider mb-2">Last name</label>
                      <input
                        type="text"
                        value={editForm.last_name}
                        onChange={e => setEditForm({...editForm, last_name: e.target.value})}
                        className="w-full bg-[#252525] border border-[#333] rounded-lg px-4 h-10 text-white text-sm outline-none focus:border-[#E07B39]/50 transition-colors"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[#888] text-xs uppercase tracking-wider mb-2">City</label>
                    <input
                      type="text"
                      value={editForm.city}
                      onChange={e => setEditForm({...editForm, city: e.target.value})}
                      className="w-full bg-[#252525] border border-[#333] rounded-lg px-4 h-10 text-white text-sm outline-none focus:border-[#E07B39]/50 transition-colors"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[#888] text-xs uppercase tracking-wider mb-2">Weight (kg)</label>
                      <input
                        type="number"
                        value={editForm.weight}
                        onChange={e => setEditForm({...editForm, weight: e.target.value})}
                        className="w-full bg-[#252525] border border-[#333] rounded-lg px-4 h-10 text-white text-sm outline-none focus:border-[#E07B39]/50 transition-colors"
                      />
                    </div>
                    <div>
                      <label className="block text-[#888] text-xs uppercase tracking-wider mb-2">Height (cm)</label>
                      <input
                        type="number"
                        value={editForm.height}
                        onChange={e => setEditForm({...editForm, height: e.target.value})}
                        className="w-full bg-[#252525] border border-[#333] rounded-lg px-4 h-10 text-white text-sm outline-none focus:border-[#E07B39]/50 transition-colors"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[#888] text-xs uppercase tracking-wider mb-2">Fitness level</label>
                    <select
                      value={editForm.fitness_level}
                      onChange={e => setEditForm({...editForm, fitness_level: e.target.value})}
                      className="w-full bg-[#252525] border border-[#333] rounded-lg px-4 h-10 text-white text-sm outline-none focus:border-[#E07B39]/50 transition-colors"
                    >
                      <option value="beginner">Beginner</option>
                      <option value="intermediate">Intermediate</option>
                      <option value="advanced">Advanced</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[#888] text-xs uppercase tracking-wider mb-2">Sports (comma separated)</label>
                    <input
                      type="text"
                      value={editForm.sports}
                      onChange={e => setEditForm({...editForm, sports: e.target.value})}
                      placeholder="tennis,running,football"
                      className="w-full bg-[#252525] border border-[#333] rounded-lg px-4 h-10 text-white text-sm outline-none focus:border-[#E07B39]/50 transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-[#888] text-xs uppercase tracking-wider mb-2">Availability (comma separated)</label>
                    <input
                      type="text"
                      value={editForm.availability}
                      onChange={e => setEditForm({...editForm, availability: e.target.value})}
                      placeholder="monday,wednesday,friday"
                      className="w-full bg-[#252525] border border-[#333] rounded-lg px-4 h-10 text-white text-sm outline-none focus:border-[#E07B39]/50 transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-[#888] text-xs uppercase tracking-wider mb-2">Goal</label>
                    <input
                      type="text"
                      value={editForm.goal}
                      onChange={e => setEditForm({...editForm, goal: e.target.value})}
                      className="w-full bg-[#252525] border border-[#333] rounded-lg px-4 h-10 text-white text-sm outline-none focus:border-[#E07B39]/50 transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-[#888] text-xs uppercase tracking-wider mb-2">Bio</label>
                    <textarea
                      value={editForm.bio}
                      onChange={e => setEditForm({...editForm, bio: e.target.value})}
                      rows={3}
                      className="w-full bg-[#252525] border border-[#333] rounded-lg px-4 py-3 text-white text-sm outline-none focus:border-[#E07B39]/50 transition-colors resize-none"
                    />
                  </div>

                  <button
                    onClick={handleSave}
                    disabled={saving}
                    className="w-full h-10 bg-[#E07B39] hover:bg-[#c96d2e] text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50"
                  >
                    {saving ? 'Saving...' : 'Save changes'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  )
}

export default MyProfilePage