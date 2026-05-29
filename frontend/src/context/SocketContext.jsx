import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { io } from 'socket.io-client'

const SocketContext = createContext(null)

export function SocketProvider({ children }) {
  const socketRef = useRef(null)
  const [connected, setConnected] = useState(false)

  useEffect(() => {
    // Connect directly to backend — no proxy (avoids Vite WS proxy errors)
    const socket = io('http://localhost:5000', {
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 5,
    })
    socketRef.current = socket
    socket.on('connect',    () => setConnected(true))
    socket.on('disconnect', () => setConnected(false))
    socket.on('connect_error', () => setConnected(false))
    return () => { socket.disconnect() }
  }, [])

  const emit = (event, data) => socketRef.current?.emit(event, data)
  const on   = (event, fn)  => socketRef.current?.on(event, fn)
  const off  = (event, fn)  => socketRef.current?.off(event, fn)

  return (
    <SocketContext.Provider value={{ connected, emit, on, off }}>
      {children}
    </SocketContext.Provider>
  )
}

export function useSocket() { return useContext(SocketContext) }
export default SocketContext
