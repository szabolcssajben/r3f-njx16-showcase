export type TransformMode = 'translate' | 'rotate' | 'scale'

export type PrimitiveType = 'box' | 'sphere' | 'cylinder' | 'cone' | 'torus'

export interface Transform3d {
  position: [number, number, number]
  rotation: [number, number, number]
  scale: [number, number, number]
}

export interface SceneObject {
  id: string
  name: string
  meshPath: string
  transform: Transform3d
  originalTransform: Transform3d
  source: 'glb' | 'primitive'
  primitiveType?: PrimitiveType
  color?: string
}
