import { useState, useRef, useEffect } from 'react'
import { getWorkoutPlan, getNutritionPlan, sendAiMessage } from '../../features/ai/api/aiApi'
import SportBackground from '../../shared/ui/SportBackground'
import Navbar from '../../widgets/Navbar/Navbar'

const TABS = ['Workout Plan', 'Nutrition Plan', 'AI Chat']

const AiPage = () => {
  const [activeTab, setActiveTab] = useState('Workout Plan')
  const [workoutPlan, setWorkoutPlan] = useState(null)
  const [nutritionPlan, setNutritionPlan] = useState(null)
  const [loadingWorkout, setLoadingWorkout] = useState(false)
  const [loadingNutrition, setLoadingNutrition] = useState(false)
  const [chatMessages, setChatMessages] = useState(() => {
    try {
      const saved = localStorage.getItem('ai_chat_history')
      return saved ? JSON.parse(saved) : []
    } catch {
      return []
    }
  })
  const [input, setInput] = useState('')
  const [loadingChat, setLoadingChat] = useState(false)
  const [visible, setVisible] = useState(false)
  const messagesEndRef = useRef(null)

  useEffect(() => {
    setTimeout(() => setVisible(true), 50)
  }, [])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [chatMessages])

  const handleGetWorkout = async () => {
    setLoadingWorkout(true)
    try {
      const data = await getWorkoutPlan()
      setWorkoutPlan(data.plan)
    } catch (err) {
      if (err.response?.data?.error?.includes('profile')) {
        setWorkoutPlan('⚠️ Please create your profile first to get a personalized plan.')
      } else {
        setWorkoutPlan('Error generating plan. Please try again.')
      }
    } finally {
      setLoadingWorkout(false)
    }
  }

  const handleGetNutrition = async () => {
    setLoadingNutrition(true)
    try {
      const data = await getNutritionPlan()
      setNutritionPlan(data.plan)
    } catch (err) {
      if (err.response?.data?.error?.includes('profile')) {
        setNutritionPlan('⚠️ Please create your profile first to get a personalized plan.')
      } else {
        setNutritionPlan('Error generating plan. Please try again.')
      }
    } finally {
      setLoadingNutrition(false)
    }
  }

  const handleSendMessage = async () => {
    if (!input.trim() || loadingChat) return
    const userMsg = {
      id: Date.now(),
      role: 'user',
      content: input,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    }
    setChatMessages(prev => {
      const updated = [...prev, userMsg]
      localStorage.setItem('ai_chat_history', JSON.stringify(updated))
      return updated
    })
    setInput('')
    setLoadingChat(true)
    try {
      const data = await sendAiMessage(input)
      const aiMsg = {
        id: Date.now() + 1,
        role: 'ai',
        content: data.response,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      }
      setChatMessages(prev => {
        const updated = [...prev, aiMsg]
        localStorage.setItem('ai_chat_history', JSON.stringify(updated))
        return updated
      })
    } catch (err) {
      const errMsg = {
        id: Date.now() + 1,
        role: 'ai',
        content: 'Sorry, something went wrong. Please try again.',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      }
      setChatMessages(prev => {
        const updated = [...prev, errMsg]
        localStorage.setItem('ai_chat_history', JSON.stringify(updated))
        return updated
      })
    } finally {
      setLoadingChat(false)
    }
  }

  const handleClearHistory = () => {
    setChatMessages([])
    localStorage.removeItem('ai_chat_history')
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  const formatPlan = (text) => {
    if (!text) return null
    return text.split('\n').map((line, i) => {
      if (!line.trim()) return <div key={i} style={{ height: '8px' }} />
      const isHeader = line.startsWith('Day') || line.startsWith('**') || line.match(/^#{1,3}/)
      const isPoint = line.startsWith('•') || line.startsWith('-') || line.startsWith('*')
      const cleanLine = line.replace(/\*\*/g, '').replace(/^#+\s/, '')
      return (
        <p
          key={i}
          className={`text-sm leading-relaxed mb-1 ${
            isHeader ? 'text-[#E07B39] font-medium mt-3' :
            isPoint ? 'text-[#aaa] pl-2' :
            'text-[#888]'
          }`}
        >
          {cleanLine}
        </p>
      )
    })
  }

  const anim = (delay = 0) => ({
    opacity: visible ? 1 : 0,
    transform: visible ? 'translateY(0)' : 'translateY(20px)',
    transition: `opacity 0.5s ease ${delay}s, transform 0.5s ease ${delay}s`,
  })

  return (
    <div className="min-h-screen bg-[#141414] relative">
      <SportBackground />
      <div className="relative z-10 flex flex-col min-h-screen">

        <Navbar activePage="ai" />

        <div className="max-w-2xl mx-auto w-full px-4 py-8 flex flex-col flex-1">

          {/* Header */}
          <div style={anim(0.1)} className="mb-6">
            <div className="flex items-center gap-3 mb-1">
              <div className="w-8 h-8 bg-[#2a1f18] rounded-lg flex items-center justify-center">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#E07B39" strokeWidth="1.8">
                  <path d="M12 2a2 2 0 0 1 2 2c0 .74-.4 1.39-1 1.73V7h1a7 7 0 0 1 7 7h1a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1h-1v1a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-1H2a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1h1a7 7 0 0 1 7-7h1V5.73c-.6-.34-1-.99-1-1.73a2 2 0 0 1 2-2z"/>
                  <circle cx="9" cy="14" r="1" fill="#E07B39" stroke="none"/>
                  <circle cx="15" cy="14" r="1" fill="#E07B39" stroke="none"/>
                </svg>
              </div>
              <h1 className="text-white text-xl font-medium">AI Assistant</h1>
            </div>
            <p className="text-[#555] text-sm">Personalized plans and fitness advice</p>
          </div>

          {/* Tabs */}
          <div style={anim(0.2)} className="flex gap-1 bg-[#1a1a1a] p-1 rounded-xl mb-6">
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

          {/* Workout Plan */}
          {activeTab === 'Workout Plan' && (
            <div style={anim(0.3)} className="flex flex-col gap-4 flex-1">
              {workoutPlan ? (
                <div className="bg-[#1c1c1e] border border-[#2a2a2a] rounded-xl p-4 flex-1">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 bg-[#2a1f18] rounded-lg flex items-center justify-center">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#E07B39" strokeWidth="2">
                          <path d="M13 10V3L4 14h7v7l9-11h-7z"/>
                        </svg>
                      </div>
                      <div>
                        <p className="text-white text-sm font-medium">Weekly Workout Plan</p>
                        <p className="text-[#555] text-xs">Personalized for your level</p>
                      </div>
                    </div>
                    <button
                      onClick={handleGetWorkout}
                      disabled={loadingWorkout}
                      className="bg-transparent border border-[#333] text-[#555] hover:border-[#E07B39]/50 hover:text-[#E07B39] text-xs px-3 h-7 rounded-lg transition-all disabled:opacity-40"
                    >
                      {loadingWorkout ? '...' : 'Regenerate'}
                    </button>
                  </div>
                  <div className="bg-[#141414] rounded-lg p-4 max-h-96 overflow-y-auto">
                    {formatPlan(workoutPlan)}
                  </div>
                </div>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-center anim-scale-in">
                  <div className="w-16 h-16 bg-[#2a1f18] rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#E07B39" strokeWidth="1.5">
                      <path d="M13 10V3L4 14h7v7l9-11h-7z"/>
                    </svg>
                  </div>
                  <p className="text-white text-sm font-medium mb-2">Get Your Workout Plan</p>
                  <p className="text-[#555] text-xs mb-6 max-w-xs">
                    AI will create a personalized 7-day workout plan based on your profile, fitness level and sports
                  </p>
                </div>
              )}
              <button
                onClick={handleGetWorkout}
                disabled={loadingWorkout}
                className="w-full h-11 bg-[#E07B39] hover:bg-[#c96d2e] text-white text-sm font-medium rounded-xl transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {loadingWorkout ? (
                  <>
                    <svg className="animate-spin" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                      <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
                    </svg>
                    Generating plan...
                  </>
                ) : (
                  <>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                      <path d="M13 10V3L4 14h7v7l9-11h-7z"/>
                    </svg>
                    {workoutPlan ? 'Generate New Plan' : 'Generate Plan'}
                  </>
                )}
              </button>
            </div>
          )}

          {/* Nutrition Plan */}
          {activeTab === 'Nutrition Plan' && (
            <div style={anim(0.3)} className="flex flex-col gap-4 flex-1">
              {nutritionPlan ? (
                <div className="bg-[#1c1c1e] border border-[#2a2a2a] rounded-xl p-4 flex-1">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 bg-[#1a2420] rounded-lg flex items-center justify-center">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#4CAF82" strokeWidth="2">
                          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                        </svg>
                      </div>
                      <div>
                        <p className="text-white text-sm font-medium">Nutrition Plan</p>
                        <p className="text-[#555] text-xs">Personalized for your goals</p>
                      </div>
                    </div>
                    <button
                      onClick={handleGetNutrition}
                      disabled={loadingNutrition}
                      className="bg-transparent border border-[#333] text-[#555] hover:border-[#4CAF82]/50 hover:text-[#4CAF82] text-xs px-3 h-7 rounded-lg transition-all disabled:opacity-40"
                    >
                      {loadingNutrition ? '...' : 'Regenerate'}
                    </button>
                  </div>
                  <div className="bg-[#141414] rounded-lg p-4 max-h-96 overflow-y-auto">
                    {formatPlan(nutritionPlan)}
                  </div>
                </div>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-center anim-scale-in">
                  <div className="w-16 h-16 bg-[#1a2420] rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#4CAF82" strokeWidth="1.5">
                      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                    </svg>
                  </div>
                  <p className="text-white text-sm font-medium mb-2">Get Your Nutrition Plan</p>
                  <p className="text-[#555] text-xs mb-6 max-w-xs">
                    AI will create a personalized nutrition plan based on your weight, height, goals and activity level
                  </p>
                </div>
              )}
              <button
                onClick={handleGetNutrition}
                disabled={loadingNutrition}
                className="w-full h-11 bg-[#4CAF82] hover:bg-[#3d9e6e] text-white text-sm font-medium rounded-xl transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {loadingNutrition ? (
                  <>
                    <svg className="animate-spin" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                      <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
                    </svg>
                    Generating plan...
                  </>
                ) : (
                  <>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                    </svg>
                    {nutritionPlan ? 'Generate New Plan' : 'Generate Plan'}
                  </>
                )}
              </button>
            </div>
          )}

          {/* AI Chat */}
          {activeTab === 'AI Chat' && (
            <div style={{...anim(0.3), minHeight: '400px'}} className="flex flex-col flex-1">

              {/* Messages */}
              <div className="relative flex-1 bg-[#1c1c1e] border border-[#2a2a2a] rounded-xl p-4 mb-3 overflow-y-auto flex flex-col gap-3" style={{ maxHeight: '400px' }}>

                {/* Clear history button */}
                {chatMessages.length > 0 && (
                  <button
                    onClick={handleClearHistory}
                    className="absolute top-3 right-3 text-[#444] hover:text-[#E05555] text-xs transition-colors flex items-center gap-1"
                  >
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <polyline points="3 6 5 6 21 6"/>
                      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
                      <path d="M10 11v6M14 11v6"/>
                    </svg>
                    Clear
                  </button>
                )}

                {chatMessages.length === 0 ? (
                  <div className="flex-1 flex flex-col items-center justify-center text-center py-8">
                    <div className="w-12 h-12 bg-[#2a1f18] rounded-full flex items-center justify-center mx-auto mb-3">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#E07B39" strokeWidth="1.5">
                        <path d="M12 2a2 2 0 0 1 2 2c0 .74-.4 1.39-1 1.73V7h1a7 7 0 0 1 7 7h1a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1h-1v1a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-1H2a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1h1a7 7 0 0 1 7-7h1V5.73c-.6-.34-1-.99-1-1.73a2 2 0 0 1 2-2z"/>
                        <circle cx="9" cy="14" r="1" fill="#E07B39" stroke="none"/>
                        <circle cx="15" cy="14" r="1" fill="#E07B39" stroke="none"/>
                      </svg>
                    </div>
                    <p className="text-white text-sm font-medium mb-1">Ask AI Anything</p>
                    <p className="text-[#444] text-xs max-w-xs">
                      Ask about training techniques, nutrition, recovery, sport tips and more
                    </p>
                    <div className="flex flex-col gap-2 mt-4 w-full max-w-xs">
                      {[
                        'Как улучшить скорость в теннисе?',
                        'What exercises for endurance?',
                        'Что есть перед тренировкой?',
                      ].map(suggestion => (
                        <button
                          key={suggestion}
                          onClick={() => setInput(suggestion)}
                          className="bg-[#252525] border border-[#333] text-[#666] text-xs px-3 py-2 rounded-lg hover:border-[#E07B39]/50 hover:text-[#aaa] transition-colors text-left"
                        >
                          {suggestion}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <>
                    {chatMessages.map((msg) => (
                      <div
                        key={msg.id}
                        className={`flex ${msg.role === 'user' ? 'justify-end' : 'items-end gap-2'}`}
                        style={{ animation: 'fadeUp 0.3s ease both' }}
                      >
                        {msg.role === 'ai' && (
                          <div className="w-7 h-7 rounded-full bg-[#2a1f18] border border-[#E07B39] flex items-center justify-center shrink-0">
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#E07B39" strokeWidth="2">
                              <path d="M12 2a2 2 0 0 1 2 2c0 .74-.4 1.39-1 1.73V7h1a7 7 0 0 1 7 7h1a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1h-1v1a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-1H2a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1h1a7 7 0 0 1 7-7h1V5.73c-.6-.34-1-.99-1-1.73a2 2 0 0 1 2-2z"/>
                            </svg>
                          </div>
                        )}
                        <div className={`max-w-xs px-4 py-2.5 rounded-2xl ${
                          msg.role === 'user'
                            ? 'bg-[#E07B39] rounded-br-sm'
                            : 'bg-[#252525] border border-[#333] rounded-bl-sm'
                        }`}>
                          <p className={`text-sm leading-relaxed ${msg.role === 'user' ? 'text-white' : 'text-[#ddd]'}`}>
                            {msg.content}
                          </p>
                          <p className={`text-xs mt-1 text-right ${msg.role === 'user' ? 'text-white/50' : 'text-[#444]'}`}>
                            {msg.time}
                          </p>
                        </div>
                      </div>
                    ))}

                    {/* Loading indicator */}
                    {loadingChat && (
                      <div className="flex items-end gap-2">
                        <div className="w-7 h-7 rounded-full bg-[#2a1f18] border border-[#E07B39] flex items-center justify-center shrink-0">
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#E07B39" strokeWidth="2">
                            <path d="M12 2a2 2 0 0 1 2 2c0 .74-.4 1.39-1 1.73V7h1a7 7 0 0 1 7 7h1a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1h-1v1a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-1H2a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1h1a7 7 0 0 1 7-7h1V5.73c-.6-.34-1-.99-1-1.73a2 2 0 0 1 2-2z"/>
                          </svg>
                        </div>
                        <div className="bg-[#252525] border border-[#333] px-4 py-3 rounded-2xl rounded-bl-sm">
                          <div className="flex gap-1">
                            <div className="w-1.5 h-1.5 bg-[#E07B39] rounded-full animate-bounce" style={{ animationDelay: '0s' }}></div>
                            <div className="w-1.5 h-1.5 bg-[#E07B39] rounded-full animate-bounce" style={{ animationDelay: '0.15s' }}></div>
                            <div className="w-1.5 h-1.5 bg-[#E07B39] rounded-full animate-bounce" style={{ animationDelay: '0.3s' }}></div>
                          </div>
                        </div>
                      </div>
                    )}
                    <div ref={messagesEndRef}/>
                  </>
                )}
              </div>

              {/* Input */}
              <div className="flex gap-3">
                <div className="flex-1 bg-[#1e1e1e] border border-[#2a2a2a] rounded-xl px-4 h-11 flex items-center focus-within:border-[#E07B39]/50 transition-colors">
                  <input
                    type="text"
                    value={input}
                    onChange={e => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Ask AI about fitness, nutrition, training..."
                    className="flex-1 bg-transparent text-white text-sm outline-none placeholder-[#444]"
                  />
                </div>
                <button
                  onClick={handleSendMessage}
                  disabled={!input.trim() || loadingChat}
                  className="w-11 h-11 rounded-xl bg-[#E07B39] hover:bg-[#c96d2e] flex items-center justify-center transition-all hover:scale-110 active:scale-95 disabled:opacity-40"
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                    <line x1="22" y1="2" x2="11" y2="13"/>
                    <polygon points="22 2 15 22 11 13 2 9 22 2"/>
                  </svg>
                </button>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  )
}

export default AiPage