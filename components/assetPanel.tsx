/**
 * Floating asset panel for spawning primitives into the scene.
 *
 * Displays a grid of primitive shape buttons. Clicking one spawns
 * the corresponding primitive at the origin with a random pastel color.
 */

'use client'

import { useCallback } from 'react'
import FloatingPanel from './floatingPanel'
import { useSceneStore } from '@/store/useSceneStore'
import { randomPastelColor } from '@/lib/colors'
import type { PrimitiveType } from '@/types/scene'

interface PrimitiveOption {
  type: PrimitiveType
  label: string
  icon: React.ReactNode
}

const PRIMITIVES: PrimitiveOption[] = [
  {
    type: 'box',
    label: 'Box',
    icon: (
      <svg
        viewBox="0 0 24 24"
        className="h-5 w-5"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.5}
      >
        <path d="M12 2L2 7v10l10 5 10-5V7L12 2z" />
        <path d="M12 22V12" />
        <path d="M22 7L12 12 2 7" />
      </svg>
    ),
  },
  {
    type: 'sphere',
    label: 'Sphere',
    icon: (
      <svg
        viewBox="0 0 24 24"
        className="h-5 w-5"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.5}
      >
        <circle cx="12" cy="12" r="10" />
        <ellipse cx="12" cy="12" rx="10" ry="4" />
        <ellipse cx="12" cy="12" rx="4" ry="10" />
      </svg>
    ),
  },
  {
    type: 'cylinder',
    label: 'Cylinder',
    icon: (
      <svg
        viewBox="0 0 24 24"
        className="h-5 w-5"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.5}
      >
        <ellipse cx="12" cy="5" rx="8" ry="3" />
        <ellipse cx="12" cy="19" rx="8" ry="3" />
        <path d="M4 5v14" />
        <path d="M20 5v14" />
      </svg>
    ),
  },
  {
    type: 'cone',
    label: 'Cone',
    icon: (
      <svg
        viewBox="0 0 24 24"
        className="h-5 w-5"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.5}
      >
        <path d="M12 2L4 20h16L12 2z" />
        <ellipse cx="12" cy="20" rx="8" ry="2.5" />
      </svg>
    ),
  },
  {
    type: 'torus',
    label: 'Torus',
    icon: (
      <svg
        viewBox="0 0 24 24"
        className="h-5 w-5"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.5}
      >
        <ellipse cx="12" cy="12" rx="10" ry="4" />
        <ellipse cx="12" cy="12" rx="4" ry="1.5" />
        <path d="M2 12c0-2 2-3.5 4-3.5" />
        <path d="M22 12c0-2-2-3.5-4-3.5" />
        <path d="M2 12c0 2 2 3.5 4 3.5" />
        <path d="M22 12c0 2-2 3.5-4 3.5" />
      </svg>
    ),
  },
]

export default function AssetPanel() {
  const addSceneObject = useSceneStore((s) => s.addSceneObject)
  const assetPanelOpen = useSceneStore((s) => s.assetPanelOpen)
  const setAssetPanelOpen = useSceneStore((s) => s.setAssetPanelOpen)

  const handleSpawn = useCallback(
    (type: PrimitiveType) => {
      addSceneObject({
        name: type.charAt(0).toUpperCase() + type.slice(1),
        meshPath: '',
        transform: {
          position: [0, 0, 0],
          rotation: [0, 0, 0],
          scale: [1, 1, 1],
        },
        originalTransform: {
          position: [0, 0, 0],
          rotation: [0, 0, 0],
          scale: [1, 1, 1],
        },
        source: 'primitive',
        primitiveType: type,
        color: randomPastelColor(),
      })
    },
    [addSceneObject],
  )

  return (
    <FloatingPanel
      title="Add Asset"
      open={assetPanelOpen}
      onClose={() => setAssetPanelOpen(false)}
      anchor="bottom-left"
    >
      <div className="grid grid-cols-3 gap-1.5">
        {PRIMITIVES.map(({ type, label, icon }) => (
          <button
            key={type}
            onClick={() => handleSpawn(type)}
            className="flex flex-col items-center gap-1 rounded-md border border-zinc-200 px-2 py-2 text-zinc-500 transition-colors hover:border-zinc-300 hover:bg-zinc-100 hover:text-zinc-700 dark:border-white/10 dark:text-zinc-400 dark:hover:border-white/20 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
          >
            {icon}
            <span className="text-[10px]">{label}</span>
          </button>
        ))}
      </div>
    </FloatingPanel>
  )
}
