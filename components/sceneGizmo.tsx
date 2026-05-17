/**
 * Renders drei TransformControls on the currently selected object.
 *
 * Supports both GLB meshes (looked up by path in the scene graph)
 * and primitives (looked up via the primitive object registry).
 * Syncs gizmo drag changes back to the scene store in real-time.
 */

'use client'

import { useRef, useEffect, useMemo } from 'react'
import { TransformControls } from '@react-three/drei'
import { useSceneStore } from '@/store/useSceneStore'
import { setGizmoDragging } from './modelRenderer'
import { findObjectByPath } from './modelRenderer'
import { getPrimitiveObject } from './primitiveObjectRegistry'
import type { Object3D } from 'three'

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

export default function SceneGizmo({ rootObject }: SceneGizmoProps) {
  const selectedObjectId = useSceneStore((s) => s.selectedObjectId)
  const sceneObjects = useSceneStore((s) => s.sceneObjects)
  const transformMode = useSceneStore((s) => s.transformMode)
  const updateTransform = useSceneStore((s) => s.updateTransform)
  const controlsRef = useRef<TransformControlsApi>(null)

  const selectedObject = useMemo(
    () => sceneObjects.find((o) => o.id === selectedObjectId),
    [sceneObjects, selectedObjectId],
  )

  const target = useMemo(() => {
    if (!selectedObjectId || !selectedObject) return null
    if (selectedObject.source === 'primitive') {
      return getPrimitiveObject(selectedObjectId) ?? null
    }
    return findObjectByPath(rootObject, selectedObject.meshPath)
  }, [selectedObjectId, selectedObject, rootObject])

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
