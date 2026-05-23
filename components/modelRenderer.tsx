/**
 * Renders a loaded GLB model inside the R3F scene.
 *
 * Traverses the scene graph to discover all meshes, registers them
 * in the scene store, and attaches click handlers for per-mesh selection.
 * Syncs transform changes from the store back to Three.js objects each frame,
 * unless a gizmo drag is in progress (to avoid feedback loops).
 * Handles visibility for deleted GLB meshes.
 */

'use client'

import { useRef, useEffect, useCallback } from 'react'
import { useGLTF } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import type { ThreeEvent } from '@react-three/fiber'
import { useSceneStore } from '@/store/useSceneStore'
import { Box3 } from 'three'
import type { Object3D, Mesh } from 'three'
import type { SceneObject } from '@/types/scene'

const meshIdFromPathCache = new WeakMap<Mesh, string>()

function meshIdFromPath(root: Object3D, mesh: Mesh): string {
  if (meshIdFromPathCache.has(mesh)) return meshIdFromPathCache.get(mesh)!
  const path: string[] = []
  let current: Object3D | null = mesh
  while (current && current !== root) {
    path.unshift(current.name || `Unnamed_${current.uuid.slice(0, 6)}`)
    current = current.parent
  }
  const result = path.join('/')
  meshIdFromPathCache.set(mesh, result)
  return result
}

function collectMeshes(root: Object3D): Mesh[] {
  const meshes: Mesh[] = []
  root.traverse((child) => {
    if ((child as Mesh).isMesh) {
      meshes.push(child as Mesh)
    }
  })
  return meshes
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

export { findObjectByPath }

let gizmoDragging = false

/** Called by SceneGizmo to signal drag state. */
export function setGizmoDragging(value: boolean) {
  gizmoDragging = value
}

interface ModelRendererProps {
  url: string
  onRootReady: (obj: Object3D | null) => void
}

export default function ModelRenderer({
  url,
  onRootReady,
}: ModelRendererProps) {
  const { scene } = useGLTF(url)
  const groupRef = useRef<Object3D>(null)
  const registered = useRef(false)
  const discoveredMeshPaths = useRef<Set<string>>(new Set())
  const yOffApplied = useRef(false)

  const setSceneObjects = useSceneStore((s) => s.setSceneObjects)
  const selectObject = useSceneStore((s) => s.selectObject)
  const selectedObjectId = useSceneStore((s) => s.selectedObjectId)
  const sceneObjects = useSceneStore((s) => s.sceneObjects)

  useEffect(() => {
    if (registered.current) return
    registered.current = true

    onRootReady(scene)

    const meshes = collectMeshes(scene)
    const objects: SceneObject[] = meshes.map((mesh) => {
      const path = meshIdFromPath(scene, mesh)
      discoveredMeshPaths.current.add(path)
      const t = {
        position: mesh.position.toArray() as [number, number, number],
        rotation: [mesh.rotation.x, mesh.rotation.y, mesh.rotation.z] as [
          number,
          number,
          number,
        ],
        scale: mesh.scale.toArray() as [number, number, number],
      }
      return {
        id: path,
        name: mesh.name || path.split('/').pop() || 'Mesh',
        meshPath: path,
        transform: { ...t },
        originalTransform: { ...t },
        source: 'glb' as const,
      }
    })

    setSceneObjects(objects)

    return () => {
      registered.current = false
      onRootReady(null)
    }
  }, [scene, setSceneObjects, onRootReady])

  useFrame(() => {
    if (!yOffApplied.current && groupRef.current) {
      const box = new Box3().setFromObject(scene)
      const minY = box.min.y
      if (minY !== 0 && isFinite(minY)) {
        groupRef.current.position.y = -minY
      }
      yOffApplied.current = true
    }

    if (gizmoDragging) return
    const activeIds = new Set(sceneObjects.map((o) => o.id))
    for (const meshPath of discoveredMeshPaths.current) {
      const threeObj = findObjectByPath(scene, meshPath)
      if (!threeObj) continue
      if (!activeIds.has(meshPath)) {
        threeObj.visible = false
        continue
      }
      threeObj.visible = true
      const obj = sceneObjects.find((o) => o.id === meshPath)
      if (!obj) continue
      const { position, rotation, scale } = obj.transform
      threeObj.position.set(position[0], position[1], position[2])
      threeObj.rotation.set(rotation[0], rotation[1], rotation[2])
      threeObj.scale.set(scale[0], scale[1], scale[2])
    }
  })

  const handleClick = useCallback(
    (e: ThreeEvent<MouseEvent>) => {
      e.stopPropagation()
      if (!groupRef.current) return
      const mesh = e.object as Mesh
      if (!mesh.isMesh) return
      const path = meshIdFromPath(scene, mesh)
      selectObject(path === selectedObjectId ? null : path)
    },
    [scene, selectObject, selectedObjectId],
  )

  const handlePointerMissed = useCallback(() => {
    selectObject(null)
  }, [selectObject])

  return (
    <group
      ref={groupRef}
      position={[0, 0, 0]}
      onClick={handleClick}
      onPointerMissed={handlePointerMissed}
    >
      <primitive object={scene} />
    </group>
  )
}
