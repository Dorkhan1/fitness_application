import { useState, useEffect, useRef } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../../shared/context/AuthContext'
import { useWebSocket } from '../../shared/hooks/useWebSocket'
import { getSuggestions } from '../../features/matching/api/matchingApi'
import { getUserProfile } from '../../features/profile/api/profileApi'
import SportBackground from '../../shared/ui/SportBackground'

const ChatPage = () => {
  const { token, user } = useAuth()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { connected, messages, sendMessage, setMessages } = useWebSocket(token)

  const [contacts, setContacts] = useState([])
  const [activeContact, setActiveContact] = useState(null)
  const [chatMessages, setChatMessages] = useState({})
  const [input, setInput] = useState('')
  const [myProfile, setMyProfile] = useState(null)
  const messagesEndRef = useRef(null)

  // Загрузка контактов из suggestions
  useEffect(() => {
    const fetchContacts = async () => {
      try {
        const data = await getSuggestions()
        const profiles = (data.suggestions || []).map(s => s.profile)
        setContacts(profiles)

        // Если передан userId через query param — открыть чат сразу
        const userId = searchParams.get('userId')
        if (userId) {
          const contact = profiles.find(p => p.user_id === userId)
          if (contact) setActiveContact(contact)
          else {
            const profile = await getUserProfile(userId)
            setActiveContact(profile)
          }
        }
      } catch (err) {
        console.error(err)
      }
    }
    fetchContacts()
  }, [])

  // Загрузка своего профиля
  useEffect(() => {
    const fetchMyProfile = async () => {
      try {
        const data = await import('../../features/profile/api/profileApi')
        const profile = await data.getMyProfile()
        setMyProfile(profile)
      } catch (err) {
        console.error(err)
      }
    }
    fetchMyProfile()
  }, [])

  // Входящие сообщения
  useEffect(() => {
    if (messages.length === 0) return
    const last = messages[messages.length - 1]
    if (!last.incoming) return

    const senderId = last.sender_id
    setChatMessages(prev => ({
      ...prev,
      [senderId]: [...(prev[senderId] || []), last]
    }))
  }, [messages])

  // Скролл вниз
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [chatMessages, activeContact])

  const handleSend = () => {
    if (!input.trim() || !activeContact) return
    const msg = {
      id: Date.now(),
      content: input,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      incoming: false,
    }
    setChatMessages(prev => ({
      ...prev,
      [activeContact.user_id]: [...(prev[activeContact.user_id] || []), msg]
    }))
    sendMessage(activeContact.user_id, input)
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

  const activeMessages = activeContact
    ? chatMessages[activeContact.user_id] || []
    : []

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
          <button onClick={() => navigate('/activities')} className="text-[#555] hover:text-white transition-colors">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <rect x="3" y="4" width="18" height="18" rx="2"/>
              <line x1="16" y1="2" x2="16" y2="6"/>
              <line x1="8" y1="2" x2="8" y2="6"/>
              <line x1="3" y1="10" x2="21" y2="10"/>
            </svg>
          </button>
          <button className="text-[#E07B39]">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
            </svg>
          </button>
        </div>
      </div>

      {/* Main */}
      <div className="flex-1 flex overflow-hidden" style={{ height: 'calc(100vh - 56px)' }}>

        {/* Sidebar */}
        <div className="w-64 bg-[#111] border-r border-[#222] flex flex-col">
          <div className="p-4 border-b border-[#222]">
            <p className="text-white text-sm font-medium mb-3">Messages</p>
            <div className="bg-[#1e1e1e] border border-[#2a2a2a] rounded-lg px-3 h-9 flex items-center gap-2">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#555" strokeWidth="2">
                <circle cx="11" cy="11" r="8"/>
                <line x1="21" y1="21" x2="16.65" y2="16.65"/>
              </svg>
              <span className="text-[#444] text-xs">Search...</span>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto">
            {contacts.length === 0 ? (
              <p className="text-[#444] text-xs text-center mt-8 px-4">
                No contacts yet. Find partners on the home page!
              </p>
            ) : (
              contacts.map(contact => (
                <button
                  key={contact.user_id}
                  onClick={() => setActiveContact(contact)}
                  className={`w-full px-4 py-3 flex items-center gap-3 transition-colors text-left ${
                    activeContact?.user_id === contact.user_id
                      ? 'bg-[#1a1a1a] border-l-2 border-[#E07B39]'
                      : 'hover:bg-[#161616] border-l-2 border-transparent'
                  }`}
                >
                  <div className="w-9 h-9 rounded-full bg-[#2a1f18] border border-[#E07B39] flex items-center justify-center shrink-0">
                    <span className="text-[#E07B39] text-xs font-medium">
                      {getInitials(contact.first_name, contact.last_name)}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-medium truncate ${
                      activeContact?.user_id === contact.user_id ? 'text-white' : 'text-[#aaa]'
                    }`}>
                      {contact.first_name} {contact.last_name}
                    </p>
                    <p className="text-[#555] text-xs truncate capitalize">{contact.sports?.split(',')[0]}</p>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Chat area */}
        {activeContact ? (
          <div className="flex-1 flex flex-col">

            {/* Header */}
            <div className="px-4 h-14 border-b border-[#222] flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-[#2a1f18] border border-[#E07B39] flex items-center justify-center">
                <span className="text-[#E07B39] text-xs font-medium">
                  {getInitials(activeContact.first_name, activeContact.last_name)}
                </span>
              </div>
              <div>
                <p className="text-white text-sm font-medium">
                  {activeContact.first_name} {activeContact.last_name}
                </p>
                <div className="flex items-center gap-1">
                  <div className={`w-1.5 h-1.5 rounded-full ${connected ? 'bg-green-500' : 'bg-[#555]'}`}></div>
                  <span className={`text-xs ${connected ? 'text-green-500' : 'text-[#555]'}`}>
                    {connected ? 'Online' : 'Offline'}
                  </span>
                </div>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3">
              {activeMessages.length === 0 ? (
                <div className="flex-1 flex items-center justify-center">
                  <p className="text-[#444] text-sm">
                    Say hi to {activeContact.first_name}!
                  </p>
                </div>
              ) : (
                activeMessages.map(msg => (
                  <div
                    key={msg.id}
                    className={`flex ${msg.incoming ? 'items-end gap-2' : 'justify-end'}`}
                  >
                    {msg.incoming && (
                      <div className="w-7 h-7 rounded-full bg-[#2a1f18] border border-[#E07B39] flex items-center justify-center shrink-0">
                        <span className="text-[#E07B39] text-xs">
                          {getInitials(activeContact.first_name, activeContact.last_name)}
                        </span>
                      </div>
                    )}
                    <div className={`max-w-xs px-4 py-2.5 rounded-2xl ${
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
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="px-4 py-3 border-t border-[#222] flex items-center gap-3">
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
                className="w-10 h-10 rounded-full bg-[#E07B39] hover:bg-[#c96d2e] flex items-center justify-center transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                  <line x1="22" y1="2" x2="11" y2="13"/>
                  <polygon points="22 2 15 22 11 13 2 9 22 2"/>
                </svg>
              </button>
            </div>

          </div>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <div className="w-14 h-14 bg-[#1e1e1e] rounded-full flex items-center justify-center mx-auto mb-4">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#444" strokeWidth="1.5">
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
                </svg>
              </div>
              <p className="text-white text-sm font-medium mb-1">Select a chat</p>
              <p className="text-[#444] text-xs">Choose a contact to start messaging</p>
            </div>
          </div>
        )}
      </div>
    </div>
   </div> 
  )
}

export default ChatPage