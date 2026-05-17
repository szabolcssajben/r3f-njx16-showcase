/**
 * Main R3F Canvas component with a studio environment, ground grid,
 * orbit controls, and editing features (selection highlight, transform gizmos).
 * Renders both GLB models and spawned primitives.
 */

'use client'

import { useState, useCallback } from 'react'
import { Canvas } from '@react-three/fiber'
import { Bounds, Environment, OrbitControls } from '@react-three/drei'
import ModelRenderer from './modelRenderer'
import PrimitiveRenderer from './primitiveRenderer'
import SceneGizmo from './sceneGizmo'
import type { Object3D } from 'three'

interface Canvas3dProps {
  modelUrl?: string | null
}

/** The 3D canvas with studio lighting, grid, orbit controls, and editing features. */
export default function Canvas3d({ modelUrl }: Canvas3dProps) {
  const [rootObject, setRootObject] = useState<Object3D | null>(null)

  const handleRootReady = useCallback((obj: Object3D | null) => {
    setRootObject(obj)
  }, [])

  return (
    <Canvas
      camera={{ position: [5, 5, 5], fov: 50 }}
      style={{ width: '100%', height: '100%' }}
      gl={{ antialias: true }}
    >
      <Environment preset="studio" background />
      <ambientLight intensity={0.5} />
      <gridHelper args={[10, 10, '#444444', '#222222']} />
      {modelUrl && (
        <Bounds fit margin={1.2}>
          <ModelRenderer url={modelUrl} onRootReady={handleRootReady} />
        </Bounds>
      )}
      <PrimitiveRenderer />
      {rootObject && <SceneGizmo rootObject={rootObject} />}
      <OrbitControls makeDefault enableDamping />
    </Canvas>
  )
}
