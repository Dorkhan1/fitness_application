import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  getActivities,
  getMyActivities,
  getJoinedActivities,
  createActivity,
  joinActivity,
  leaveActivity,
} from '../../features/activities/api/activitiesApi'
import SportBackground from '../../shared/ui/SportBackground'
import Navbar from '../../widgets/Navbar/Navbar'

const SPORT_COLORS = {
  tennis:     '#E07B39',
  running:    '#4CAF82',
  football:   '#378ADD',
  basketball: '#E07B39',
  swimming:   '#378ADD',
  cycling:    '#4CAF82',
  boxing:     '#E05555',
  volleyball: '#E07B39',
}

const formatDate = (dateStr) => {
  const date = new Date(dateStr)
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

const TABS = ['All', 'Created', 'Joined']

const inputStyle = {
  width: '100%',
  backgroundColor: 'var(--bg-hover)',
  border: '1px solid var(--border-light)',
  borderRadius: '8px',
  padding: '0 16px',
  height: '40px',
  color: 'var(--text-primary)',
  fontSize: '14px',
  outline: 'none',
  transition: 'border-color 0.2s ease',
}

const ActivitiesPage = () => {
  const navigate = useNavigate()
  const [activities, setActivities] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [joining, setJoining] = useState(null)
  const [error, setError] = useState('')
  const [activeTab, setActiveTab] = useState('All')
  const [myId, setMyId] = useState(null)
  const [visible, setVisible] = useState(false)

  const [form, setForm] = useState({
    sport: '',
    title: '',
    description: '',
    city: '',
    location: '',
    scheduled_at: '',
    max_players: 2,
  })

  // ─── Decode JWT ────────────────────────────────────────────
  useEffect(() => {
    // ← ИСПРАВЛЕНО: было 'token', должно быть 'access_token'
    const token = localStorage.getItem('access_token')
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]))
        setMyId(payload.user_id)
      } catch (e) {}
    }
  }, [])

  // ─── Загрузка активностей ──────────────────────────────────
  const fetchActivities = async (sport = '') => {
    setLoading(true)
    setVisible(false)
    try {
      let data
      if (activeTab === 'Created') {
        data = await getMyActivities()
        setActivities(data.activities || data || [])
      } else if (activeTab === 'Joined') {
        data = await getJoinedActivities()
        setActivities(data.activities || data || [])
      } else {
        data = await getActivities(sport ? { sport } : {})
        setActivities(data.activities || [])
      }
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
      setTimeout(() => setVisible(true), 50)
    }
  }

  useEffect(() => {
    if (myId) fetchActivities(search)
  }, [activeTab, myId]) // ← ИСПРАВЛЕНО: добавили myId чтобы загружать после того как ID готов

  const handleSearch = (e) => setSearch(e.target.value)
  const handleSearchSubmit = (e) => {
    e.preventDefault()
    fetchActivities(search)
  }

  // ─── Join активности ───────────────────────────────────────
  const handleJoin = async (activity) => {
    setJoining(activity.id)
    try {
      await joinActivity(activity.id)

      // ← ИСПРАВЛЕНО: Обновляем участников локально вместо удаления из списка
      // Добавляем себя в список участников
      setActivities(prev => prev.map(a => {
        if (a.id !== activity.id) return a
        const newParticipants = [...(a.participants || []), { id: myId }]
        const isFull = newParticipants.length >= a.max_players
        return {
          ...a,
          participants: newParticipants,
          status: isFull ? 'full' : 'open', // ← Обновляем статус если мест нет
        }
      }))
      setError('')
    } catch (err) {
      const status = err.response?.status
      if (status === 409) {
        setError('This activity is already full!')
      } else {
        setError(err.response?.data?.error || 'Error joining activity')
      }
      setTimeout(() => setError(''), 3000)
    } finally {
      setJoining(null)
    }
  }

  // ─── Leave активности ──────────────────────────────────────
  const handleLeave = async (activity) => {
    try {
      await leaveActivity(activity.id)

      // ← ИСПРАВЛЕНО: Убираем себя из участников локально
      setActivities(prev => prev.map(a => {
        if (a.id !== activity.id) return a
        const newParticipants = (a.participants || []).filter(p => p.id !== myId)
        return {
          ...a,
          participants: newParticipants,
          status: 'open', // ← После выхода место освободилось
        }
      }))
    } catch (err) {
      setError(err.response?.data?.error || 'Error leaving activity')
      setTimeout(() => setError(''), 3000)
    }
  }

  // ─── Создание активности ───────────────────────────────────
  const handleCreate = async (e) => {
    e.preventDefault()
    setError('')
    try {
      const newActivity = await createActivity({
        ...form,
        max_players: Number(form.max_players),
        scheduled_at: new Date(form.scheduled_at).toISOString(),
      })
      setShowModal(false)
      setForm({ sport: '', title: '', description: '', city: '', location: '', scheduled_at: '', max_players: 2 })
      
      // Если мы на вкладке Created или All — обновляем список
      fetchActivities()
    } catch (err) {
      setError(err.response?.data?.error || 'Error creating activity')
    }
  }

  // ─── Логика кнопки ─────────────────────────────────────────
  const getJoinButtonState = (activity) => {
    // Нет myId — не знаем кто пользователь
    if (!myId) return { label: 'Loading...', disabled: true, style: 'disabled' }

    // ← ИСПРАВЛЕНО: Сравниваем как строки т.к. UUID
    const isCreator = String(activity.creator_id) === String(myId)
    if (isCreator) return { label: 'Your activity', disabled: true, style: 'yours' }

    // ← ИСПРАВЛЕНО: Проверяем участников как строки
    const isJoined = activity.participants?.some(p => String(p.id) === String(myId))
    if (isJoined) return { label: 'Leave', disabled: false, style: 'leave' }

    if (activity.status === 'full') return { label: 'Activity full', disabled: true, style: 'full' }

    return { label: 'Join activity', disabled: false, style: 'join' }
  }

  const getStatusStyle = (status) => {
    if (status === 'open') return {
      backgroundColor: 'var(--green-bg)',
      color: 'var(--green)',
      border: '1px solid rgba(76,175,130,0.2)',
    }
    if (status === 'full') return {
      backgroundColor: 'rgba(204,51,51,0.1)',
      color: 'var(--red)',
      border: '1px solid rgba(204,51,51,0.2)',
    }
    return {
      backgroundColor: 'var(--bg-input)',
      color: 'var(--text-muted)',
      border: '1px solid var(--border)',
    }
  }

  const getJoinBtnStyle = (style) => {
    if (style === 'join') return {
      backgroundColor: 'transparent',
      border: '1px solid #E07B39',
      color: '#E07B39',
      cursor: 'pointer',
    }
    if (style === 'leave') return {
      backgroundColor: 'rgba(204,51,51,0.1)',
      border: '1px solid rgba(204,51,51,0.3)',
      color: 'var(--red)',
      cursor: 'pointer',
    }
    if (style === 'yours') return {
      backgroundColor: 'var(--accent-bg)',
      border: '1px solid rgba(224,123,57,0.3)',
      color: '#E07B39',
      cursor: 'default',
    }
    // full или disabled
    return {
      backgroundColor: 'var(--bg-input)',
      border: '1px solid var(--border)',
      color: 'var(--text-dim)',
      cursor: 'not-allowed',
    }
  }

  return (
    <div className="min-h-screen flex flex-col relative" style={{ backgroundColor: 'var(--bg-primary)' }}>
      <SportBackground />
      <div className="relative z-10 flex flex-col flex-1">

        <Navbar activePage="activities" />

        <div className="max-w-2xl mx-auto w-full px-4 py-8">

          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 style={{ color: 'var(--text-primary)' }} className="text-xl font-medium mb-1">Activities</h1>
              <p style={{ color: 'var(--text-muted)' }} className="text-sm">Find or create workout events</p>
            </div>
            <button
              onClick={() => setShowModal(true)}
              className="bg-[#E07B39] hover:bg-[#c96d2e] text-white text-sm font-medium px-4 h-9 rounded-lg flex items-center gap-2 transition-all hover:scale-105 active:scale-95"
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
                <line x1="12" y1="5" x2="12" y2="19"/>
                <line x1="5" y1="12" x2="19" y2="12"/>
              </svg>
              New
            </button>
          </div>

          {/* Tabs */}
          <div className="flex gap-1 mb-5 p-1 rounded-xl" style={{ backgroundColor: 'var(--bg-input)' }}>
            {TABS.map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className="flex-1 h-8 rounded-lg text-xs font-medium transition-all"
                style={{
                  backgroundColor: activeTab === tab ? '#E07B39' : 'transparent',
                  color: activeTab === tab ? 'white' : 'var(--text-muted)',
                  transform: activeTab === tab ? 'scale(1.02)' : 'scale(1)',
                }}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* Search */}
          {activeTab === 'All' && (
            <form onSubmit={handleSearchSubmit} className="mb-5">
              <div className="rounded-lg px-4 h-11 flex items-center gap-3"
                style={{ backgroundColor: 'var(--bg-input)', border: '1px solid var(--border)' }}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="2">
                  <circle cx="11" cy="11" r="8"/>
                  <line x1="21" y1="21" x2="16.65" y2="16.65"/>
                </svg>
                <input
                  type="text"
                  value={search}
                  onChange={handleSearch}
                  placeholder="Search by sport (tennis, running...)"
                  className="flex-1 bg-transparent text-sm outline-none"
                  style={{ color: 'var(--text-primary)' }}
                />
                {search && (
                  <button type="button" onClick={() => { setSearch(''); fetchActivities() }}
                    style={{ color: 'var(--text-dim)' }} className="hover:text-[#E07B39] transition-colors">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <line x1="18" y1="6" x2="6" y2="18"/>
                      <line x1="6" y1="6" x2="18" y2="18"/>
                    </svg>
                  </button>
                )}
              </div>
            </form>
          )}

          {/* Error */}
          {error && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm px-4 py-3 rounded-lg mb-4">
              {error}
            </div>
          )}

          {/* List */}
          {loading ? (
            <div className="flex flex-col items-center gap-3 py-12">
              <div className="w-8 h-8 border-2 border-[#E07B39] border-t-transparent rounded-full animate-spin"></div>
              <p style={{ color: 'var(--text-muted)' }} className="text-sm">Loading activities...</p>
            </div>
          ) : activities.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-4"
                style={{ backgroundColor: 'var(--bg-card)' }}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--text-dim)" strokeWidth="1.5">
                  <rect x="3" y="4" width="18" height="18" rx="2"/>
                  <line x1="16" y1="2" x2="16" y2="6"/>
                  <line x1="8" y1="2" x2="8" y2="6"/>
                  <line x1="3" y1="10" x2="21" y2="10"/>
                </svg>
              </div>
              <p style={{ color: 'var(--text-primary)' }} className="text-sm font-medium mb-2">
                {activeTab === 'Created' ? 'No activities created yet' :
                 activeTab === 'Joined' ? 'No activities joined yet' :
                 'No activities found'}
              </p>
              <p style={{ color: 'var(--text-muted)' }} className="text-xs">
                {activeTab === 'All' ? 'Be the first to create one!' : ''}
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {activities.map((activity, index) => {
                const joinState = getJoinButtonState(activity)
                // ← ИСПРАВЛЕНО: Считаем участников правильно
                const participants = activity.participants?.length || 0
                const maxPlayers = activity.max_players || 0
                const color = SPORT_COLORS[activity.sport?.toLowerCase()] || '#E07B39'
                const isMine = String(activity.creator_id) === String(myId)

                return (
                  <div
                    key={activity.id}
                    className="rounded-xl p-4"
                    style={{
                      backgroundColor: 'var(--bg-card)',
                      border: isMine
                        ? '1px solid rgba(224,123,57,0.4)' // ← Своя активность выделена
                        : '1px solid var(--border)',
                      opacity: visible ? 1 : 0,
                      transform: visible ? 'translateY(0)' : 'translateY(20px)',
                      transition: `opacity 0.4s ease ${index * 0.07}s, transform 0.4s ease ${index * 0.07}s`,
                    }}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                          style={{ backgroundColor: `${color}18` }}>
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8">
                            <path d="M13 10V3L4 14h7v7l9-11h-7z"/>
                          </svg>
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 style={{ color: 'var(--text-primary)' }} className="text-sm font-medium">
                              {activity.title}
                            </h3>
                            {/* ← ДОБАВЛЕНО: Бейдж "Yours" для своих активностей */}
                            {isMine && (
                              <span className="text-xs px-2 py-0.5 rounded-full font-medium"
                                style={{ backgroundColor: 'var(--accent-bg)', color: '#E07B39' }}>
                                Yours
                              </span>
                            )}
                          </div>
                          <p style={{ color: 'var(--text-muted)' }} className="text-xs mt-0.5 capitalize">
                            {activity.sport} · by {activity.creator?.email?.split('@')[0] || 'Unknown'}
                          </p>
                        </div>
                      </div>
                      <span className="text-xs px-3 py-1 rounded-full shrink-0" style={getStatusStyle(activity.status)}>
                        {activity.status}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-4 mb-4">
                      <div className="flex items-center gap-1.5">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="2">
                          <rect x="3" y="4" width="18" height="18" rx="2"/>
                          <line x1="16" y1="2" x2="16" y2="6"/>
                          <line x1="8" y1="2" x2="8" y2="6"/>
                          <line x1="3" y1="10" x2="21" y2="10"/>
                        </svg>
                        <span style={{ color: 'var(--text-muted)' }} className="text-xs">
                          {formatDate(activity.scheduled_at)}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="2">
                          <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                          <circle cx="12" cy="10" r="3"/>
                        </svg>
                        <span style={{ color: 'var(--text-muted)' }} className="text-xs">{activity.location}</span>
                      </div>

                      {/* ← ИСПРАВЛЕНО: Счётчик участников */}
                      <div className="flex items-center gap-1.5">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="2">
                          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                          <circle cx="9" cy="7" r="4"/>
                          <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
                        </svg>
                        <span
                          style={{
                            color: participants >= maxPlayers ? 'var(--red)' : 'var(--text-muted)',
                            fontWeight: participants >= maxPlayers ? '600' : '400',
                          }}
                          className="text-xs"
                        >
                          {participants}/{maxPlayers}
                          {participants >= maxPlayers && ' • Full'}
                        </span>
                      </div>
                    </div>

                    {activity.description && (
                      <p style={{ color: 'var(--text-muted)' }} className="text-xs mb-4 leading-relaxed">
                        {activity.description}
                      </p>
                    )}

                    <button
                      onClick={() => {
                        if (joinState.style === 'join') handleJoin(activity)
                        if (joinState.style === 'leave') handleLeave(activity)
                      }}
                      disabled={joinState.disabled || joining === activity.id}
                      className="w-full h-9 rounded-lg text-sm font-medium transition-all hover:opacity-90 disabled:opacity-60"
                      style={getJoinBtnStyle(joinState.style)}
                    >
                      {joining === activity.id ? (
                        <span className="flex items-center justify-center gap-2">
                          <svg className="animate-spin" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
                          </svg>
                          Joining...
                        </span>
                      ) : joinState.label}
                    </button>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Create Modal */}
        {showModal && (
          <div className="fixed inset-0 flex items-center justify-center z-50 px-4"
            style={{ backgroundColor: 'rgba(0,0,0,0.6)' }}>
            <div className="rounded-2xl w-full max-w-md max-h-[90vh] overflow-y-auto"
              style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border)' }}>
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 style={{ color: 'var(--text-primary)' }} className="text-lg font-medium">New Activity</h2>
                  <button onClick={() => setShowModal(false)} style={{ color: 'var(--text-muted)' }}
                    className="hover:text-[#E07B39] transition-all">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <line x1="18" y1="6" x2="6" y2="18"/>
                      <line x1="6" y1="6" x2="18" y2="18"/>
                    </svg>
                  </button>
                </div>

                <form onSubmit={handleCreate} className="space-y-4">
                  {[
                    { label: 'Sport', field: 'sport', placeholder: 'tennis, running...', type: 'text', required: true },
                    { label: 'Title', field: 'title', placeholder: 'Tennis match at Central Park', type: 'text', required: true },
                    { label: 'Location', field: 'location', placeholder: 'Central Park Court 3', type: 'text', required: true },
                  ].map(({ label, field, placeholder, type, required }) => (
                    <div key={field}>
                      <label style={{ color: 'var(--text-muted)' }} className="block text-xs uppercase tracking-wider mb-2">{label}</label>
                      <input
                        type={type}
                        value={form[field]}
                        onChange={e => setForm({ ...form, [field]: e.target.value })}
                        placeholder={placeholder}
                        required={required}
                        style={inputStyle}
                        onFocus={e => e.target.style.borderColor = 'rgba(224,123,57,0.5)'}
                        onBlur={e => e.target.style.borderColor = 'var(--border-light)'}
                      />
                    </div>
                  ))}

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label style={{ color: 'var(--text-muted)' }} className="block text-xs uppercase tracking-wider mb-2">City</label>
                      <input type="text" value={form.city} onChange={e => setForm({ ...form, city: e.target.value })}
                        placeholder="Astana" required style={inputStyle}
                        onFocus={e => e.target.style.borderColor = 'rgba(224,123,57,0.5)'}
                        onBlur={e => e.target.style.borderColor = 'var(--border-light)'}/>
                    </div>
                    <div>
                      <label style={{ color: 'var(--text-muted)' }} className="block text-xs uppercase tracking-wider mb-2">Max players</label>
                      <input type="number" value={form.max_players}
                        onChange={e => setForm({ ...form, max_players: e.target.value })}
                        min="2" max="20" required style={inputStyle}
                        onFocus={e => e.target.style.borderColor = 'rgba(224,123,57,0.5)'}
                        onBlur={e => e.target.style.borderColor = 'var(--border-light)'}/>
                    </div>
                  </div>

                  <div>
                    <label style={{ color: 'var(--text-muted)' }} className="block text-xs uppercase tracking-wider mb-2">Date & Time</label>
                    <input type="datetime-local" value={form.scheduled_at}
                      onChange={e => setForm({ ...form, scheduled_at: e.target.value })}
                      required style={inputStyle}
                      onFocus={e => e.target.style.borderColor = 'rgba(224,123,57,0.5)'}
                      onBlur={e => e.target.style.borderColor = 'var(--border-light)'}/>
                  </div>

                  <div>
                    <label style={{ color: 'var(--text-muted)' }} className="block text-xs uppercase tracking-wider mb-2">Description</label>
                    <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })}
                      placeholder="Looking for intermediate player..." rows={3}
                      style={{ ...inputStyle, height: 'auto', padding: '12px 16px', resize: 'none' }}
                      onFocus={e => e.target.style.borderColor = 'rgba(224,123,57,0.5)'}
                      onBlur={e => e.target.style.borderColor = 'var(--border-light)'}/>
                  </div>

                  <button type="submit"
                    className="w-full h-10 text-white text-sm font-medium rounded-lg transition-all hover:scale-[1.02] active:scale-[0.98]"
                    style={{ background: 'linear-gradient(to right, #E07B39, #c96d2e)' }}>
                    Create activity
                  </button>
                </form>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  )
}

export default ActivitiesPage