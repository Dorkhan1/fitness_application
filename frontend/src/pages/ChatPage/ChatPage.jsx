import { useState, useEffect, useRef } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../../shared/context/AuthContext'
import { useWebSocket } from '../../shared/hooks/useWebSocket'
import { getMatches } from '../../features/matching/api/matchingApi'
import { getUserProfile } from '../../features/profile/api/profileApi'
import SportBackground from '../../shared/ui/SportBackground'
import Navbar from '../../widgets/Navbar/Navbar'

const ChatPage = () => {
  const { token } = useAuth()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { connected, messages, sendMessage } = useWebSocket(token)

  const [matches, setMatches] = useState([])
  const [matchProfiles, setMatchProfiles] = useState({})
  const [activeMatch, setActiveMatch] = useState(null)
  const [chatMessages, setChatMessages] = useState({})
  const [input, setInput] = useState('')
  const [myId, setMyId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [visible, setVisible] = useState(false)
  const [showChat, setShowChat] = useState(false) // мобильный стейт
  const messagesEndRef = useRef(null)

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]))
        setMyId(payload.user_id)
      } catch (e) {}
    }
  }, [])

  useEffect(() => {
    if (!myId) return
    const fetchMatches = async () => {
      setLoading(true)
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

        const userId = searchParams.get('userId')
        if (userId) {
          const match = matchList.find(m =>
            m.sender_id === userId || m.receiver_id === userId
          )
          if (match) {
            setActiveMatch(match)
            setShowChat(true)
          }
        }
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
        setTimeout(() => setVisible(true), 50)
      }
    }
    fetchMatches()
  }, [myId])

  useEffect(() => {
    if (matches.length === 0 || Object.keys(matchProfiles).length === 0) return
    const userId = searchParams.get('userId')
    if (!userId) return
    const match = matches.find(m =>
      m.sender_id === userId || m.receiver_id === userId
    )
    if (match) {
      setActiveMatch(match)
      setShowChat(true)
    }
  }, [matches, matchProfiles, searchParams])

  useEffect(() => {
    if (messages.length === 0) return
    const last = messages[messages.length - 1]
    if (!last.incoming) return
    const senderId = last.sender_id
    const matchId = matches.find(m =>
      m.sender_id === senderId || m.receiver_id === senderId
    )?.id
    if (!matchId) return
    setChatMessages(prev => ({
      ...prev,
      [matchId]: [...(prev[matchId] || []), last]
    }))
  }, [messages])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [chatMessages, activeMatch])

  const handleSelectMatch = (match) => {
    setActiveMatch(match)
    setShowChat(true)
  }

  const handleBack = () => {
    setShowChat(false)
    setActiveMatch(null)
  }

  const handleSend = () => {
    if (!input.trim() || !activeMatch) return
    const profile = matchProfiles[activeMatch.id]
    if (!profile) return
    const msg = {
      id: Date.now(),
      content: input,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      incoming: false,
    }
    setChatMessages(prev => ({
      ...prev,
      [activeMatch.id]: [...(prev[activeMatch.id] || []), msg]
    }))
    sendMessage(profile.partnerId, input)
    setInput('')
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const getInitials = (first, last) =>
    `${first?.[0] || ''}${last?.[0] || ''}`.toUpperCase()

  const activeMessages = activeMatch ? chatMessages[activeMatch.id] || [] : []
  const activeProfile = activeMatch ? matchProfiles[activeMatch.id] : null

  return (
    <div className="min-h-screen bg-[#141414] flex flex-col relative">
      <SportBackground />
      <div className="relative z-10 flex flex-col" style={{ height: '100vh' }}>

        <Navbar activePage="chat" />

        <div className="flex flex-1 overflow-hidden">

          {/* Sidebar — на мобиле скрывается когда открыт чат */}
          <div
            className={`
              bg-[#111]/60 border-r border-[#222] flex flex-col
              w-full md:w-64 md:flex md:shrink-0
              ${showChat ? 'hidden md:flex' : 'flex'}
            `}
            style={{
              opacity: visible ? 1 : 0,
              transform: visible ? 'translateX(0)' : 'translateX(-20px)',
              transition: 'opacity 0.4s ease, transform 0.4s ease',
            }}
          >
            <div className="p-4 border-b border-[#222]">
              <p className="text-white text-sm font-medium">Messages</p>
              <p className="text-[#555] text-xs mt-0.5">{matches.length} matches</p>
            </div>

            <div className="flex-1 overflow-y-auto">
              {loading ? (
                <div className="flex flex-col items-center justify-center py-8 gap-3">
                  <div className="w-6 h-6 border-2 border-[#E07B39] border-t-transparent rounded-full animate-spin"></div>
                  <p className="text-[#444] text-xs">Loading...</p>
                </div>
              ) : matches.length === 0 ? (
                <div className="px-4 py-8 text-center anim-scale-in">
                  <div className="w-10 h-10 bg-[#1e1e1e] rounded-full flex items-center justify-center mx-auto mb-3">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#444" strokeWidth="1.5">
                      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
                    </svg>
                  </div>
                  <p className="text-[#444] text-xs leading-relaxed mb-3">
                    No matches yet. Swipe right on partners to match!
                  </p>
                  <button
                    onClick={() => navigate('/')}
                    className="text-[#E07B39] text-xs border border-[#E07B39]/30 px-3 h-7 rounded-lg hover:bg-[#E07B39]/10 transition-colors"
                  >
                    Find partners
                  </button>
                </div>
              ) : (
                matches.map((match, index) => {
                  const profile = matchProfiles[match.id]
                  const msgs = chatMessages[match.id] || []
                  const lastMsg = msgs[msgs.length - 1]
                  const isActive = activeMatch?.id === match.id

                  return (
                    <button
                      key={match.id}
                      onClick={() => handleSelectMatch(match)}
                      className={`w-full px-4 py-3 flex items-center gap-3 transition-all text-left border-l-2 ${
                        isActive
                          ? 'bg-[#1a1a1a] border-[#E07B39]'
                          : 'border-transparent hover:bg-[#161616]'
                      }`}
                      style={{
                        opacity: visible ? 1 : 0,
                        transform: visible ? 'translateX(0)' : 'translateX(-16px)',
                        transition: `opacity 0.4s ease ${index * 0.06}s, transform 0.4s ease ${index * 0.06}s`,
                      }}
                    >
                      <div className={`w-10 h-10 rounded-full bg-[#2a1f18] border flex items-center justify-center shrink-0 transition-all ${
                        isActive ? 'border-[#E07B39] scale-110' : 'border-[#E07B39]/50'
                      }`}>
                        {profile?.avatar_url ? (
                          <img src={profile.avatar_url} alt="" className="w-full h-full object-cover rounded-full"/>
                        ) : (
                          <span className="text-[#E07B39] text-sm font-medium">
                            {profile ? getInitials(profile.first_name, profile.last_name) : '?'}
                          </span>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className={`text-sm font-medium truncate transition-colors ${isActive ? 'text-white' : 'text-[#aaa]'}`}>
                          {profile ? `${profile.first_name} ${profile.last_name}` : '...'}
                        </p>
                        <p className="text-[#555] text-xs truncate mt-0.5">
                          {lastMsg ? lastMsg.content : profile?.sports?.split(',')[0] || ''}
                        </p>
                      </div>
                      {/* Стрелка на мобиле */}
                      <svg className="md:hidden text-[#444]" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M9 18l6-6-6-6"/>
                      </svg>
                    </button>
                  )
                })
              )}
            </div>
          </div>

          {/* Chat area — на мобиле показывается на весь экран */}
          <div className={`
            flex-1 flex flex-col overflow-hidden
            ${showChat ? 'flex' : 'hidden md:flex'}
          `}>
            {activeMatch && activeProfile ? (
              <>
                {/* Chat header */}
                <div className="px-4 h-14 border-b border-[#222] flex items-center gap-3 shrink-0 bg-[#111]/40">
                  {/* Кнопка назад — только на мобиле */}
                  <button
                    onClick={handleBack}
                    className="md:hidden text-[#555] hover:text-white transition-colors mr-1"
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M19 12H5M12 5l-7 7 7 7"/>
                    </svg>
                  </button>

                  <div className="w-9 h-9 rounded-full bg-[#2a1f18] border border-[#E07B39] flex items-center justify-center shrink-0">
                    <span className="text-[#E07B39] text-xs font-medium">
                      {getInitials(activeProfile.first_name, activeProfile.last_name)}
                    </span>
                  </div>
                  <div>
                    <p className="text-white text-sm font-medium">
                      {activeProfile.first_name} {activeProfile.last_name}
                    </p>
                    <div className="flex items-center gap-1">
                      <div className={`w-1.5 h-1.5 rounded-full transition-colors ${connected ? 'bg-[#4CAF82]' : 'bg-[#555]'}`}></div>
                      <span className={`text-xs transition-colors ${connected ? 'text-[#4CAF82]' : 'text-[#555]'}`}>
                        {connected ? 'Connected' : 'Connecting...'}
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={() => navigate(`/profile/${activeProfile.partnerId}`)}
                    className="ml-auto text-[#555] hover:text-white hover:scale-110 transition-all"
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                      <circle cx="12" cy="7" r="4"/>
                    </svg>
                  </button>
                </div>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3">
                  {activeMessages.length === 0 ? (
                    <div className="flex-1 flex items-center justify-center anim-scale-in">
                      <div className="text-center">
                        <div className="w-12 h-12 bg-[#1e1e1e] rounded-full flex items-center justify-center mx-auto mb-3">
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#444" strokeWidth="1.5">
                            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
                          </svg>
                        </div>
                        <p className="text-[#555] text-sm">Say hi to {activeProfile.first_name}!</p>
                        <p className="text-[#333] text-xs mt-1">Start a conversation</p>
                      </div>
                    </div>
                  ) : (
                    activeMessages.map((msg, index) => (
                      <div
                        key={msg.id}
                        className={`flex ${msg.incoming ? 'items-end gap-2' : 'justify-end'}`}
                        style={{ animation: `fadeUp 0.3s ease ${Math.min(index * 0.03, 0.3)}s both` }}
                      >
                        {msg.incoming && (
                          <div className="w-7 h-7 rounded-full bg-[#2a1f18] border border-[#E07B39] flex items-center justify-center shrink-0">
                            <span className="text-[#E07B39] text-xs">
                              {getInitials(activeProfile.first_name, activeProfile.last_name)}
                            </span>
                          </div>
                        )}
                        <div className={`max-w-[70%] px-4 py-2.5 rounded-2xl ${
                          msg.incoming
                            ? 'bg-[#1e1e1e] border border-[#2a2a2a] rounded-bl-sm'
                            : 'bg-[#E07B39] rounded-br-sm'
                        }`}>
                          <p className={`text-sm leading-relaxed ${msg.incoming ? 'text-[#ddd]' : 'text-white'}`}>
                            {msg.content}
                          </p>
                          <p className={`text-xs mt-1 text-right ${msg.incoming ? 'text-[#444]' : 'text-white/50'}`}>
                            {msg.time}
                          </p>
                        </div>
                      </div>
                    ))
                  )}
                  <div ref={messagesEndRef}/>
                </div>

                {/* Input */}
                <div className="px-4 py-3 border-t border-[#222] flex items-center gap-3 shrink-0 bg-[#111]/40">
                  <div className="flex-1 bg-[#1e1e1e] border border-[#2a2a2a] rounded-full px-4 h-10 flex items-center focus-within:border-[#E07B39]/50 transition-colors">
                    <input
                      type="text"
                      value={input}
                      onChange={e => setInput(e.target.value)}
                      onKeyDown={handleKeyDown}
                      placeholder="Type a message..."
                      className="flex-1 bg-transparent text-white text-sm outline-none placeholder-[#444]"
                    />
                  </div>
                  <button
                    onClick={handleSend}
                    disabled={!input.trim() || !connected}
                    className="w-10 h-10 rounded-full bg-[#E07B39] hover:bg-[#c96d2e] flex items-center justify-center transition-all hover:scale-110 active:scale-95 disabled:opacity-40"
                  >
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                      <line x1="22" y1="2" x2="11" y2="13"/>
                      <polygon points="22 2 15 22 11 13 2 9 22 2"/>
                    </svg>
                  </button>
                </div>
              </>
            ) : (
              /* Desktop empty state */
              <div className="hidden md:flex flex-1 items-center justify-center">
                <div className="text-center anim-scale-in delay-2">
                  <div className="w-14 h-14 bg-[#1e1e1e] rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#444" strokeWidth="1.5">
                      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
                    </svg>
                  </div>
                  <p className="text-white text-sm font-medium mb-1">Select a chat</p>
                  <p className="text-[#444] text-xs">Choose a match to start messaging</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default ChatPage