import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTheme } from '../../shared/context/ThemeContext'
import { getMyProfile, uploadAvatar, updateProfile } from '../../features/profile/api/profileApi'
import { getMatches } from '../../features/matching/api/matchingApi'
import { getMyActivities } from '../../features/activities/api/activitiesApi'
import SportBackground from '../../shared/ui/SportBackground'
import Navbar from '../../widgets/Navbar/Navbar'

const SPORT_COLORS = {
  tennis:     { bg: 'var(--accent-bg)',      border: 'rgba(224,123,57,0.3)',  text: '#E07B39', dot: '#E07B39' },
  running:    { bg: 'var(--green-bg)',       border: 'rgba(76,175,130,0.3)', text: 'var(--green)', dot: 'var(--green)' },
  football:   { bg: 'rgba(34,102,187,0.1)', border: 'rgba(34,102,187,0.2)', text: 'var(--blue)', dot: 'var(--blue)' },
  basketball: { bg: 'var(--accent-bg)',      border: 'rgba(224,123,57,0.3)', text: '#E07B39', dot: '#E07B39' },
  swimming:   { bg: 'rgba(34,102,187,0.1)', border: 'rgba(34,102,187,0.2)', text: 'var(--blue)', dot: 'var(--blue)' },
  cycling:    { bg: 'var(--green-bg)',       border: 'rgba(76,175,130,0.3)', text: 'var(--green)', dot: 'var(--green)' },
  boxing:     { bg: 'rgba(204,51,51,0.1)',  border: 'rgba(204,51,51,0.2)',  text: 'var(--red)', dot: 'var(--red)' },
  volleyball: { bg: 'var(--accent-bg)',      border: 'rgba(224,123,57,0.3)', text: '#E07B39', dot: '#E07B39' },
}

const getDefaultColor = () => ({
  bg: 'var(--bg-hover)',
  border: 'var(--border)',
  text: 'var(--text-secondary)',
  dot: 'var(--text-secondary)',
})

const inputStyle = {
  width: '100%',
  backgroundColor: 'var(--bg-input)',
  border: '1px solid var(--border)',
  borderRadius: '8px',
  padding: '0 16px',
  height: '40px',
  color: 'var(--text-primary)',
  fontSize: '14px',
  outline: 'none',
}

