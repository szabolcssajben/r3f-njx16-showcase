/**
 * Renders a loaded GLB model inside the R3F scene.
 * Uses drei's useGLTF to parse the binary and exposes the scene graph
 * as a <primitive> for Three.js to render.
 */

'use client'

import { useRef } from 'react'
import { useGLTF } from '@react-three/drei'
import type { Object3D } from 'three'

/** Loads and renders a single GLB model from the given blob URL. */
export default function ModelRenderer({ url }: { url: string }) {
  const { scene } = useGLTF(url)
  const groupRef = useRef<Object3D>(null)

  return (
    <group ref={groupRef}>
      <primitive object={scene} />
    </group>
  )
}
