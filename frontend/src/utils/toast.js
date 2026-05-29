import { useState, useCallback } from 'react'

let toastId = 0
const handlers = new Set()

export function addToast(message, type = 'success') {
  const id = ++toastId
  handlers.forEach(h => h({ id, message, type }))
  return id
}

export function useToast() {
  const [toasts, setToasts] = useState([])
  const registerHandler = useCallback((fn) => {
    handlers.add(fn)
    return () => handlers.delete(fn)
  }, [])
  return { toasts, setToasts, registerHandler }
}
