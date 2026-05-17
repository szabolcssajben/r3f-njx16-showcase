/**
 * Tests for the useSelectedObject utility hook.
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { renderHook, cleanup } from '@testing-library/react'
import { useSelectedObject } from './selectionHighlight'
import { useSceneStore } from '@/store/useSceneStore'
import type { SceneObject } from '@/types/scene'

afterEach(cleanup)

const objA: SceneObject = {
  id: 'mesh-a',
  name: 'Head',
  meshPath: 'Root/Head',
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

const objB: SceneObject = {
  id: 'mesh-b',
  name: 'Body',
  meshPath: 'Root/Body',
  transform: {
    position: [1, 0, 0],
    rotation: [0, 0, 0],
    scale: [1, 1, 1],
  },
  originalTransform: {
    position: [1, 0, 0],
    rotation: [0, 0, 0],
    scale: [1, 1, 1],
  },
  source: 'glb',
}

beforeEach(() => {
  useSceneStore.setState({
    sceneObjects: [objA, objB],
    selectedObjectId: null,
  })
})

describe('useSelectedObject', () => {
  it('returns null when nothing selected', () => {
    const { result } = renderHook(() => useSelectedObject())
    expect(result.current).toBeNull()
  })

  it('returns the matching object when selected', () => {
    useSceneStore.setState({ selectedObjectId: 'mesh-a' })
    const { result } = renderHook(() => useSelectedObject())
    expect(result.current).toEqual(objA)
  })

  it('returns null when selected id does not match any object', () => {
    useSceneStore.setState({ selectedObjectId: 'nonexistent' })
    const { result } = renderHook(() => useSelectedObject())
    expect(result.current).toBeNull()
  })

  it('updates reactively when selection changes', () => {
    useSceneStore.setState({ selectedObjectId: 'mesh-a' })
    const { result, rerender } = renderHook(() => useSelectedObject())
    expect(result.current).toEqual(objA)

    useSceneStore.setState({ selectedObjectId: 'mesh-b' })
    rerender()
    expect(result.current).toEqual(objB)
  })
})
