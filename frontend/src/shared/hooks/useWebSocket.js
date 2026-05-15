import { useEffect, useRef, useState } from 'react'

export const useWebSocket = (token) => {
  const ws = useRef(null)
  const [connected, setConnected] = useState(false)
  const [messages, setMessages] = useState([])

  useEffect(() => {
    if (!token) return

    const WS_URL = 'wss://fitnessapplication-production.up.railway.app'
    const wsUrl = `${WS_URL}/api/v1/ws/chat?token=${token}`

    ws.current = new WebSocket(wsUrl)

    ws.current.onopen = () => {
      console.log('WebSocket connected')
      setConnected(true)
    }

    ws.current.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data)
        console.log('WS message:', data)
        setMessages(prev => [...prev, {
          id: data.id || Date.now(),
          sender_id: data.sender_id,
          receiver_id: data.receiver_id,
          content: data.content,
          incoming: true,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        }])
      } catch (e) {
        console.error('Parse error:', e)
      }
    }

    ws.current.onerror = (error) => {
      console.error('WebSocket error:', error)
      setConnected(false)
    }

    ws.current.onclose = () => {
      console.log('WebSocket disconnected')
      setConnected(false)
    }

    return () => {
      if (ws.current) ws.current.close()
    }
  }, [token])

  const sendMessage = (receiverId, content) => {
    if (ws.current && ws.current.readyState === WebSocket.OPEN) {
      ws.current.send(JSON.stringify({
        receiver_id: receiverId,
        content: content,
      }))
    } else {
      console.warn('WebSocket not connected')
    }
  }

  return { connected, messages, sendMessage }
}