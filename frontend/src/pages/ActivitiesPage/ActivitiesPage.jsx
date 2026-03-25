import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  getActivities,
  createActivity,
  joinActivity
} from '../../features/activities/api/activitiesApi'
import SportBackground from '../../shared/ui/SportBackground'

const SPORTS_ICONS = {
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

const ActivitiesPage = () => {
  const navigate = useNavigate()
  const [activities, setActivities] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [joining, setJoining] = useState(null)
  const [error, setError] = useState('')

  const [form, setForm] = useState({
    sport: '',
    title: '',
    description: '',
    city: '',
    location: '',
    scheduled_at: '',
    max_players: 2,
  })

  const fetchActivities = async (sport = '') => {
    setLoading(true)
    try {
      const data = await getActivities(sport ? { sport } : {})
      setActivities(data.activities || [])
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchActivities()
  }, [])

  const handleSearch = (e) => {
    setSearch(e.target.value)
  }

  const handleSearchSubmit = (e) => {
    e.preventDefault()
    fetchActivities(search)
  }

  const handleJoin = async (id) => {
  setJoining(id)
  try {
    await joinActivity(id)
    fetchActivities(search)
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
      setForm({
        sport: '',
        title: '',
        description: '',
        city: '',
        location: '',
        scheduled_at: '',
        max_players: 2,
      })
      fetchActivities()
    } catch (err) {
      setError(err.response?.data?.error || 'Error creating activity')
    }
  }

  const getStatusColor = (status) => {
    if (status === 'open') return { bg: 'bg-[#1a2a1f]', text: 'text-[#4CAF82]', border: 'border-[#4CAF82]/20' }
    if (status === 'full') return { bg: 'bg-[#2a1a1a]', text: 'text-[#E05555]', border: 'border-[#E05555]/20' }
    return { bg: 'bg-[#1e1e1e]', text: 'text-[#555]', border: 'border-[#333]' }
  }

  return (
    
    
    <div className="min-h-screen bg-[#141414] flex flex-col relative">
      {/* Background SVG */}
      <SportBackground />
    <div className="relative z-10 flex flex-col flex-1">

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
          <button onClick={() => navigate('/')} className="text-[#555] hover:text-white transition-colors">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
              <polyline points="9 22 9 12 15 12 15 22"/>
            </svg>
          </button>
          <button className="text-[#E07B39]">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <rect x="3" y="4" width="18" height="18" rx="2"/>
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
        </div>
      </div>

      {/* Content */}
      <div className="max-w-2xl mx-auto w-full px-4 py-8">

        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-white text-xl font-medium mb-1">Activities</h1>
            <p className="text-[#555] text-sm">Find or create workout events</p>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="bg-[#E07B39] hover:bg-[#c96d2e] text-white text-sm font-medium px-4 h-9 rounded-lg flex items-center gap-2 transition-colors"
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
              <line x1="12" y1="5" x2="12" y2="19"/>
              <line x1="5" y1="12" x2="19" y2="12"/>
            </svg>
            New activity
          </button>
        </div>

        {/* Search */}
        <form onSubmit={handleSearchSubmit} className="mb-6">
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

        {/* List */}
        {loading ? (
          <div className="text-[#555] text-sm text-center py-12">Loading...</div>
        ) : activities.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-white text-sm font-medium mb-2">No activities found</p>
            <p className="text-[#555] text-xs">Be the first to create one!</p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {activities.map(activity => {
              const status = getStatusColor(activity.status)
              const isFull = activity.status === 'full'
              const participants = activity.participants?.length || 0

              return (
                <div
                  key={activity.id}
                  className="bg-[#1c1c1e] border border-[#2a2a2a] rounded-xl p-4"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center"
                        style={{ background: `${SPORTS_ICONS[activity.sport] || '#E07B39'}15` }}
                      >
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
                          stroke={SPORTS_ICONS[activity.sport] || '#E07B39'} strokeWidth="1.8">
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
                    <span className={`text-xs px-3 py-1 rounded-full border ${status.bg} ${status.text} ${status.border}`}>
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
                      <span className="text-[#666] text-xs">{participants}/{activity.max_players} players</span>
                    </div>
                  </div>

                  {activity.description && (
                    <p className="text-[#555] text-xs mb-4 leading-relaxed">{activity.description}</p>
                  )}

                  <button
                    onClick={() => !isFull && handleJoin(activity.id)}
                    disabled={isFull || joining === activity.id}
                    className={`w-full h-9 rounded-lg text-sm font-medium transition-colors ${
                      isFull
                        ? 'bg-[#1e1e1e] border border-[#2a2a2a] text-[#444] cursor-not-allowed'
                        : 'bg-transparent border border-[#E07B39] text-[#E07B39] hover:bg-[#E07B39] hover:text-white'
                    }`}
                  >
                    {joining === activity.id ? 'Joining...' : isFull ? 'Activity full' : 'Join activity'}
                  </button>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Create Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 px-4">
          <div className="bg-[#1c1c1e] border border-[#2a2a2a] rounded-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-white text-lg font-medium">New Activity</h2>
                <button onClick={() => setShowModal(false)} className="text-[#555] hover:text-white transition-colors">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <line x1="18" y1="6" x2="6" y2="18"/>
                    <line x1="6" y1="6" x2="18" y2="18"/>
                  </svg>
                </button>
              </div>

              {error && (
                <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm px-4 py-3 rounded-lg mb-4">
                  {error}
                </div>
              )}

              <form onSubmit={handleCreate} className="space-y-4">
                <div>
                  <label className="block text-[#888] text-xs uppercase tracking-wider mb-2">Sport</label>
                  <input
                    type="text"
                    value={form.sport}
                    onChange={e => setForm({...form, sport: e.target.value})}
                    placeholder="tennis, running, football..."
                    required
                    className="w-full bg-[#252525] border border-[#333] rounded-lg px-4 h-10 text-white text-sm outline-none placeholder-[#444] focus:border-[#E07B39]/50 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-[#888] text-xs uppercase tracking-wider mb-2">Title</label>
                  <input
                    type="text"
                    value={form.title}
                    onChange={e => setForm({...form, title: e.target.value})}
                    placeholder="Tennis match at Central Park"
                    required
                    className="w-full bg-[#252525] border border-[#333] rounded-lg px-4 h-10 text-white text-sm outline-none placeholder-[#444] focus:border-[#E07B39]/50 transition-colors"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[#888] text-xs uppercase tracking-wider mb-2">City</label>
                    <input
                      type="text"
                      value={form.city}
                      onChange={e => setForm({...form, city: e.target.value})}
                      placeholder="Astana"
                      required
                      className="w-full bg-[#252525] border border-[#333] rounded-lg px-4 h-10 text-white text-sm outline-none placeholder-[#444] focus:border-[#E07B39]/50 transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-[#888] text-xs uppercase tracking-wider mb-2">Max players</label>
                    <input
                      type="number"
                      value={form.max_players}
                      onChange={e => setForm({...form, max_players: e.target.value})}
                      min="2"
                      max="20"
                      required
                      className="w-full bg-[#252525] border border-[#333] rounded-lg px-4 h-10 text-white text-sm outline-none placeholder-[#444] focus:border-[#E07B39]/50 transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[#888] text-xs uppercase tracking-wider mb-2">Location</label>
                  <input
                    type="text"
                    value={form.location}
                    onChange={e => setForm({...form, location: e.target.value})}
                    placeholder="Central Park Court 3"
                    required
                    className="w-full bg-[#252525] border border-[#333] rounded-lg px-4 h-10 text-white text-sm outline-none placeholder-[#444] focus:border-[#E07B39]/50 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-[#888] text-xs uppercase tracking-wider mb-2">Date & Time</label>
                  <input
                    type="datetime-local"
                    value={form.scheduled_at}
                    onChange={e => setForm({...form, scheduled_at: e.target.value})}
                    required
                    className="w-full bg-[#252525] border border-[#333] rounded-lg px-4 h-10 text-white text-sm outline-none focus:border-[#E07B39]/50 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-[#888] text-xs uppercase tracking-wider mb-2">Description</label>
                  <textarea
                    value={form.description}
                    onChange={e => setForm({...form, description: e.target.value})}
                    placeholder="Looking for intermediate player..."
                    rows={3}
                    className="w-full bg-[#252525] border border-[#333] rounded-lg px-4 py-3 text-white text-sm outline-none placeholder-[#444] focus:border-[#E07B39]/50 transition-colors resize-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full h-10 bg-[#E07B39] hover:bg-[#c96d2e] text-white text-sm font-medium rounded-lg transition-colors"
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