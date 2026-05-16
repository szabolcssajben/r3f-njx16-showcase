/**
 * Main R3F Canvas component with a studio environment, ground grid,
 * and orbit controls. When a model URL is provided, it renders the
 * uploaded GLB inside drei's <Bounds> which auto-frames the camera
 * to fit the model on load and viewport resize.
 */

'use client'

import { Canvas } from '@react-three/fiber'
import { Bounds, Environment, OrbitControls } from '@react-three/drei'
import ModelRenderer from './modelRenderer'

interface Canvas3dProps {
  modelUrl?: string | null
}

/** The 3D canvas with studio lighting, grid, orbit controls, and optional model rendering. */
export default function Canvas3d({ modelUrl }: Canvas3dProps) {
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
        <Bounds fit clip observe margin={1.2}>
          <ModelRenderer url={modelUrl} />
        </Bounds>
      )}
      <OrbitControls makeDefault enableDamping />
    </Canvas>
  )
}
