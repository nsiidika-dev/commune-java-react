import { useEffect, useRef, useCallback } from 'react'
import { Client, IMessage } from '@stomp/stompjs'
import SockJS from 'sockjs-client'
import { getAccessToken } from '../api/client'

type Handler = (payload: unknown) => void

export function useWebSocket(
  subscriptions: Record<string, Handler>,
  enabled = true
) {
  const clientRef = useRef<Client | null>(null)
  const subscriptionsRef = useRef(subscriptions)
  subscriptionsRef.current = subscriptions

  const connect = useCallback(() => {
    const token = getAccessToken()
    if (!token || !enabled) return

    const stompClient = new Client({
      webSocketFactory: () => new SockJS('/ws'),
      connectHeaders: { Authorization: `Bearer ${token}` },
      reconnectDelay: 5000,
      onConnect: () => {
        Object.entries(subscriptionsRef.current).forEach(([dest, handler]) => {
          stompClient.subscribe(dest, (msg: IMessage) => {
            try {
              handler(JSON.parse(msg.body))
            } catch {
              handler(msg.body)
            }
          })
        })
      },
      onStompError: (frame) => {
        console.warn('STOMP error:', frame.headers['message'])
      },
    })

    stompClient.activate()
    clientRef.current = stompClient
  }, [enabled])

  useEffect(() => {
    connect()
    return () => {
      clientRef.current?.deactivate()
      clientRef.current = null
    }
  }, [connect])

  return clientRef
}
