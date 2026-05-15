import { useEffect, useRef, useState, useCallback } from 'react'

const WS_URL = import.meta.env.VITE_API_URL?.replace('https', 'wss').replace('/api/v1', '') || 'wss://fitnessapplication-production.up.railway.app'

export const useWebSocket = (token) => {
  const ws = useRef(null)
  const [connected, setConnected] = useState(false)
  const [messages, setMessages] = useState([])
  const reconnectTimeout = useRef(null)

  const connect = useCallback(() => {
    if (!token) return
    if (ws.current?.readyState === WebSocket.OPEN) return

    ws.current = new WebSocket(`${WS_URL}/api/v1/ws/chat?token=${token}`)

    ws.current.onopen = () => {
      setConnected(true)
      console.log('WebSocket connected!')
      if (reconnectTimeout.current) {
        clearTimeout(reconnectTimeout.current)
      }
    }

    ws.current.onmessage = (event) => {
      const data = JSON.parse(event.data)
      setMessages(prev => [...prev, {
        id: Date.now(),
        sender_id: data.sender_id,
        receiver_id: data.receiver_id,
        content: data.content,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        incoming: true,
      }])
    }

    ws.current.onclose = () => {
      setConnected(false)
      // Переподключение через 3 секунды
      reconnectTimeout.current = setTimeout(() => {
        connect()
      }, 3000)
    }

    ws.current.onerror = () => {
      setConnected(false)
      ws.current?.close()
    }
  }, [token])

  useEffect(() => {
    connect()
    return () => {
      clearTimeout(reconnectTimeout.current)
      ws.current?.close()
    }
  }, [connect])

  const sendMessage = useCallback((receiverId, content) => {
    if (!ws.current || ws.current.readyState !== WebSocket.OPEN) return
    ws.current.send(JSON.stringify({
      receiver_id: receiverId,
      content,
    }))
  }, [])

  return { connected, messages, sendMessage, setMessages }
}