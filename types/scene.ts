export type TransformMode = 'translate' | 'rotate' | 'scale'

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
}