const MyProfilePage = () => {
  const navigate = useNavigate()
  const { theme } = useTheme()
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [matchesCount, setMatchesCount] = useState(0)
  const [activitiesCount, setActivitiesCount] = useState(0)
  const [showEdit, setShowEdit] = useState(false)
  const [editForm, setEditForm] = useState({})
  const [saving, setSaving] = useState(false)
  const [visible, setVisible] = useState(false)
  const [uploadingAvatar, setUploadingAvatar] = useState(false)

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
          age: profileData.age || '',
          goal: profileData.goal || '',
        })
        setMatchesCount(matchesData.total || 0)
        setActivitiesCount(activitiesData.total || activitiesData.length || activitiesData.activities?.length || 0)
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
      await updateProfile(editForm)
      const updated = await getMyProfile()
      setProfile(updated)
      setShowEdit(false)
    } catch (err) {
      console.error(err)
      alert('Error saving profile')
    } finally {
      setSaving(false)
    }
  }

  const handleAvatarUpload = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    if (file.size > 5 * 1024 * 1024) {
      alert('File too large. Max 5MB.')
      return
    }
    setUploadingAvatar(true)
    try {
      const data = await uploadAvatar(file)
      setProfile(prev => ({ ...prev, avatar_url: data.avatar_url }))
    } catch (err) {
      console.error(err)
      alert('Error uploading avatar')
    } finally {
      setUploadingAvatar(false)
    }
  }

  const getInitials = (first, last) =>
    `${first?.[0] || ''}${last?.[0] || ''}`.toUpperCase()

  const getSports = () =>
    profile?.sports?.split(',').filter(Boolean) || []

  const getDays = () =>
    profile?.availability?.split(',').filter(Boolean) || []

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

  return (
    <div className="min-h-screen" style={{ backgroundColor: 'var(--bg-primary)' }}>
      <SportBackground />
      <div className="relative z-10">

        <Navbar activePage="profile" />

        <div className="max-w-2xl mx-auto pb-12">

          {/* Cover banner с аватаром */}
          <div className="relative mb-20">
            {/* Cover */}
            <div
              className="h-40 overflow-hidden rounded-b-2xl"
              style={{
                background: theme === 'light'
                  ? 'linear-gradient(135deg, #e8eaf5 0%, #dde0f0 50%, #e8f0e8 100%)'
                  : 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #1a1208 100%)'
              }}
            >
              <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} viewBox="0 0 600 160" preserveAspectRatio="xMidYMid slice">
                <g opacity="0.3" transform="translate(520,80)">
                  <circle cx="0" cy="0" r="50" fill="none" stroke="#E07B39" strokeWidth="2"/>
                  <line x1="-50" y1="0" x2="50" y2="0" stroke="#E07B39" strokeWidth="1.5"/>
                  <line x1="0" y1="-50" x2="0" y2="50" stroke="#E07B39" strokeWidth="1.5"/>
                </g>
              </svg>

              {/* Edit button */}
              <button
                onClick={() => setShowEdit(true)}
                className="absolute top-4 right-4 rounded-lg px-3 py-1.5 text-xs font-medium transition-all hover:scale-105 shadow-md"
                style={{
                  backgroundColor: theme === 'light' ? 'rgba(255,255,255,0.8)' : 'rgba(0,0,0,0.5)',
                  border: '1px solid var(--border)',
                  color: 'var(--text-primary)',
                }}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="inline mr-1.5"/>
                Edit
              </button>
            </div>

            {/* Avatar */}
            <div className="absolute -bottom-16 left-6">
              <label className="cursor-pointer group block">
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleAvatarUpload}
                />
                <div
                  className="rounded-full flex items-center justify-center relative group/avatar"
                  style={{
                    width: '120px',
                    height: '120px',
                    backgroundColor: 'var(--accent-bg)',
                    border: `4px solid var(--bg-primary)`,
                    boxShadow: '0 0 0 4px #E07B39, 0 8px 24px rgba(224,123,57,0.3)',
                    transition: 'transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)',
                    transform: visible ? 'scale(1)' : 'scale(0.3)',
                  }}
                >
                  {uploadingAvatar ? (
                    <div className="w-8 h-8 border-3 border-[#E07B39] border-t-transparent rounded-full animate-spin"></div>
                  ) : profile?.avatar_url ? (
                    <img src={profile.avatar_url} alt="avatar" className="w-full h-full object-cover rounded-full"/>
                  ) : (
                    <span className="text-[#E07B39] text-4xl font-bold">
                      {getInitials(profile?.first_name, profile?.last_name)}
                    </span>
                  )}
                  
                  {/* Hover overlay с иконкой камеры */}
                  <div className="absolute inset-0 rounded-full bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
                      <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/>
                      <circle cx="12" cy="13" r="4"/>
                    </svg>
                  </div>
                </div>
              </label>
            </div>
          </div>

          {/* Основной контент */}
          <div className="px-6">

            {/* Заголовок с инфо */}
            <div style={anim(0.1)} className="mb-6">
              <h1 style={{ color: 'var(--text-primary)' }} className="text-2xl font-bold mb-2">
                {profile?.first_name} {profile?.last_name}
              </h1>
              <div className="flex items-center gap-2 flex-wrap text-sm">
                <div className="flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full bg-[#4CAF82] animate-pulse"></div>
                  <span style={{ color: 'var(--text-secondary)' }}>Online now</span>
                </div>
                <span style={{ color: 'var(--border-light)' }}>·</span>
                <span style={{ color: 'var(--text-secondary)' }}>{profile?.city}</span>
                <span style={{ color: 'var(--border-light)' }}>·</span>
                <span style={{ color: 'var(--text-secondary)' }} className="capitalize">{profile?.fitness_level}</span>
              </div>
            </div>

            {/* Stats grid */}
            <div style={anim(0.15)} className="grid grid-cols-4 gap-2 mb-5">
              {[
                { label: 'Age', value: profile?.age || '—', icon: (color) => (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
                  </svg>
                ) },
                { label: 'Weight', value: profile?.weight ? `${profile.weight}kg` : '—', icon: (color) => (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2">
                    <circle cx="12" cy="5" r="3"/><path d="M6.5 8a3 3 0 0 0-3 3v6a3 3 0 0 0 3 3h11a3 3 0 0 0 3-3v-6a3 3 0 0 0-3-3"/><path d="M9 15v-2m6 2v-2"/>
                  </svg>
                ) },
                { label: 'Height', value: profile?.height ? `${profile.height}cm` : '—', icon: (color) => (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2">
                    <line x1="12" y1="2" x2="12" y2="22"/><polyline points="18 7 12 2 6 7"/><polyline points="6 17 12 22 18 17"/>
                  </svg>
                ) },
                { label: 'Level', value: profile?.fitness_level?.[0]?.toUpperCase() || '—', icon: (color) => (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2">
                    <circle cx="12" cy="12" r="1"/><path d="M12 1v6m0 6v4m8-9h-6m0 0h-6m-4 4h20m-4 4h-12"/>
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
                    {stat.icon('#E07B39')}
                  </div>
                  <p className="text-[#E07B39] text-base font-bold">{stat.value}</p>
                  <p style={{ color: 'var(--text-muted)' }} className="text-xs mt-1">{stat.label}</p>
                </div>
              ))}
            </div>

            {/* Stats cards */}
            <div style={anim(0.2)} className="grid grid-cols-2 gap-3 mb-5">
              <div
                className="rounded-xl p-4 flex items-center gap-4 hover:scale-[1.02] transition-transform shadow-sm"
                style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border)' }}
              >
                <div className="w-12 h-12 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: 'var(--accent-bg)' }}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#E07B39" strokeWidth="2">
                    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
                  </svg>
                </div>
                <div>
                  <p style={{ color: 'var(--text-primary)' }} className="text-xl font-bold">{matchesCount}</p>
                  <p style={{ color: 'var(--text-muted)' }} className="text-xs">Matches</p>
                </div>
              </div>

              <div
                className="rounded-xl p-4 flex items-center gap-4 hover:scale-[1.02] transition-transform shadow-sm"
                style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border)' }}
              >
                <div className="w-12 h-12 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: 'var(--green-bg)' }}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--green)" strokeWidth="2.5">
                    <rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
                  </svg>
                </div>
                <div>
                  <p style={{ color: 'var(--text-primary)' }} className="text-xl font-bold">{activitiesCount}</p>
                  <p style={{ color: 'var(--text-muted)' }} className="text-xs">Activities</p>
                </div>
              </div>
            </div>

            {/* Sports */}
            {getSports().length > 0 && (
              <div
                style={{ ...anim(0.25), backgroundColor: 'var(--bg-card)', border: '1px solid var(--border)' }}
                className="rounded-xl p-4 mb-3"
              >
                <div className="flex items-center gap-2 mb-3">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ color: 'var(--text-muted)' }}>
                    <circle cx="12" cy="12" r="10"/><circle cx="8" cy="14" r="2"/><path d="M12 6v2m0 4v2"/>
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
                style={{ ...anim(0.3), backgroundColor: 'var(--bg-card)', border: '1px solid var(--border)' }}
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
                        backgroundColor: 'var(--accent-bg)',
                        border: '1px solid #E07B39',
                        color: '#E07B39',
                      }}
                    >
                      {day.trim()}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Goal & Bio */}
            <div
              style={{ ...anim(0.35), backgroundColor: 'var(--bg-card)', border: '1px solid var(--border)' }}
              className="rounded-xl p-4"
            >
              {profile?.goal && (
                <>
                  <div className="flex items-center gap-2 mb-2">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ color: 'var(--text-muted)' }}>
                      <circle cx="12" cy="12" r="10"/><path d="M12 8v4m0 4h.01"/>
                    </svg>
                    <p style={{ color: 'var(--text-muted)' }} className="text-xs uppercase tracking-widest font-semibold">Goal</p>
                  </div>
                  <p style={{ color: 'var(--text-secondary)' }} className="text-sm mb-4">{profile.goal}</p>
                </>
              )}
              {profile?.bio && (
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
              {!profile?.goal && !profile?.bio && (
                <p style={{ color: 'var(--text-dim)' }} className="text-xs italic">No bio added yet</p>
              )}
            </div>

          </div>
        </div>

        {/* Edit Modal */}
        {showEdit && (
          <div className="fixed inset-0 flex items-center justify-center z-50 p-4 anim-fade-in" style={{ backgroundColor: 'rgba(0,0,0,0.7)' }}>
            <div
              className="rounded-2xl w-full max-w-md max-h-[90vh] overflow-y-auto anim-scale-in"
              style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border)' }}
            >
              <div className="sticky top-0 p-6 flex items-center justify-between border-b" style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-card)' }}>
                <h2 style={{ color: 'var(--text-primary)' }} className="text-lg font-bold">Edit Profile</h2>
                <button
                  onClick={() => setShowEdit(false)}
                  style={{ color: 'var(--text-muted)' }}
                  className="hover:text-[#E07B39] hover:rotate-90 transition-all duration-200"
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                  </svg>
                </button>
              </div>

              <div className="p-6 space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label style={{ color: 'var(--text-muted)' }} className="block text-xs uppercase tracking-wider font-semibold mb-2">First name</label>
                    <input
                      type="text"
                      value={editForm.first_name}
                      onChange={e => setEditForm({...editForm, first_name: e.target.value})}
                      style={inputStyle}
                    />
                  </div>
                  <div>
                    <label style={{ color: 'var(--text-muted)' }} className="block text-xs uppercase tracking-wider font-semibold mb-2">Last name</label>
                    <input
                      type="text"
                      value={editForm.last_name}
                      onChange={e => setEditForm({...editForm, last_name: e.target.value})}
                      style={inputStyle}
                    />
                  </div>
                </div>

                <div>
                  <label style={{ color: 'var(--text-muted)' }} className="block text-xs uppercase tracking-wider font-semibold mb-2">City</label>
                  <input type="text" value={editForm.city} onChange={e => setEditForm({...editForm, city: e.target.value})} style={inputStyle}/>
                </div>

                <div>
                  <label style={{ color: 'var(--text-muted)' }} className="block text-xs uppercase tracking-wider font-semibold mb-2">Age</label>
                  <input type="number" value={editForm.age} onChange={e => setEditForm({...editForm, age: e.target.value})} style={inputStyle}/>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label style={{ color: 'var(--text-muted)' }} className="block text-xs uppercase tracking-wider font-semibold mb-2">Weight (kg)</label>
                    <input type="number" value={editForm.weight} onChange={e => setEditForm({...editForm, weight: e.target.value})} style={inputStyle}/>
                  </div>
                  <div>
                    <label style={{ color: 'var(--text-muted)' }} className="block text-xs uppercase tracking-wider font-semibold mb-2">Height (cm)</label>
                    <input type="number" value={editForm.height} onChange={e => setEditForm({...editForm, height: e.target.value})} style={inputStyle}/>
                  </div>
                </div>

                <div>
                  <label style={{ color: 'var(--text-muted)' }} className="block text-xs uppercase tracking-wider font-semibold mb-2">Fitness level</label>
                  <select
                    value={editForm.fitness_level}
                    onChange={e => setEditForm({...editForm, fitness_level: e.target.value})}
                    style={inputStyle}
                  >
                    <option value="beginner">Beginner</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="advanced">Advanced</option>
                  </select>
                </div>

                <div>
                  <label style={{ color: 'var(--text-muted)' }} className="block text-xs uppercase tracking-wider font-semibold mb-2">Sports</label>
                  <input type="text" value={editForm.sports} onChange={e => setEditForm({...editForm, sports: e.target.value})} placeholder="tennis, running, football" style={inputStyle}/>
                </div>

                <div>
                  <label style={{ color: 'var(--text-muted)' }} className="block text-xs uppercase tracking-wider font-semibold mb-2">Availability</label>
                  <input type="text" value={editForm.availability} onChange={e => setEditForm({...editForm, availability: e.target.value})} placeholder="monday, wednesday, friday" style={inputStyle}/>
                </div>

                <div>
                  <label style={{ color: 'var(--text-muted)' }} className="block text-xs uppercase tracking-wider font-semibold mb-2">Goal</label>
                  <input type="text" value={editForm.goal} onChange={e => setEditForm({...editForm, goal: e.target.value})} style={inputStyle}/>
                </div>

                <div>
                  <label style={{ color: 'var(--text-muted)' }} className="block text-xs uppercase tracking-wider font-semibold mb-2">Bio</label>
                  <textarea
                    value={editForm.bio}
                    onChange={e => setEditForm({...editForm, bio: e.target.value})}
                    placeholder="Tell others about yourself..."
                    rows={4}
                    style={{
                      ...inputStyle,
                      height: 'auto',
                      padding: '12px 16px',
                      resize: 'none',
                    }}
                  />
                </div>

                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="w-full h-11 bg-[#E07B39] hover:bg-[#c96d2e] text-white text-sm font-bold rounded-lg transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 mt-6 shadow-md"
                >
                  {saving ? (
                    <span className="flex items-center justify-center gap-2">
                      <svg className="animate-spin" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                        <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
                      </svg>
                      Saving...
                    </span>
                  ) : 'Save changes'}
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  )
}

export default MyProfilePage