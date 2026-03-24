import { useEffect, useRef, useState, useCallback } from 'react'

const WS_URL = 'ws://fitness-app-production-6dca.up.railway.app/api/v1/ws/chat'

export const useWebSocket = (token) => {
  const ws = useRef(null)
  const [connected, setConnected] = useState(false)
  const [messages, setMessages] = useState([])

  useEffect(() => {
    if (!token) return

    ws.current = new WebSocket(`${WS_URL}?token=${token}`)

    ws.current.onopen = () => {
      setConnected(true)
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
    }

    ws.current.onerror = (err) => {
      console.error('WebSocket error:', err)
      setConnected(false)
    }

    return () => {
      ws.current?.close()
    }
  }, [token])

  const sendMessage = useCallback((receiverId, content) => {
    if (!ws.current || ws.current.readyState !== WebSocket.OPEN) return
    ws.current.send(JSON.stringify({
      receiver_id: receiverId,
      content,
    }))
  }, [])

  return { connected, messages, sendMessage, setMessages }
}