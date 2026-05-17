/**
 * Renders drei TransformControls on the currently selected mesh.
 * Syncs gizmo drag changes back to the scene store in real-time.
 * Disables orbit controls while dragging and signals the model renderer
 * to skip store-to-three sync to prevent feedback loops.
 */

'use client'

import { useRef, useEffect, useMemo } from 'react'
import { TransformControls } from '@react-three/drei'
import { useSceneStore } from '@/store/useSceneStore'
import { setGizmoDragging } from './modelRenderer'
import type { Object3D } from 'three'

/** Extended type for TransformControls runtime API that three-stdlib types omit. */
interface TransformControlsApi {
  object: Object3D
  getOrbitControls: () => { enabled: boolean } | undefined
  addEventListener: (type: string, cb: (e: { value: boolean }) => void) => void
  removeEventListener: (
    type: string,
    cb: (e: { value: boolean }) => void,
  ) => void
}

interface SceneGizmoProps {
  rootObject: Object3D
}

function findObjectByPath(root: Object3D, path: string): Object3D | null {
  const parts = path.split('/')
  let current: Object3D | null = root
  for (const part of parts) {
    current = current.children.find((c) => c.name === part) ?? null
    if (!current) return null
  }
  return current
}

export default function SceneGizmo({ rootObject }: SceneGizmoProps) {
  const selectedObjectId = useSceneStore((s) => s.selectedObjectId)
  const transformMode = useSceneStore((s) => s.transformMode)
  const updateTransform = useSceneStore((s) => s.updateTransform)
  const controlsRef = useRef<TransformControlsApi>(null)

  const target = useMemo(() => {
    if (!selectedObjectId) return null
    return findObjectByPath(rootObject, selectedObjectId)
  }, [selectedObjectId, rootObject])

  useEffect(() => {
    const controls = controlsRef.current
    if (!controls) return

    const onDraggingChanged = (event: { value: boolean }) => {
      setGizmoDragging(event.value)
      const orbitControls = controls.getOrbitControls?.()
      if (orbitControls) {
        orbitControls.enabled = !event.value
      }
    }

    controls.addEventListener('dragging-changed', onDraggingChanged)
    return () => {
      controls.removeEventListener('dragging-changed', onDraggingChanged)
      setGizmoDragging(false)
    }
  }, [target])

  const handleChange = () => {
    const controls = controlsRef.current
    if (!controls || !selectedObjectId) return
    const obj = controls.object
    if (!obj) return
    updateTransform(selectedObjectId, {
      position: obj.position.toArray() as [number, number, number],
      rotation: [obj.rotation.x, obj.rotation.y, obj.rotation.z],
      scale: obj.scale.toArray() as [number, number, number],
    })
  }

  if (!target) return null

  return (
    <TransformControls
      ref={controlsRef as React.Ref<never>}
      object={target}
      mode={transformMode}
      onChange={handleChange}
    />
  )
}
