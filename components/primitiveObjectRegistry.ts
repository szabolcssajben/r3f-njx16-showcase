/**
 * Module-level registry that maps primitive scene object IDs
 * to their Three.js Object3D instances.
 *
 * Used by SceneGizmo to find primitive objects for transform controls,
 * since primitives are not part of the GLB scene graph.
 */

import type { Object3D } from 'three'

const registry = new Map<string, Object3D>()

/** Register a primitive's Three.js object under its store ID. */
export function registerPrimitive(id: string, obj: Object3D): void {
  registry.set(id, obj)
}

/** Remove a primitive from the registry. */
export function unregisterPrimitive(id: string): void {
  registry.delete(id)
}

/** Look up a primitive's Three.js object by store ID. */
export function getPrimitiveObject(id: string): Object3D | undefined {
  return registry.get(id)
}
