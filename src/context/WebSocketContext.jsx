import { createContext, useContext, useEffect, useRef, useState } from 'react'

const WebSocketContext = createContext(null)

export function WebSocketProvider({ children }) {
  const clientRef  = useRef(null)
  const subsRef    = useRef({})
  const pendingRef = useRef([])
  const [connected, setConnected] = useState(false)

  useEffect(() => {
    let client

    async function initWebSocket() {
      try {
        const { Client } = await import('@stomp/stompjs')

        client = new Client({
          brokerURL: "ws://localhost:8080/ws",
          reconnectDelay: 4000,

          onConnect: () => {
            console.log("WS Connected")
            setConnected(true)

            pendingRef.current.forEach(({ topic, cb }) => {
              _subscribe(topic, cb)
            })
            pendingRef.current = []
          },

          onDisconnect: () => {
            console.log("WS Disconnected")
            setConnected(false)
          },

          onStompError: (frame) => {
            console.error('STOMP error', frame)
          },
        })

        client.activate()
        clientRef.current = client

      } catch (err) {
        console.error("WebSocket init failed:", err)
      }
    }

    initWebSocket()

    return () => {
      client?.deactivate()
    }
  }, [])

  const _subscribe = (topic, callback) => {
    if (!clientRef.current || subsRef.current[topic]) return

    const sub = clientRef.current.subscribe(topic, (msg) => {
      try {
        callback(JSON.parse(msg.body))
      } catch (e) {
        console.error('WS parse error', e)
      }
    })

    subsRef.current[topic] = sub
  }

  const subscribe = (auctionId, callback) => {
    const topic = `/topic/auction/${auctionId}`

    if (clientRef.current?.connected) {
      _subscribe(topic, callback)
    } else {
      pendingRef.current.push({ topic, cb: callback })
    }
  }

  const unsubscribe = (auctionId) => {
    const topic = `/topic/auction/${auctionId}`

    if (subsRef.current[topic]) {
      subsRef.current[topic].unsubscribe()
      delete subsRef.current[topic]
    }
  }

  return (
    <WebSocketContext.Provider value={{ connected, subscribe, unsubscribe }}>
      {children}
    </WebSocketContext.Provider>
  )
}

export const useWebSocket = () => useContext(WebSocketContext)