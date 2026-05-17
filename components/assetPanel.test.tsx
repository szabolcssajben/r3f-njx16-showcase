/**
 * Tests for the AssetPanel component.
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { render, screen, fireEvent, cleanup } from '@testing-library/react'
import AssetPanel from './assetPanel'
import { useSceneStore } from '@/store/useSceneStore'

vi.mock('@/lib/colors', () => ({
  randomPastelColor: () => 'hsl(180, 50%, 80%)',
}))

afterEach(cleanup)

beforeEach(() => {
  useSceneStore.setState({
    sceneObjects: [],
    selectedObjectId: null,
    assetPanelOpen: true,
    transformMode: 'translate',
  })
})

describe('AssetPanel', () => {
  it('renders all six primitive buttons', () => {
    render(<AssetPanel />)
    expect(screen.getByText('Box')).toBeInTheDocument()
    expect(screen.getByText('Sphere')).toBeInTheDocument()
    expect(screen.getByText('Cylinder')).toBeInTheDocument()
    expect(screen.getByText('Cone')).toBeInTheDocument()
    expect(screen.getByText('Torus')).toBeInTheDocument()
  })

  it('spawns a primitive on button click', () => {
    render(<AssetPanel />)
    fireEvent.click(screen.getByText('Box'))
    const objects = useSceneStore.getState().sceneObjects
    expect(objects).toHaveLength(1)
    expect(objects[0].source).toBe('primitive')
    expect(objects[0].primitiveType).toBe('box')
    expect(objects[0].transform.position).toEqual([0, 0, 0])
  })

  it('spawns multiple primitives', () => {
    render(<AssetPanel />)
    fireEvent.click(screen.getByText('Box'))
    fireEvent.click(screen.getByText('Sphere'))
    expect(useSceneStore.getState().sceneObjects).toHaveLength(2)
  })

  it('renders nothing when panel is closed', () => {
    useSceneStore.setState({ assetPanelOpen: false })
    const { container } = render(<AssetPanel />)
    expect(container.innerHTML).toBe('')
  })

  it('closes panel via close button', () => {
    render(<AssetPanel />)
    fireEvent.click(screen.getByText('✕'))
    expect(useSceneStore.getState().assetPanelOpen).toBe(false)
  })
})
