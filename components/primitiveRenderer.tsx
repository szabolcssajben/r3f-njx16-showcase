/**
 * Renders all primitive objects from the scene store as declarative
 * Three.js meshes. Each primitive is registered in the object registry
 * so that SceneGizmo can find it for transform controls.
 */

'use client'

import { useRef, useEffect, useCallback } from 'react'
import type { ThreeEvent } from '@react-three/fiber'
import { useShallow } from 'zustand/react/shallow'
import { useSceneStore } from '@/store/useSceneStore'
import {
  registerPrimitive,
  unregisterPrimitive,
} from './primitiveObjectRegistry'
import type { Mesh } from 'three'
import type { SceneObject } from '@/types/scene'

function PrimitiveGeometry({ type }: { type: SceneObject['primitiveType'] }) {
  switch (type) {
    case 'box':
      return <boxGeometry />
    case 'sphere':
      return <sphereGeometry args={[0.5, 32, 32]} />
    case 'cylinder':
      return <cylinderGeometry args={[0.5, 0.5, 1, 32]} />
    case 'cone':
      return <coneGeometry args={[0.5, 1, 32]} />
    case 'torus':
      return <torusGeometry args={[0.4, 0.15, 16, 48]} />
  }
}

function PrimitiveItem({ obj }: { obj: SceneObject }) {
  const meshRef = useRef<Mesh>(null)
  const selectObject = useSceneStore((s) => s.selectObject)
  const selectedObjectId = useSceneStore((s) => s.selectedObjectId)

  useEffect(() => {
    if (meshRef.current) {
      registerPrimitive(obj.id, meshRef.current)
    }
    return () => {
      unregisterPrimitive(obj.id)
    }
  }, [obj.id])

  const handleClick = useCallback(
    (e: ThreeEvent<MouseEvent>) => {
      e.stopPropagation()
      selectObject(obj.id === selectedObjectId ? null : obj.id)
    },
    [obj.id, selectObject, selectedObjectId],
  )

  return (
    <mesh
      ref={meshRef}
      position={obj.transform.position}
      rotation={obj.transform.rotation}
      scale={obj.transform.scale}
      onClick={handleClick}
    >
      <PrimitiveGeometry type={obj.primitiveType} />
      <meshStandardMaterial color={obj.color ?? '#cccccc'} />
    </mesh>
  )
}

export default function PrimitiveRenderer() {
  const sceneObjects = useSceneStore(
    useShallow((s) => s.sceneObjects.filter((o) => o.source === 'primitive')),
  )
  const selectObject = useSceneStore((s) => s.selectObject)

  const handlePointerMissed = useCallback(() => {
    selectObject(null)
  }, [selectObject])

  return (
    <group onPointerMissed={handlePointerMissed}>
      {sceneObjects.map((obj) => (
        <PrimitiveItem key={obj.id} obj={obj} />
      ))}
    </group>
  )
}
