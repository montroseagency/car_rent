"use client"

/**
 * useSocket — connects to the VELOX real-time service
 * Returns a stable socket instance. Authenticates via JWT stored in localStorage.
 * Disconnects on unmount.
 */

import { useEffect, useRef, useCallback } from "react"
import { io, Socket } from "socket.io-client"

const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL || "http://localhost:3001"

type EventMap = Record<string, (data: unknown) => void>

interface UseSocketOptions {
  /** Subscribe to these events on mount. Key = event name, value = handler. */
  events?: EventMap
  /** Auto-join these room IDs after connection. */
  rooms?: string[]
  /** Skip connecting (e.g. user not authenticated). */
  disabled?: boolean
}

export function useSocket(options: UseSocketOptions = {}) {
  const { events = {}, rooms = [], disabled = false } = options
  const socketRef = useRef<Socket | null>(null)

  useEffect(() => {
    if (disabled) return

    const token =
      typeof window !== "undefined" ? localStorage.getItem("velox_access") : null

    if (!token) return

    const socket = io(SOCKET_URL, {
      auth: { token },
      transports: ["websocket"],
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    })

    socketRef.current = socket

    socket.on("connect", () => {
      console.log("[socket] connected:", socket.id)
      // Auto-join requested rooms
      rooms.forEach((room_id) => socket.emit("join_room", { room_id }))
    })

    socket.on("connect_error", (err) => {
      console.warn("[socket] connection error:", err.message)
    })

    // Register custom event listeners
    Object.entries(events).forEach(([event, handler]) => {
      socket.on(event, handler)
    })

    return () => {
      Object.entries(events).forEach(([event, handler]) => {
        socket.off(event, handler)
      })
      socket.disconnect()
      socketRef.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [disabled])

  const emit = useCallback((event: string, data?: unknown) => {
    socketRef.current?.emit(event, data)
  }, [])

  const joinRoom = useCallback((room_id: string) => {
    socketRef.current?.emit("join_room", { room_id })
  }, [])

  const leaveRoom = useCallback((room_id: string) => {
    socketRef.current?.emit("leave_room", { room_id })
  }, [])

  const sendTyping = useCallback((room_id: string, is_typing: boolean) => {
    socketRef.current?.emit("typing", { room_id, is_typing })
  }, [])

  const markRead = useCallback((room_id: string, message_ids: string[]) => {
    socketRef.current?.emit("mark_read", { room_id, message_ids })
  }, [])

  return {
    socket: socketRef.current,
    emit,
    joinRoom,
    leaveRoom,
    sendTyping,
    markRead,
    isConnected: () => socketRef.current?.connected ?? false,
  }
}
