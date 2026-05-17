/**
 * Tests for the PropertyInspector component.
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent, cleanup } from '@testing-library/react'
import PropertyInspector from './propertyInspector'
import { useSceneStore } from '@/store/useSceneStore'
import type { SceneObject } from '@/types/scene'

afterEach(cleanup)

const mockObject: SceneObject = {
  id: 'mesh-1',
  name: 'Body',
  meshPath: 'RootNode/Body',
  transform: {
    position: [1, 2, 3],
    rotation: [0, 0, 0],
    scale: [1, 1, 1],
  },
  originalTransform: {
    position: [1, 2, 3],
    rotation: [0, 0, 0],
    scale: [1, 1, 1],
  },
  source: 'glb',
}

beforeEach(() => {
  useSceneStore.setState({
    sceneObjects: [mockObject],
    selectedObjectId: null,
    inspectorOpen: false,
    transformMode: 'translate',
  })
})

describe('PropertyInspector', () => {
  it('renders "Select an object" when no object selected', () => {
    useSceneStore.setState({ inspectorOpen: true })
    render(<PropertyInspector />)
    expect(
      screen.getByText('Select an object in the scene'),
    ).toBeInTheDocument()
  })

  it('renders object name as panel title when selected', () => {
    useSceneStore.setState({ selectedObjectId: 'mesh-1', inspectorOpen: true })
    render(<PropertyInspector />)
    expect(screen.getByText('Body')).toBeInTheDocument()
  })

  it('displays position values from the store', () => {
    useSceneStore.setState({ selectedObjectId: 'mesh-1', inspectorOpen: true })
    render(<PropertyInspector />)
    const positionLabel = screen.getByText('Position')
    const group = positionLabel.closest('div')!
    const inputs = group.querySelectorAll('input[type="number"]')
    expect(inputs).toHaveLength(3)
    expect(inputs[0]).toHaveValue(1)
    expect(inputs[1]).toHaveValue(2)
    expect(inputs[2]).toHaveValue(3)
  })

  it('fires updateTransform on position input change', () => {
    useSceneStore.setState({ selectedObjectId: 'mesh-1', inspectorOpen: true })
    render(<PropertyInspector />)

    const positionLabel = screen.getByText('Position')
    const group = positionLabel.closest('div')!
    const inputs = group.querySelectorAll('input[type="number"]')

    fireEvent.change(inputs[0], { target: { value: '10' } })

    const obj = useSceneStore.getState().sceneObjects[0]
    expect(obj.transform.position[0]).toBe(10)
  })

  it('fires updateTransform on rotation input change (degrees to radians)', () => {
    useSceneStore.setState({ selectedObjectId: 'mesh-1', inspectorOpen: true })
    render(<PropertyInspector />)

    const rotationLabel = screen.getByText('Rotation (°)')
    const group = rotationLabel.closest('div')!
    const inputs = group.querySelectorAll('input[type="number"]')

    fireEvent.change(inputs[1], { target: { value: '90' } })

    const obj = useSceneStore.getState().sceneObjects[0]
    expect(obj.transform.rotation[1]).toBeCloseTo(Math.PI / 2)
  })

  it('fires updateTransform on scale input change', () => {
    useSceneStore.setState({ selectedObjectId: 'mesh-1', inspectorOpen: true })
    render(<PropertyInspector />)

    const scaleLabel = screen.getByText('Scale')
    const group = scaleLabel.closest('div')!
    const inputs = group.querySelectorAll('input[type="number"]')

    fireEvent.change(inputs[2], { target: { value: '2.5' } })

    const obj = useSceneStore.getState().sceneObjects[0]
    expect(obj.transform.scale[2]).toBe(2.5)
  })

  it('ignores NaN input values', () => {
    useSceneStore.setState({ selectedObjectId: 'mesh-1', inspectorOpen: true })
    render(<PropertyInspector />)

    const positionLabel = screen.getByText('Position')
    const group = positionLabel.closest('div')!
    const input = group.querySelector('input[type="number"]')!

    fireEvent.change(input, { target: { value: 'abc' } })

    const obj = useSceneStore.getState().sceneObjects[0]
    expect(obj.transform.position[0]).toBe(1)
  })

  it('fires resetTransform on reset button click', () => {
    useSceneStore.setState({
      selectedObjectId: 'mesh-1',
      inspectorOpen: true,
      sceneObjects: [
        {
          ...mockObject,
          transform: {
            position: [10, 20, 30],
            rotation: [1, 2, 3],
            scale: [5, 5, 5],
          },
        },
      ],
    })
    render(<PropertyInspector />)

    fireEvent.click(screen.getByText('Reset Transform'))

    const obj = useSceneStore.getState().sceneObjects[0]
    expect(obj.transform).toEqual(obj.originalTransform)
  })

  it('calls setInspectorOpen(false) on close button', () => {
    useSceneStore.setState({ selectedObjectId: 'mesh-1', inspectorOpen: true })
    render(<PropertyInspector />)

    fireEvent.click(screen.getByText('✕'))

    expect(useSceneStore.getState().inspectorOpen).toBe(false)
  })
})
