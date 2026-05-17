/**
 * Utility hook for finding the selected mesh by path.
 * Used by gizmo and highlight systems.
 */

'use client'

import { useMemo } from 'react'
import { useSceneStore } from '@/store/useSceneStore'

export function useSelectedObject() {
  const selectedObjectId = useSceneStore((s) => s.selectedObjectId)
  const sceneObjects = useSceneStore((s) => s.sceneObjects)

  return useMemo(
    () => sceneObjects.find((o) => o.id === selectedObjectId) ?? null,
    [sceneObjects, selectedObjectId],
  )
}
