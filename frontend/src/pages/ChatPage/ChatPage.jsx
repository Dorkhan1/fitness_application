import { useEffect, useState, useRef } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useAuth } from '../../shared/context/AuthContext'
import { getMatches } from '../../features/matching/api/matchingApi'
import { getUserProfile, getUserOnlineStatus } from '../../features/profile/api/profileApi'
import { getChatHistory } from '../../features/matching/api/matchingApi'
import { useWebSocket } from '../../shared/hooks/useWebSocket'
import Navbar from '../../widgets/Navbar/Navbar'

const ChatPage = () => {
  const [searchParams] = useSearchParams()
  const { token } = useAuth()
  const { connected, messages: wsMessages, sendMessage } = useWebSocket(token)

  const [matches, setMatches] = useState([])
  const [matchProfiles, setMatchProfiles] = useState({})
  const [activeMatch, setActiveMatch] = useState(null)
  const [chatMessages, setChatMessages] = useState([])
  const [messageInput, setMessageInput] = useState('')
  const [loading, setLoading] = useState(true)
  const [loadingChat, setLoadingChat] = useState(false)
  const [onlineStatuses, setOnlineStatuses] = useState({})
  const [showSidebar, setShowSidebar] = useState(true) // ← мобильное переключение
  const messagesEndRef = useRef(null)
  const [myId, setMyId] = useState(null)
  const pollingIntervalRef = useRef(null)

  // ─── Decode JWT ────────────────────────────────────────────
  useEffect(() => {
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]))
        setMyId(payload.user_id)
      } catch (e) {}
    }
  }, [token])

  // ─── Polling онлайн статуса ────────────────────────────────
  useEffect(() => {
    if (!activeMatch?.partnerId) return

    const checkOnlineStatus = async () => {
      try {
        const data = await getUserOnlineStatus(activeMatch.partnerId)
        setOnlineStatuses(prev => ({
          ...prev,
          [activeMatch.partnerId]: data.online === true
        }))
      } catch {
        setOnlineStatuses(prev => ({
          ...prev,
          [activeMatch.partnerId]: false
        }))
      }
    }

    checkOnlineStatus()
    pollingIntervalRef.current = setInterval(checkOnlineStatus, 5000)

    return () => {
      if (pollingIntervalRef.current) clearInterval(pollingIntervalRef.current)
    }
  }, [activeMatch?.partnerId])

  // ─── Загрузка матчей ───────────────────────────────────────
  const fetchMatches = async () => {
    setLoading(true)
    try {
      const data = await getMatches()
      const matchList = data.matches || []
      setMatches(matchList)

      const profiles = {}
      const statuses = {}

      await Promise.all(
        matchList.map(async (match) => {
          const partnerId = match.sender_id === myId ? match.receiver_id : match.sender_id
          try {
            const profile = await getUserProfile(partnerId)
            profiles[partnerId] = profile
            const onlineData = await getUserOnlineStatus(partnerId)
            statuses[partnerId] = onlineData.online === true
          } catch {
            statuses[partnerId] = false
          }
        })
      )

      setMatchProfiles(profiles)
      setOnlineStatuses(statuses)

      const userIdParam = searchParams.get('userId')
      if (userIdParam) {
        const matchWithUser = matchList.find(m => {
          const partnerId = m.sender_id === myId ? m.receiver_id : m.sender_id
          return partnerId === userIdParam
        })
        if (matchWithUser) {
          handleSelectMatch(matchWithUser)
        }
      }
    } catch (err) {
      console.error('Error fetching matches:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (myId) fetchMatches()
  }, [myId])

  // ─── Выбор чата ───────────────────────────────────────────
  const handleSelectMatch = async (match) => {
    const partnerId = match.sender_id === myId ? match.receiver_id : match.sender_id
    setActiveMatch({ ...match, partnerId })
    setChatMessages([])
    setLoadingChat(true)
    setShowSidebar(false) // ← на мобиле скрываем список, показываем чат

    try {
      const data = await getChatHistory(partnerId, 1, 50)
      const history = (data.data || data.messages || []).map(msg => ({
        id: msg.id,
        content: msg.content,
        incoming: msg.sender_id !== myId,
        sender_id: msg.sender_id,
        time: new Date(msg.created_at).toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        }),
      }))
      setChatMessages(history)
    } catch {
      setChatMessages([])
    } finally {
      setLoadingChat(false)
    }
  }

  // ─── WebSocket сообщения ───────────────────────────────────
  useEffect(() => {
    if (wsMessages.length === 0 || !activeMatch) return
    const lastMsg = wsMessages[wsMessages.length - 1]
    const partnerId = activeMatch.partnerId
    if (lastMsg.sender_id === partnerId || lastMsg.receiver_id === partnerId) {
      setChatMessages(prev => [...prev, {
        id: lastMsg.id || Date.now(),
        content: lastMsg.content,
        incoming: lastMsg.sender_id !== myId,
        sender_id: lastMsg.sender_id,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      }])
    }
  }, [wsMessages, activeMatch, myId])

  // ─── Автоскролл ───────────────────────────────────────────
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [chatMessages])

  // ─── Отправка ─────────────────────────────────────────────
  const handleSendMessage = () => {
    if (!messageInput.trim() || !activeMatch || !connected) return
    const myMsg = {
      id: Date.now(),
      content: messageInput,
      incoming: false,
      sender_id: myId,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    }
    setChatMessages(prev => [...prev, myMsg])
    sendMessage(activeMatch.partnerId, messageInput)
    setMessageInput('')
  }

  const getInitials = (first, last) =>
    `${first?.[0] || ''}${last?.[0] || ''}`.toUpperCase()

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col" style={{ backgroundColor: 'var(--bg-primary)' }}>
        <Navbar activePage="chat" />
        <div className="flex-1 flex items-center justify-center">
          <div className="w-8 h-8 border-2 border-[#E07B39] border-t-transparent rounded-full animate-spin" />
        </div>
      </div>
    )
  }

  return (
    <div
      className="flex flex-col"
      style={{
        backgroundColor: 'var(--bg-primary)',
        height: '100dvh', // ← dvh корректно работает на мобиле (учитывает клавиатуру)
      }}
    >
      <Navbar activePage="chat" />

      <div className="flex-1 flex overflow-hidden">

        {/* ── SIDEBAR ── */}
        {/* На мобиле показываем только если showSidebar=true или нет активного чата */}
        <div
          className={`
            flex flex-col shrink-0
            ${activeMatch
              ? 'hidden md:flex md:w-64'  // ← на мобиле скрыт если открыт чат
              : 'flex w-full md:w-64'      // ← на мобиле полная ширина если нет чата
            }
          `}
          style={{ backgroundColor: 'var(--bg-card)', borderRight: '1px solid var(--border)' }}
        >
          <div className="p-4 border-b" style={{ borderColor: 'var(--border)' }}>
            <p style={{ color: 'var(--text-muted)' }} className="text-xs uppercase tracking-wider">
              Matches · {matches.length}
            </p>
          </div>

          <div className="flex-1 overflow-y-auto">
            {matches.length === 0 ? (
              <div className="p-8 text-center">
                <div className="text-4xl mb-3">💬</div>
                <p style={{ color: 'var(--text-muted)' }} className="text-sm">No matches yet</p>
                <p style={{ color: 'var(--text-dim)' }} className="text-xs mt-1">
                  Start swiping to find partners
                </p>
              </div>
            ) : (
              matches.map(match => {
                const partnerId = match.sender_id === myId ? match.receiver_id : match.sender_id
                const profile = matchProfiles[partnerId]
                const isActive = activeMatch?.id === match.id
                const isOnline = onlineStatuses[partnerId] === true

                return (
                  <button
                    key={match.id}
                    onClick={() => handleSelectMatch(match)}
                    className="w-full p-4 text-left border-b transition-all hover:opacity-80 active:scale-[0.98]"
                    style={{
                      borderColor: 'var(--border)',
                      backgroundColor: isActive ? 'var(--bg-input)' : 'transparent',
                    }}
                  >
                    <div className="flex items-center gap-3">
                      {/* Аватар */}
                      <div className="relative shrink-0">
                        <div
                          className="w-12 h-12 rounded-full flex items-center justify-center"
                          style={{
                            backgroundColor: 'var(--accent-bg)',
                            border: '1.5px solid #E07B39',
                          }}
                        >
                          {profile?.avatar_url ? (
                            <img src={profile.avatar_url} alt="avatar"
                              className="w-full h-full object-cover rounded-full"/>
                          ) : (
                            <span className="text-[#E07B39] text-sm font-medium">
                              {profile ? getInitials(profile.first_name, profile.last_name) : '?'}
                            </span>
                          )}
                        </div>
                        {/* Онлайн точка */}
                        <div
                          className="absolute bottom-0 right-0 w-3 h-3 rounded-full border-2"
                          style={{
                            backgroundColor: isOnline ? '#4CAF82' : 'var(--text-dim)',
                            borderColor: 'var(--bg-card)',
                          }}
                        />
                      </div>

                      <div className="flex-1 min-w-0">
                        <p style={{ color: 'var(--text-primary)' }} className="text-sm font-medium truncate">
                          {profile ? `${profile.first_name} ${profile.last_name}` : 'Loading...'}
                        </p>
                        <p
                          style={{ color: isOnline ? '#4CAF82' : 'var(--text-muted)' }}
                          className="text-xs mt-0.5"
                        >
                          {isOnline ? 'Online' : profile?.city || 'Offline'}
                        </p>
                      </div>

                      {/* Стрелка на мобиле */}
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
                        stroke="var(--text-dim)" strokeWidth="2" className="md:hidden shrink-0">
                        <path d="M9 18l6-6-6-6"/>
                      </svg>
                    </div>
                  </button>
                )
              })
            )}
          </div>
        </div>

        {/* ── CHAT AREA ── */}
        {activeMatch ? (
          <div
            className="flex-1 flex flex-col"
            style={{ backgroundColor: 'var(--bg-primary)', minWidth: 0 }}
          >
            {/* Chat Header */}
            <div
              className="p-3 flex items-center gap-3 border-b shrink-0"
              style={{
                borderColor: 'var(--border)',
                backgroundColor: 'var(--bg-card)',
              }}
            >
              {/* ← Кнопка назад на мобиле */}
              <button
                onClick={() => {
                  setActiveMatch(null)
                  setChatMessages([])
                  setShowSidebar(true)
                }}
                className="md:hidden w-9 h-9 flex items-center justify-center rounded-lg transition-colors hover:bg-[#E07B39]/10"
                style={{ color: 'var(--text-muted)', flexShrink: 0 }}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M19 12H5M12 5l-7 7 7 7"/>
                </svg>
              </button>

              {/* Аватар */}
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
                style={{ backgroundColor: 'var(--accent-bg)', border: '1.5px solid #E07B39' }}
              >
                {matchProfiles[activeMatch.partnerId]?.avatar_url ? (
                  <img src={matchProfiles[activeMatch.partnerId].avatar_url}
                    alt="avatar" className="w-full h-full object-cover rounded-full"/>
                ) : (
                  <span className="text-[#E07B39] text-xs font-medium">
                    {matchProfiles[activeMatch.partnerId]
                      ? getInitials(
                          matchProfiles[activeMatch.partnerId].first_name,
                          matchProfiles[activeMatch.partnerId].last_name
                        )
                      : '?'}
                  </span>
                )}
              </div>

              {/* Имя и статус */}
              <div className="flex-1 min-w-0">
                <p style={{ color: 'var(--text-primary)' }} className="text-sm font-semibold truncate">
                  {matchProfiles[activeMatch.partnerId]
                    ? `${matchProfiles[activeMatch.partnerId].first_name} ${matchProfiles[activeMatch.partnerId].last_name}`
                    : 'User'}
                </p>
                <div className="flex items-center gap-1">
                  <div
                    className="w-1.5 h-1.5 rounded-full"
                    style={{
                      backgroundColor: onlineStatuses[activeMatch.partnerId] === true
                        ? '#4CAF82' : 'var(--text-dim)',
                    }}
                  />
                  <p style={{
                    color: onlineStatuses[activeMatch.partnerId] === true
                      ? '#4CAF82' : 'var(--text-muted)',
                    fontSize: '11px',
                  }}>
                    {onlineStatuses[activeMatch.partnerId] === true ? 'Online' : 'Offline'}
                  </p>
                </div>
              </div>

              {/* Закрыть (только десктоп) */}
              <button
                onClick={() => { setActiveMatch(null); setChatMessages([]) }}
                style={{ color: 'var(--text-muted)', flexShrink: 0 }}
                className="hidden md:flex hover:text-[#E07B39] transition-colors"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="18" y1="6" x2="6" y2="18"/>
                  <line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
              </button>
            </div>

            {/* Messages */}
            <div
              className="flex-1 overflow-y-auto p-3 flex flex-col gap-2"
              style={{ overscrollBehavior: 'contain' }}
            >
              {loadingChat ? (
                <div className="flex justify-center items-center h-full">
                  <div className="w-6 h-6 border-2 border-[#E07B39] border-t-transparent rounded-full animate-spin" />
                </div>
              ) : chatMessages.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full gap-3">
                  <div className="text-4xl">👋</div>
                  <p style={{ color: 'var(--text-muted)' }} className="text-sm text-center">
                    No messages yet.{'\n'}Start the conversation!
                  </p>
                </div>
              ) : (
                chatMessages.map(msg => (
                  <div
                    key={msg.id}
                    className={`flex ${msg.incoming ? 'justify-start' : 'justify-end'}`}
                  >
                    <div
                      className="px-3 py-2"
                      style={{
                        backgroundColor: msg.incoming ? 'var(--bg-card)' : '#E07B39',
                        color: msg.incoming ? 'var(--text-primary)' : 'white',
                        borderRadius: msg.incoming ? '4px 16px 16px 16px' : '16px 4px 16px 16px',
                        maxWidth: '75%',          // ← мобиле не выходит за экран
                        wordBreak: 'break-word',  // ← длинные слова переносятся
                      }}
                    >
                      <p className="text-sm leading-relaxed">{msg.content}</p>
                      <p
                        className="text-xs mt-0.5"
                        style={{
                          color: msg.incoming ? 'var(--text-dim)' : 'rgba(255,255,255,0.65)',
                        }}
                      >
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
              className="p-3 border-t flex gap-2 items-end shrink-0"
              style={{
                borderColor: 'var(--border)',
                backgroundColor: 'var(--bg-card)',
              }}
            >
              <input
                type="text"
                value={messageInput}
                onChange={e => setMessageInput(e.target.value)}
                onKeyPress={e => e.key === 'Enter' && handleSendMessage()}
                placeholder={connected ? 'Type a message...' : 'Connecting...'}
                disabled={!connected}
                className="flex-1 rounded-xl px-4 text-sm outline-none"
                style={{
                  backgroundColor: 'var(--bg-input)',
                  border: '1px solid var(--border)',
                  color: 'var(--text-primary)',
                  opacity: connected ? 1 : 0.5,
                  height: '42px',
                  minHeight: '42px',
                }}
              />
              <button
                onClick={handleSendMessage}
                disabled={!connected || !messageInput.trim()}
                className="rounded-xl flex items-center justify-center transition-all hover:scale-105 active:scale-95 disabled:opacity-40 shrink-0"
                style={{
                  backgroundColor: connected && messageInput.trim() ? '#E07B39' : 'var(--bg-input)',
                  width: '42px',
                  height: '42px',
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
          // Пустое состояние — только на десктопе (на мобиле показываем список)
          <div
            className="hidden md:flex flex-1 items-center justify-center"
            style={{ backgroundColor: 'var(--bg-primary)' }}
          >
            <div className="text-center">
              <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4"
                style={{ backgroundColor: 'var(--bg-card)' }}>
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none"
                  stroke="var(--text-dim)" strokeWidth="1.5">
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
                </svg>
              </div>
              <p style={{ color: 'var(--text-muted)' }} className="text-sm">
                Select a match to start chatting
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default ChatPage