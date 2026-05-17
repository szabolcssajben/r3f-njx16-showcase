/**
 * Draggable floating panel component.
 *
 * Renders a translucent dark panel that the user can drag by its header.
 * Constrains position to the viewport to prevent it from going off-screen.
 */

'use client'

import { useState, useRef, useCallback, useEffect } from 'react'

interface FloatingPanelProps {
  title: string
  children: React.ReactNode
  open: boolean
  onClose: () => void
  defaultPosition?: { x: number; y: number }
}

export default function FloatingPanel({
  title,
  children,
  open,
  onClose,
  defaultPosition = { x: 16, y: 16 },
}: FloatingPanelProps) {
  const [position, setPosition] = useState(defaultPosition)
  const [dragging, setDragging] = useState(false)
  const dragOffset = useRef({ x: 0, y: 0 })
  const panelRef = useRef<HTMLDivElement>(null)

  const handlePointerDown = useCallback(
    (e: React.PointerEvent) => {
      if ((e.target as HTMLElement).closest('button, input, label')) return
      e.preventDefault()
      setDragging(true)
      dragOffset.current = {
        x: e.clientX - position.x,
        y: e.clientY - position.y,
      }
      ;(e.target as HTMLElement).setPointerCapture(e.pointerId)
    },
    [position],
  )

  const handlePointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (!dragging) return
      const newX = Math.max(0, e.clientX - dragOffset.current.x)
      const newY = Math.max(0, e.clientY - dragOffset.current.y)
      setPosition({ x: newX, y: newY })
    },
    [dragging],
  )

  const handlePointerUp = useCallback(() => {
    setDragging(false)
  }, [])

  useEffect(() => {
    if (!panelRef.current) return
    const rect = panelRef.current.getBoundingClientRect()
    const maxX = window.innerWidth - rect.width
    const maxY = window.innerHeight - rect.height
    setPosition((prev) => ({
      x: Math.min(prev.x, maxX),
      y: Math.min(prev.y, maxY),
    }))
  }, [open])

  if (!open) return null

  return (
    <div
      ref={panelRef}
      className="fixed z-50 w-72 rounded-lg border border-white/10 bg-zinc-900/95 shadow-xl backdrop-blur-sm"
      style={{ left: position.x, top: position.y }}
    >
      <div
        className="flex cursor-grab items-center justify-between rounded-t-lg border-b border-white/10 px-3 py-2 active:cursor-grabbing"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
      >
        <span className="text-xs font-medium text-zinc-300">{title}</span>
        <button
          onClick={onClose}
          className="rounded px-1 text-zinc-500 transition-colors hover:bg-zinc-800 hover:text-zinc-300"
        >
          ✕
        </button>
      </div>
      <div className="px-3 py-2">{children}</div>
    </div>
  )
}
