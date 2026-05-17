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
}

beforeEach(() => {
  useSceneStore.setState({
    sceneObjects: [],
    selectedObjectId: null,
    transformMode: 'translate',
    panelOpen: false,
  })
})

describe('useSceneStore', () => {
  it('starts with empty scene', () => {
    const state = useSceneStore.getState()
    expect(state.sceneObjects).toEqual([])
    expect(state.selectedObjectId).toBeNull()
    expect(state.transformMode).toBe('translate')
    expect(state.panelOpen).toBe(false)
  })

  it('setSceneObjects populates the scene', () => {
    useSceneStore.getState().setSceneObjects([mockSceneObject])
    expect(useSceneStore.getState().sceneObjects).toEqual([mockSceneObject])
  })

  it('selectObject sets selection and opens panel', () => {
    useSceneStore.getState().selectObject('mesh-1')
    expect(useSceneStore.getState().selectedObjectId).toBe('mesh-1')
    expect(useSceneStore.getState().panelOpen).toBe(true)
  })

  it('selectObject with null deselects without closing panel', () => {
    useSceneStore.getState().selectObject('mesh-1')
    useSceneStore.getState().selectObject(null)
    expect(useSceneStore.getState().selectedObjectId).toBeNull()
    expect(useSceneStore.getState().panelOpen).toBe(true)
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

  it('togglePanel toggles visibility', () => {
    expect(useSceneStore.getState().panelOpen).toBe(false)
    useSceneStore.getState().togglePanel()
    expect(useSceneStore.getState().panelOpen).toBe(true)
    useSceneStore.getState().togglePanel()
    expect(useSceneStore.getState().panelOpen).toBe(false)
  })

  it('setPanelOpen sets explicit visibility', () => {
    useSceneStore.getState().setPanelOpen(true)
    expect(useSceneStore.getState().panelOpen).toBe(true)
    useSceneStore.getState().setPanelOpen(false)
    expect(useSceneStore.getState().panelOpen).toBe(false)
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
    useSceneStore.getState().clearScene()
    const state = useSceneStore.getState()
    expect(state.sceneObjects).toEqual([])
    expect(state.selectedObjectId).toBeNull()
    expect(state.transformMode).toBe('rotate')
    expect(state.panelOpen).toBe(false)
  })
})
