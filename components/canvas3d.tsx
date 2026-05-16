'use client'

import { Canvas } from '@react-three/fiber'
import { Environment, OrbitControls } from '@react-three/drei'

/**
 * Using the basic studio background, this loads a basic 10x10 grid on the plane.
 * The basic canvas with traditional orbit controls.
 * @returns <Canvas></Canvas>
 */
export default function Canvas3d() {
  return (
    <Canvas
      camera={{ position: [5, 5, 5], fov: 50 }}
      style={{ width: '100%', height: '100%' }}
      gl={{ antialias: true }}
    >
      <Environment preset="studio" background />
      <ambientLight intensity={0.5} />
      <gridHelper args={[10, 10, '#444444', '#222222']} />
      <OrbitControls makeDefault enableDamping />
    </Canvas>
  )
}
