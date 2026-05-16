import { useEffect, useState, useRef } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { useAuth } from '../../shared/context/AuthContext'
import { getMatches } from '../../features/matching/api/matchingApi'
import { getUserProfile } from '../../features/profile/api/profileApi'
import { getUserOnlineStatus } from '../../features/profile/api/profileApi' // ← ДОБАВЛЕНО
import { getChatHistory } from '../../features/matching/api/matchingApi'
import { useWebSocket } from '../../shared/hooks/useWebSocket'
import Navbar from '../../widgets/Navbar/Navbar'

const ChatPage = () => {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { token, user } = useAuth()
  const { connected, messages: wsMessages, sendMessage } = useWebSocket(token)
  
  const [matches, setMatches] = useState([])
  const [matchProfiles, setMatchProfiles] = useState({})
  const [activeMatch, setActiveMatch] = useState(null)
  const [chatMessages, setChatMessages] = useState([])
  const [messageInput, setMessageInput] = useState('')
  const [loading, setLoading] = useState(true)
  const [loadingChat, setLoadingChat] = useState(false)
  const [partnerOnline, setPartnerOnline] = useState(false) // ← ДОБАВЛЕНО
  const messagesEndRef = useRef(null)
  const [myId, setMyId] = useState(null)

  // Decode JWT для получения myId
  useEffect(() => {
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]))
        setMyId(payload.user_id)
      } catch (e) {}
    }
  }, [token])

  // ← ДОБАВЛЕНО: Polling онлайн статуса партнёра каждые 30 секунд
  useEffect(() => {
    if (!activeMatch?.partnerId) return

    const checkOnline = async () => {
      try {
        const data = await getUserOnlineStatus(activeMatch.partnerId)
        setPartnerOnline(data.online || false)
      } catch {
        setPartnerOnline(false)
      }
    }

    checkOnline() // Сразу при открытии чата
    const interval = setInterval(checkOnline, 30000) // Каждые 30 сек

    return () => clearInterval(interval) // Cleanup при смене партнёра
  }, [activeMatch?.partnerId]) // ← Перезапускается при смене партнёра

  // Загружаем матчи и профили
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
          profiles[partnerId] = profile
        } catch (e) {
          console.error('Error loading profile:', e)
        }
      }))
      setMatchProfiles(profiles)

      const userIdParam = searchParams.get('userId')
      if (userIdParam) {
        const matchWithUser = matchList.find(m => {
          const partnerId = m.sender_id === myId ? m.receiver_id : m.sender_id
          return partnerId.toString() === userIdParam.toString()
        })
        if (matchWithUser) {
          await handleSelectMatch(matchWithUser)
        }
      }
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (myId) {
      fetchMatches()
    }
  }, [myId])

  // Загружаем историю чата
  const handleSelectMatch = async (match) => {
    const partnerId = match.sender_id === myId ? match.receiver_id : match.sender_id
    setActiveMatch({ ...match, partnerId })
    setPartnerOnline(false) // ← ДОБАВЛЕНО: сбрасываем статус при смене партнёра
    setLoadingChat(true)

    try {
      const data = await getChatHistory(partnerId, 1, 50)
      const history = (data.data || data.messages || []).map(msg => ({
        id: msg.id,
        content: msg.content,
        incoming: msg.sender_id !== myId,
        sender_id: msg.sender_id,
        time: new Date(msg.created_at).toLocaleTimeString([], { 
          hour: '2-digit', 
          minute: '2-digit' 
        }),
      }))
      setChatMessages(history)
    } catch (err) {
      console.error('Error loading chat history:', err)
      setChatMessages([])
    } finally {
      setLoadingChat(false)
    }
  }

  // Добавляем WebSocket сообщения в чат
  useEffect(() => {
    if (wsMessages.length > 0 && activeMatch) {
      const lastMsg = wsMessages[wsMessages.length - 1]
      const partnerId = activeMatch.partnerId
      
      if (lastMsg.sender_id === partnerId || lastMsg.receiver_id === partnerId) {
        setChatMessages(prev => [...prev, {
          id: lastMsg.id || Date.now(),
          content: lastMsg.content,
          incoming: lastMsg.sender_id !== myId,
          sender_id: lastMsg.sender_id,
          time: new Date().toLocaleTimeString([], { 
            hour: '2-digit', 
            minute: '2-digit' 
          }),
        }])
      }
    }
  }, [wsMessages, activeMatch, myId])

  // Автоскролл
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [chatMessages])

  const handleSendMessage = async () => {
    if (!messageInput.trim() || !activeMatch || !connected) return

    const partnerId = activeMatch.partnerId
    
    const myMsg = {
      id: Date.now(),
      content: messageInput,
      incoming: false,
      sender_id: myId,
      time: new Date().toLocaleTimeString([], { 
        hour: '2-digit', 
        minute: '2-digit' 
      }),
    }
    setChatMessages(prev => [...prev, myMsg])
    setMessageInput('')

    sendMessage(partnerId, messageInput)
  }

  const getInitials = (first, last) =>
    `${first?.[0] || ''}${last?.[0] || ''}`.toUpperCase()

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col" style={{ backgroundColor: 'var(--bg-primary)' }}>
        <Navbar activePage="chat" />
        <div className="flex-1 flex items-center justify-center">
          <div className="w-8 h-8 border-2 border-[#E07B39] border-t-transparent rounded-full animate-spin"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: 'var(--bg-primary)' }}>
      <Navbar activePage="chat" />

      <div className="flex-1 flex gap-4 p-4 overflow-hidden">
        
        {/* Sidebar */}
        <div
          className="w-64 rounded-xl overflow-hidden flex flex-col shrink-0"
          style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border)' }}
        >
          <div className="p-4 border-b" style={{ borderColor: 'var(--border)' }}>
            <p style={{ color: 'var(--text-muted)' }} className="text-xs uppercase tracking-wider">
              Matches · {matches.length}
            </p>
          </div>

          <div className="flex-1 overflow-y-auto">
            {matches.length === 0 ? (
              <div className="p-4 text-center">
                <p style={{ color: 'var(--text-muted)' }} className="text-xs">No matches yet</p>
              </div>
            ) : (
              matches.map(match => {
                const partnerId = match.sender_id === myId ? match.receiver_id : match.sender_id
                const profile = matchProfiles[partnerId]
                const isActive = activeMatch?.id === match.id

                return (
                  <button
                    key={match.id}
                    onClick={() => handleSelectMatch(match)}
                    className="w-full p-3 text-left border-b transition-colors hover:opacity-80"
                    style={{
                      borderColor: 'var(--border)',
                      backgroundColor: isActive ? 'var(--bg-input)' : 'transparent',
                    }}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
                        style={{ backgroundColor: 'var(--accent-bg)', border: '1.5px solid #E07B39' }}
                      >
                        {profile?.avatar_url ? (
                          <img src={profile.avatar_url} alt="avatar" className="w-full h-full object-cover rounded-full"/>
                        ) : (
                          <span className="text-[#E07B39] text-xs font-medium">
                            {profile ? getInitials(profile.first_name, profile.last_name) : '?'}
                          </span>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p style={{ color: 'var(--text-primary)' }} className="text-sm font-medium truncate">
                          {profile ? `${profile.first_name} ${profile.last_name}` : 'Loading...'}
                        </p>
                        <p style={{ color: 'var(--text-muted)' }} className="text-xs truncate">
                          {profile?.city || 'City unknown'}
                        </p>
                      </div>
                    </div>
                  </button>
                )
              })
            )}
          </div>
        </div>

        {/* Основной чат */}
        {activeMatch ? (
          <div
            className="flex-1 flex flex-col rounded-xl overflow-hidden"
            style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border)' }}
          >
            {/* Header */}
            <div
              className="p-4 flex items-center justify-between border-b"
              style={{ borderColor: 'var(--border)' }}
            >
              <div className="flex items-center gap-3">
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center"
                  style={{ backgroundColor: 'var(--accent-bg)', border: '1.5px solid #E07B39' }}
                >
                  {matchProfiles[activeMatch.partnerId]?.avatar_url ? (
                    <img 
                      src={matchProfiles[activeMatch.partnerId].avatar_url} 
                      alt="avatar" 
                      className="w-full h-full object-cover rounded-full"
                    />
                  ) : (
                    <span className="text-[#E07B39] text-xs font-medium">
                      {matchProfiles[activeMatch.partnerId] ? 
                        getInitials(
                          matchProfiles[activeMatch.partnerId].first_name,
                          matchProfiles[activeMatch.partnerId].last_name
                        ) : '?'
                      }
                    </span>
                  )}
                </div>
                <div>
                  <p style={{ color: 'var(--text-primary)' }} className="text-sm font-medium">
                    {matchProfiles[activeMatch.partnerId] ? 
                      `${matchProfiles[activeMatch.partnerId].first_name} ${matchProfiles[activeMatch.partnerId].last_name}`
                      : 'User'
                    }
                  </p>

                  {/* ← ИЗМЕНЕНО: было connected, стало partnerOnline */}
                  <div className="flex items-center gap-1">
                    <div
                      className="w-1.5 h-1.5 rounded-full"
                      style={{ backgroundColor: partnerOnline ? 'var(--green)' : 'var(--text-dim)' }}
                    />
                    <p
                      style={{ color: partnerOnline ? 'var(--green)' : 'var(--text-muted)' }}
                      className="text-xs"
                    >
                      {partnerOnline ? 'Online' : 'Offline'}
                    </p>
                  </div>

                </div>
              </div>
              <button
                onClick={() => setActiveMatch(null)}
                style={{ color: 'var(--text-muted)' }}
                className="hover:text-[#E07B39] transition-colors"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="18" y1="6" x2="6" y2="18"/>
                  <line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3">
              {loadingChat ? (
                <div className="flex justify-center items-center h-full">
                  <div className="w-6 h-6 border-2 border-[#E07B39] border-t-transparent rounded-full animate-spin"></div>
                </div>
              ) : chatMessages.length === 0 ? (
                <div className="flex items-center justify-center h-full">
                  <p style={{ color: 'var(--text-muted)' }} className="text-sm">
                    No messages yet. Start the conversation!
                  </p>
                </div>
              ) : (
                chatMessages.map(msg => (
                  <div
                    key={msg.id}
                    className={`flex ${msg.incoming ? 'justify-start' : 'justify-end'}`}
                  >
                    <div
                      className="max-w-xs px-4 py-2 rounded-lg"
                      style={{
                        backgroundColor: msg.incoming ? 'var(--bg-input)' : '#E07B39',
                        color: msg.incoming ? 'var(--text-primary)' : 'white',
                      }}
                    >
                      <p className="text-sm break-words">{msg.content}</p>
                      <p className={`text-xs mt-1 ${msg.incoming ? '' : 'opacity-70'}`}
                        style={{ color: msg.incoming ? 'var(--text-muted)' : 'rgba(255,255,255,0.7)' }}>
                        {msg.time}
                      </p>
                    </div>
                  </div>
                ))
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div
              className="p-4 border-t flex gap-2"
              style={{ borderColor: 'var(--border)' }}
            >
              <input
                type="text"
                value={messageInput}
                onChange={e => setMessageInput(e.target.value)}
                onKeyPress={e => e.key === 'Enter' && handleSendMessage()}
                placeholder="Type a message..."
                disabled={!connected}
                className="flex-1 rounded-lg px-4 h-10 text-sm outline-none"
                style={{
                  backgroundColor: 'var(--bg-input)',
                  border: '1px solid var(--border)',
                  color: 'var(--text-primary)',
                  opacity: connected ? 1 : 0.5,
                }}
              />
              <button
                onClick={handleSendMessage}
                disabled={!connected || !messageInput.trim()}
                className="w-10 h-10 rounded-lg flex items-center justify-center transition-all hover:scale-105 active:scale-95 disabled:opacity-50"
                style={{
                  backgroundColor: connected ? '#E07B39' : 'var(--bg-input)',
                }}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                  <line x1="22" y1="2" x2="11" y2="13"/>
                  <polygon points="22 2 15 22 11 13 2 9 22 2"/>
                </svg>
              </button>
            </div>
          </div>
        ) : (
          <div className="flex-1 flex items-center justify-center" style={{ backgroundColor: 'var(--bg-primary)' }}>
            <p style={{ color: 'var(--text-muted)' }} className="text-sm">
              Select a match to start chatting
            </p>
          </div>
        )}

      </div>
    </div>
  )
}

export default ChatPage