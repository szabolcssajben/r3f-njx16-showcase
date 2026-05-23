export type TransformMode = 'translate' | 'rotate' | 'scale'

export type PrimitiveType = 'box' | 'sphere' | 'cylinder' | 'cone' | 'torus'

export type EnvironmentPreset =
  | 'apartment'
  | 'city'
  | 'dawn'
  | 'forest'
  | 'lobby'
  | 'night'
  | 'park'
  | 'studio'
  | 'sunset'
  | 'warehouse'

export interface Transform3d {
  position: [number, number, number]
  rotation: [number, number, number]
  scale: [number, number, number]
}

export interface LightConfig {
  color: string
  intensity: number
  position: [number, number, number]
  castShadow: boolean
}

export interface EnvironmentConfig {
  preset: EnvironmentPreset
  customHdrId: string | null
  customHdrUrl: string | null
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

export const DEFAULT_DIRECTIONAL_LIGHT: LightConfig = {
  color: '#ffffff',
  intensity: 1.5,
  position: [5, 8, 5],
  castShadow: true,
}

export const DEFAULT_POINT_LIGHT: LightConfig = {
  color: '#ffeedd',
  intensity: 1.0,
  position: [-3, 4, -2],
  castShadow: false,
}

export const DEFAULT_ENVIRONMENT: EnvironmentConfig = {
  preset: 'studio',
  customHdrId: null,
  customHdrUrl: null,
}
