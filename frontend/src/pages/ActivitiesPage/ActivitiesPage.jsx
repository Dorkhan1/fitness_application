import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  getActivities,
  getMyActivities,
  getJoinedActivities,
  createActivity,
  joinActivity
} from '../../features/activities/api/activitiesApi'
import SportBackground from '../../shared/ui/SportBackground'
import Navbar from '../../widgets/Navbar/Navbar'

const SPORT_COLORS = {
  tennis: '#E07B39',
  running: '#4CAF82',
  football: '#378ADD',
  basketball: '#E07B39',
  swimming: '#378ADD',
  cycling: '#4CAF82',
  boxing: '#E05555',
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

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]))
        setMyId(payload.user_id)
      } catch (e) {}
    }
  }, [])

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
    fetchActivities(search)
  }, [activeTab])

  const handleSearch = (e) => setSearch(e.target.value)

  const handleSearchSubmit = (e) => {
    e.preventDefault()
    fetchActivities(search)
  }

  const handleJoin = async (id) => {
    setJoining(id)
    try {
      await joinActivity(id)
      setActivities(prev => prev.filter(a => a.id !== id))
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

  const handleCreate = async (e) => {
    e.preventDefault()
    setError('')
    try {
      await createActivity({
        ...form,
        max_players: Number(form.max_players),
        scheduled_at: new Date(form.scheduled_at).toISOString(),
      })
      setShowModal(false)
      setForm({ sport: '', title: '', description: '', city: '', location: '', scheduled_at: '', max_players: 2 })
      fetchActivities()
    } catch (err) {
      setError(err.response?.data?.error || 'Error creating activity')
    }
  }

  const getJoinButtonState = (activity) => {
    if (!myId) return { label: 'Join activity', disabled: false, style: 'border' }
    if (activity.creator_id === myId) return { label: 'Your activity', disabled: true, style: 'yours' }
    const isJoined = activity.participants?.some(p => p.id === myId)
    if (isJoined) return { label: 'You joined', disabled: true, style: 'joined' }
    if (activity.status === 'full') return { label: 'Activity full', disabled: true, style: 'full' }
    return { label: 'Join activity', disabled: false, style: 'border' }
  }

  const getStatusColor = (status) => {
    if (status === 'open') return { bg: 'bg-[#1a2a1f]', text: 'text-[#4CAF82]', border: 'border-[#4CAF82]/20' }
    if (status === 'full') return { bg: 'bg-[#2a1a1a]', text: 'text-[#E05555]', border: 'border-[#E05555]/20' }
    return { bg: 'bg-[#1e1e1e]', text: 'text-[#555]', border: 'border-[#333]' }
  }

  return (
    <div className="min-h-screen bg-[#141414] flex flex-col relative">
      <SportBackground />
      <div className="relative z-10 flex flex-col flex-1">

        <Navbar activePage="activities" />

        <div className="max-w-2xl mx-auto w-full px-4 py-8">

          {/* Header */}
          <div className="flex items-center justify-between mb-6 anim-fade-down">
            <div>
              <h1 className="text-white text-xl font-medium mb-1">Activities</h1>
              <p className="text-[#555] text-sm">Find or create workout events</p>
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
          <div className="flex gap-1 mb-5 bg-[#1a1a1a] p-1 rounded-xl anim-fade-up delay-1">
            {TABS.map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`flex-1 h-8 rounded-lg text-xs font-medium transition-all ${
                  activeTab === tab
                    ? 'bg-[#E07B39] text-white scale-[1.02]'
                    : 'text-[#555] hover:text-white'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* Search */}
          {activeTab === 'All' && (
            <form onSubmit={handleSearchSubmit} className="mb-5 anim-fade-up delay-2">
              <div className="bg-[#1e1e1e] border border-[#2a2a2a] rounded-lg px-4 h-11 flex items-center gap-3 focus-within:border-[#E07B39]/50 transition-colors">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#555" strokeWidth="2">
                  <circle cx="11" cy="11" r="8"/>
                  <line x1="21" y1="21" x2="16.65" y2="16.65"/>
                </svg>
                <input
                  type="text"
                  value={search}
                  onChange={handleSearch}
                  placeholder="Search by sport (tennis, running...)"
                  className="flex-1 bg-transparent text-white text-sm outline-none placeholder-[#444]"
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => { setSearch(''); fetchActivities() }}
                    className="text-[#444] hover:text-white transition-colors"
                  >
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
            <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm px-4 py-3 rounded-lg mb-4 anim-scale-in">
              {error}
            </div>
          )}

          {/* List */}
          {loading ? (
            <div className="flex flex-col items-center gap-3 py-12">
              <div className="w-8 h-8 border-2 border-[#E07B39] border-t-transparent rounded-full animate-spin"></div>
              <p className="text-[#555] text-sm">Loading activities...</p>
            </div>
          ) : activities.length === 0 ? (
            <div className="text-center py-12 anim-scale-in">
              <div className="w-14 h-14 bg-[#1e1e1e] rounded-full flex items-center justify-center mx-auto mb-4">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#444" strokeWidth="1.5">
                  <rect x="3" y="4" width="18" height="18" rx="2"/>
                  <line x1="16" y1="2" x2="16" y2="6"/>
                  <line x1="8" y1="2" x2="8" y2="6"/>
                  <line x1="3" y1="10" x2="21" y2="10"/>
                </svg>
              </div>
              <p className="text-white text-sm font-medium mb-2">
                {activeTab === 'Created' ? 'No activities created yet' :
                 activeTab === 'Joined' ? 'No activities joined yet' :
                 'No activities found'}
              </p>
              <p className="text-[#555] text-xs">
                {activeTab === 'All' ? 'Be the first to create one!' : ''}
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {activities.map((activity, index) => {
                const status = getStatusColor(activity.status)
                const joinState = getJoinButtonState(activity)
                const participants = activity.participants?.length || 0
                const color = SPORT_COLORS[activity.sport] || '#E07B39'

                return (
                  <div
                    key={activity.id}
                    className="bg-[#1c1c1e] border border-[#2a2a2a] rounded-xl p-4 card-hover"
                    style={{
                      opacity: visible ? 1 : 0,
                      transform: visible ? 'translateY(0)' : 'translateY(20px)',
                      transition: `opacity 0.4s ease ${index * 0.07}s, transform 0.4s ease ${index * 0.07}s`,
                    }}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div
                          className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                          style={{ background: `${color}15` }}
                        >
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8">
                            <path d="M13 10V3L4 14h7v7l9-11h-7z"/>
                          </svg>
                        </div>
                        <div>
                          <h3 className="text-white text-sm font-medium">{activity.title}</h3>
                          <p className="text-[#555] text-xs mt-0.5 capitalize">
                            {activity.sport} · by {activity.creator?.email?.split('@')[0] || 'Unknown'}
                          </p>
                        </div>
                      </div>
                      <span className={`text-xs px-3 py-1 rounded-full border shrink-0 ${status.bg} ${status.text} ${status.border}`}>
                        {activity.status}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-4 mb-4">
                      <div className="flex items-center gap-1.5">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#555" strokeWidth="2">
                          <rect x="3" y="4" width="18" height="18" rx="2"/>
                          <line x1="16" y1="2" x2="16" y2="6"/>
                          <line x1="8" y1="2" x2="8" y2="6"/>
                          <line x1="3" y1="10" x2="21" y2="10"/>
                        </svg>
                        <span className="text-[#666] text-xs">{formatDate(activity.scheduled_at)}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#555" strokeWidth="2">
                          <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                          <circle cx="12" cy="10" r="3"/>
                        </svg>
                        <span className="text-[#666] text-xs">{activity.location}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#555" strokeWidth="2">
                          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                          <circle cx="9" cy="7" r="4"/>
                          <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
                        </svg>
                        <span className="text-[#666] text-xs">{participants}/{activity.max_players}</span>
                      </div>
                    </div>

                    {activity.description && (
                      <p className="text-[#555] text-xs mb-4 leading-relaxed">{activity.description}</p>
                    )}

                    <button
                      onClick={() => joinState.style === 'border' && handleJoin(activity.id)}
                      disabled={joinState.disabled || joining === activity.id}
                      className={`w-full h-9 rounded-lg text-sm font-medium transition-all ${
                        joinState.style === 'border'
                          ? 'bg-transparent border border-[#E07B39] text-[#E07B39] hover:bg-[#E07B39] hover:text-white hover:scale-[1.01]'
                          : joinState.style === 'joined'
                          ? 'bg-[#1a2420] border border-[#4CAF82]/30 text-[#4CAF82] cursor-default'
                          : joinState.style === 'yours'
                          ? 'bg-[#2a1f18] border border-[#E07B39]/30 text-[#E07B39] cursor-default'
                          : 'bg-[#1e1e1e] border border-[#2a2a2a] text-[#444] cursor-not-allowed'
                      }`}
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
          <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 px-4 anim-fade-in">
            <div className="bg-[#1c1c1e] border border-[#2a2a2a] rounded-2xl w-full max-w-md max-h-[90vh] overflow-y-auto anim-slide-up">
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-white text-lg font-medium">New Activity</h2>
                  <button
                    onClick={() => setShowModal(false)}
                    className="text-[#555] hover:text-white transition-colors hover:rotate-90 duration-200"
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <line x1="18" y1="6" x2="6" y2="18"/>
                      <line x1="6" y1="6" x2="18" y2="18"/>
                    </svg>
                  </button>
                </div>

                <form onSubmit={handleCreate} className="space-y-4">
                  <div>
                    <label className="block text-[#888] text-xs uppercase tracking-wider mb-2">Sport</label>
                    <input type="text" value={form.sport} onChange={e => setForm({...form, sport: e.target.value})} placeholder="tennis, running..." required className="w-full bg-[#252525] border border-[#333] rounded-lg px-4 h-10 text-white text-sm outline-none placeholder-[#444] focus:border-[#E07B39]/50 transition-colors"/>
                  </div>
                  <div>
                    <label className="block text-[#888] text-xs uppercase tracking-wider mb-2">Title</label>
                    <input type="text" value={form.title} onChange={e => setForm({...form, title: e.target.value})} placeholder="Tennis match at Central Park" required className="w-full bg-[#252525] border border-[#333] rounded-lg px-4 h-10 text-white text-sm outline-none placeholder-[#444] focus:border-[#E07B39]/50 transition-colors"/>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[#888] text-xs uppercase tracking-wider mb-2">City</label>
                      <input type="text" value={form.city} onChange={e => setForm({...form, city: e.target.value})} placeholder="Astana" required className="w-full bg-[#252525] border border-[#333] rounded-lg px-4 h-10 text-white text-sm outline-none placeholder-[#444] focus:border-[#E07B39]/50 transition-colors"/>
                    </div>
                    <div>
                      <label className="block text-[#888] text-xs uppercase tracking-wider mb-2">Max players</label>
                      <input type="number" value={form.max_players} onChange={e => setForm({...form, max_players: e.target.value})} min="2" max="20" required className="w-full bg-[#252525] border border-[#333] rounded-lg px-4 h-10 text-white text-sm outline-none focus:border-[#E07B39]/50 transition-colors"/>
                    </div>
                  </div>
                  <div>
                    <label className="block text-[#888] text-xs uppercase tracking-wider mb-2">Location</label>
                    <input type="text" value={form.location} onChange={e => setForm({...form, location: e.target.value})} placeholder="Central Park Court 3" required className="w-full bg-[#252525] border border-[#333] rounded-lg px-4 h-10 text-white text-sm outline-none placeholder-[#444] focus:border-[#E07B39]/50 transition-colors"/>
                  </div>
                  <div>
                    <label className="block text-[#888] text-xs uppercase tracking-wider mb-2">Date & Time</label>
                    <input type="datetime-local" value={form.scheduled_at} onChange={e => setForm({...form, scheduled_at: e.target.value})} required className="w-full bg-[#252525] border border-[#333] rounded-lg px-4 h-10 text-white text-sm outline-none focus:border-[#E07B39]/50 transition-colors"/>
                  </div>
                  <div>
                    <label className="block text-[#888] text-xs uppercase tracking-wider mb-2">Description</label>
                    <textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} placeholder="Looking for intermediate player..." rows={3} className="w-full bg-[#252525] border border-[#333] rounded-lg px-4 py-3 text-white text-sm outline-none placeholder-[#444] focus:border-[#E07B39]/50 transition-colors resize-none"/>
                  </div>
                  <button
                    type="submit"
                    className="w-full h-10 bg-[#E07B39] hover:bg-[#c96d2e] text-white text-sm font-medium rounded-lg transition-all hover:scale-[1.02] active:scale-[0.98]"
                  >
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