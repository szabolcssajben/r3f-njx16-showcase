/**
 * Draggable floating panel component.
 *
 * Renders a translucent dark panel that the user can drag by its header.
 * Supports anchor-based positioning (computed once from viewport on first open)
 * and constrains position to the viewport to prevent going off-screen.
 */

'use client'

import { useState, useRef, useCallback, useEffect } from 'react'

export type PanelAnchor =
  | 'top-left'
  | 'top-right'
  | 'bottom-left'
  | 'bottom-right'

const PADDING = 16

function anchorToPosition(
  anchor: PanelAnchor,
  panelWidth: number,
  panelHeight: number,
): { x: number; y: number } {
  const vw = window.innerWidth
  const vh = window.innerHeight

  switch (anchor) {
    case 'top-left':
      return { x: PADDING, y: PADDING }
    case 'top-right':
      return { x: vw - panelWidth - PADDING, y: PADDING }
    case 'bottom-left':
      return { x: PADDING, y: vh - panelHeight - PADDING }
    case 'bottom-right':
      return { x: vw - panelWidth - PADDING, y: vh - panelHeight - PADDING }
  }
}

interface FloatingPanelProps {
  title: string
  children: React.ReactNode
  open: boolean
  onClose: () => void
  defaultPosition?: { x: number; y: number }
  anchor?: PanelAnchor
}

export default function FloatingPanel({
  title,
  children,
  open,
  onClose,
  defaultPosition,
  anchor,
}: FloatingPanelProps) {
  const [position, setPosition] = useState(
    defaultPosition ?? { x: PADDING, y: PADDING },
  )
  const [dragging, setDragging] = useState(false)
  const dragOffset = useRef({ x: 0, y: 0 })
  const panelRef = useRef<HTMLDivElement>(null)
  const anchored = useRef(false)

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

    if (anchor && !anchored.current) {
      anchored.current = true
      const pos = anchorToPosition(anchor, rect.width, rect.height)
      setPosition(pos)
      return
    }

    const maxX = window.innerWidth - rect.width
    const maxY = window.innerHeight - rect.height
    setPosition((prev) => ({
      x: Math.min(prev.x, maxX),
      y: Math.min(prev.y, maxY),
    }))
  }, [open, anchor])

  if (!open) return null

  return (
    <div
      ref={panelRef}
      className="fixed z-50 w-72 rounded-lg border border-zinc-200 bg-white/95 shadow-xl backdrop-blur-sm dark:border-white/10 dark:bg-zinc-900/95"
      style={{ left: position.x, top: position.y }}
    >
      <div
        className="flex cursor-grab items-center justify-between rounded-t-lg border-b border-zinc-200 px-3 py-2 active:cursor-grabbing dark:border-white/10"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
      >
        <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
          {title}
        </span>
        <button
          onClick={onClose}
          className="rounded px-1 text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-600 dark:text-zinc-500 dark:hover:bg-zinc-800 dark:hover:text-zinc-300"
        >
          ✕
        </button>
      </div>
      <div className="px-3 py-2">{children}</div>
    </div>
  )
}
