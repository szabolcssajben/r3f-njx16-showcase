/**
 * Toolbar for switching between translate, rotate, and scale transform modes.
 * Renders as a small floating bar overlaid on the canvas.
 */

'use client'

import { useSceneStore } from '@/store/useSceneStore'
import type { TransformMode } from '@/types/scene'

const modes: { mode: TransformMode; label: string; icon: string }[] = [
  { mode: 'translate', label: 'Move', icon: '⇔' },
  { mode: 'rotate', label: 'Rotate', icon: '↻' },
  { mode: 'scale', label: 'Scale', icon: '⤢' },
]

export default function TransformToolbar() {
  const transformMode = useSceneStore((s) => s.transformMode)
  const setTransformMode = useSceneStore((s) => s.setTransformMode)

  return (
    <div className="flex items-center gap-1 rounded-lg border border-zinc-200 bg-white/90 p-1 backdrop-blur-sm dark:border-white/10 dark:bg-zinc-900/90">
      {modes.map(({ mode, label, icon }) => (
        <button
          key={mode}
          onClick={() => setTransformMode(mode)}
          title={label}
          className={`rounded-md px-3 py-1.5 text-sm transition-colors ${
            transformMode === mode
              ? 'bg-blue-600 text-white'
              : 'text-zinc-500 hover:bg-zinc-100 hover:text-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-200'
          }`}
        >
          <span className="text-base">{icon}</span>
          <span className="ml-1 hidden text-xs sm:inline">{label}</span>
        </button>
      ))}
    </div>
  )
}
