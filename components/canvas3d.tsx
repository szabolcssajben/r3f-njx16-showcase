/**
 * Main R3F Canvas component with dynamic environment, configurable lights,
 * ground grid, orbit controls, and editing features (selection, transform gizmos).
 * Renders both GLB models and spawned primitives.
 */

'use client'

import { useState, useCallback } from 'react'
import { Canvas } from '@react-three/fiber'
import { Bounds, Environment, OrbitControls, Line } from '@react-three/drei'
import { VSMShadowMap } from 'three'
import ModelRenderer from './modelRenderer'
import PrimitiveRenderer from './primitiveRenderer'
import SceneGizmo from './sceneGizmo'
import { useSceneStore } from '@/store/useSceneStore'
import type { Object3D } from 'three'

interface Canvas3dProps {
  modelUrl?: string | null
}

function LightHelpers() {
  const directionalLight = useSceneStore((s) => s.directionalLight)
  const pointLight = useSceneStore((s) => s.pointLight)

  const dirPos = directionalLight.position
  const dirEnd: [number, number, number] = [
    dirPos[0] * 0.75,
    dirPos[1] * 0.75,
    dirPos[2] * 0.75,
  ]

  return (
    <group>
      <mesh position={dirPos}>
        <sphereGeometry args={[0.15, 12, 12]} />
        <meshBasicMaterial color={directionalLight.color} />
      </mesh>
      <Line
        points={[dirPos, dirEnd]}
        color={directionalLight.color}
        lineWidth={2}
      />
      <mesh position={pointLight.position}>
        <sphereGeometry args={[0.12, 12, 12]} />
        <meshBasicMaterial color={pointLight.color} />
      </mesh>
    </group>
  )
}

function SceneLighting() {
  const environment = useSceneStore((s) => s.environment)
  const directionalLight = useSceneStore((s) => s.directionalLight)
  const pointLight = useSceneStore((s) => s.pointLight)

  return (
    <>
      {environment.customHdrUrl ? (
        <Environment files={environment.customHdrUrl} background />
      ) : (
        <Environment preset={environment.preset} background />
      )}
      <ambientLight intensity={0.3} />
      <directionalLight
        color={directionalLight.color}
        intensity={directionalLight.intensity}
        position={directionalLight.position}
        castShadow={directionalLight.castShadow}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-far={50}
        shadow-camera-left={-10}
        shadow-camera-right={10}
        shadow-camera-top={10}
        shadow-camera-bottom={-10}
      />
      <pointLight
        color={pointLight.color}
        intensity={pointLight.intensity}
        position={pointLight.position}
        castShadow={pointLight.castShadow}
      />
      <LightHelpers />
    </>
  )
}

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
      onCreated={({ gl }) => {
        gl.shadowMap.enabled = true
        gl.shadowMap.type = VSMShadowMap
      }}
    >
      <SceneLighting />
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
