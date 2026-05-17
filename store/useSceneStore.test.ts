/**
 * Tests for the scene editing Zustand store.
 */

import { describe, it, expect, beforeEach } from 'vitest'
import { useSceneStore } from './useSceneStore'
import type { SceneObject } from '@/types/scene'

const mockSceneObject: SceneObject = {
  id: 'mesh-1',
  name: 'Body',
  meshPath: 'RootNode/Body',
  transform: {
    position: [0, 0, 0],
    rotation: [0, 0, 0],
    scale: [1, 1, 1],
  },
  originalTransform: {
    position: [0, 0, 0],
    rotation: [0, 0, 0],
    scale: [1, 1, 1],
  },
  source: 'glb',
}

beforeEach(() => {
  useSceneStore.setState({
    sceneObjects: [],
    selectedObjectId: null,
    transformMode: 'translate',
    assetPanelOpen: false,
    inspectorOpen: false,
  })
})

describe('useSceneStore', () => {
  it('starts with empty scene', () => {
    const state = useSceneStore.getState()
    expect(state.sceneObjects).toEqual([])
    expect(state.selectedObjectId).toBeNull()
    expect(state.transformMode).toBe('translate')
    expect(state.assetPanelOpen).toBe(false)
    expect(state.inspectorOpen).toBe(false)
  })

  it('setSceneObjects populates the scene', () => {
    useSceneStore.getState().setSceneObjects([mockSceneObject])
    expect(useSceneStore.getState().sceneObjects).toEqual([mockSceneObject])
  })

  it('addSceneObject appends a primitive with generated id', () => {
    const id = useSceneStore.getState().addSceneObject({
      name: 'Box',
      meshPath: '',
      transform: {
        position: [0, 0, 0],
        rotation: [0, 0, 0],
        scale: [1, 1, 1],
      },
      originalTransform: {
        position: [0, 0, 0],
        rotation: [0, 0, 0],
        scale: [1, 1, 1],
      },
      source: 'primitive',
      primitiveType: 'box',
      color: '#ffcc99',
    })
    expect(id).toMatch(/^primitive-box-\d+$/)
    expect(useSceneStore.getState().sceneObjects).toHaveLength(1)
    expect(useSceneStore.getState().sceneObjects[0].name).toBe('Box')
  })

  it('addSceneObject preserves existing objects', () => {
    useSceneStore.getState().setSceneObjects([mockSceneObject])
    useSceneStore.getState().addSceneObject({
      name: 'Sphere',
      meshPath: '',
      transform: {
        position: [0, 0, 0],
        rotation: [0, 0, 0],
        scale: [1, 1, 1],
      },
      originalTransform: {
        position: [0, 0, 0],
        rotation: [0, 0, 0],
        scale: [1, 1, 1],
      },
      source: 'primitive',
      primitiveType: 'sphere',
    })
    expect(useSceneStore.getState().sceneObjects).toHaveLength(2)
  })

  it('removeSceneObject removes the object from the list', () => {
    useSceneStore.getState().setSceneObjects([mockSceneObject])
    useSceneStore.getState().removeSceneObject('mesh-1')
    expect(useSceneStore.getState().sceneObjects).toEqual([])
  })

  it('removeSceneObject deselects if the removed object was selected', () => {
    useSceneStore.getState().setSceneObjects([mockSceneObject])
    useSceneStore.getState().selectObject('mesh-1')
    expect(useSceneStore.getState().selectedObjectId).toBe('mesh-1')
    useSceneStore.getState().removeSceneObject('mesh-1')
    expect(useSceneStore.getState().selectedObjectId).toBeNull()
  })

  it('removeSceneObject does not deselect if a different object was selected', () => {
    const second: SceneObject = {
      ...mockSceneObject,
      id: 'mesh-2',
      meshPath: 'RootNode/Head',
    }
    useSceneStore.getState().setSceneObjects([mockSceneObject, second])
    useSceneStore.getState().selectObject('mesh-2')
    useSceneStore.getState().removeSceneObject('mesh-1')
    expect(useSceneStore.getState().selectedObjectId).toBe('mesh-2')
    expect(useSceneStore.getState().sceneObjects).toHaveLength(1)
  })

  it('selectObject sets selection and opens inspector', () => {
    useSceneStore.getState().setSceneObjects([mockSceneObject])
    useSceneStore.getState().selectObject('mesh-1')
    expect(useSceneStore.getState().selectedObjectId).toBe('mesh-1')
    expect(useSceneStore.getState().inspectorOpen).toBe(true)
  })

  it('selectObject with null deselects without closing inspector', () => {
    useSceneStore.getState().setSceneObjects([mockSceneObject])
    useSceneStore.getState().selectObject('mesh-1')
    useSceneStore.getState().selectObject(null)
    expect(useSceneStore.getState().selectedObjectId).toBeNull()
    expect(useSceneStore.getState().inspectorOpen).toBe(true)
  })

  it('updateTransform updates the specified object', () => {
    useSceneStore.getState().setSceneObjects([mockSceneObject])
    useSceneStore.getState().updateTransform('mesh-1', {
      position: [1, 2, 3],
    })
    const obj = useSceneStore.getState().sceneObjects[0]
    expect(obj.transform.position).toEqual([1, 2, 3])
    expect(obj.transform.rotation).toEqual([0, 0, 0])
  })

  it('updateTransform does not mutate other objects', () => {
    const secondObject: SceneObject = {
      ...mockSceneObject,
      id: 'mesh-2',
      name: 'Head',
      meshPath: 'RootNode/Head',
    }
    useSceneStore.getState().setSceneObjects([mockSceneObject, secondObject])
    useSceneStore.getState().updateTransform('mesh-1', {
      scale: [2, 2, 2],
    })
    expect(useSceneStore.getState().sceneObjects[1].transform.scale).toEqual([
      1, 1, 1,
    ])
  })

  it('setTransformMode changes the active mode', () => {
    useSceneStore.getState().setTransformMode('rotate')
    expect(useSceneStore.getState().transformMode).toBe('rotate')
    useSceneStore.getState().setTransformMode('scale')
    expect(useSceneStore.getState().transformMode).toBe('scale')
  })

  it('setAssetPanelOpen controls asset panel visibility', () => {
    useSceneStore.getState().setAssetPanelOpen(true)
    expect(useSceneStore.getState().assetPanelOpen).toBe(true)
    useSceneStore.getState().setAssetPanelOpen(false)
    expect(useSceneStore.getState().assetPanelOpen).toBe(false)
  })

  it('setInspectorOpen controls inspector visibility', () => {
    useSceneStore.getState().setInspectorOpen(true)
    expect(useSceneStore.getState().inspectorOpen).toBe(true)
    useSceneStore.getState().setInspectorOpen(false)
    expect(useSceneStore.getState().inspectorOpen).toBe(false)
  })

  it('resetTransform reverts to original values', () => {
    const modified: SceneObject = {
      ...mockSceneObject,
      transform: {
        position: [5, 5, 5] as [number, number, number],
        rotation: [1, 1, 1] as [number, number, number],
        scale: [3, 3, 3] as [number, number, number],
      },
    }
    useSceneStore.getState().setSceneObjects([modified])
    useSceneStore.getState().resetTransform('mesh-1')
    const obj = useSceneStore.getState().sceneObjects[0]
    expect(obj.transform).toEqual(obj.originalTransform)
  })

  it('clearScene resets everything', () => {
    useSceneStore.getState().setSceneObjects([mockSceneObject])
    useSceneStore.getState().selectObject('mesh-1')
    useSceneStore.getState().setTransformMode('rotate')
    useSceneStore.getState().setAssetPanelOpen(true)
    useSceneStore.getState().clearScene()
    const state = useSceneStore.getState()
    expect(state.sceneObjects).toEqual([])
    expect(state.selectedObjectId).toBeNull()
    expect(state.transformMode).toBe('rotate')
    expect(state.assetPanelOpen).toBe(false)
    expect(state.inspectorOpen).toBe(false)
  })
})
