/**
 * Tests for the TransformToolbar component.
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent, cleanup } from '@testing-library/react'
import TransformToolbar from './transformToolbar'
import { useSceneStore } from '@/store/useSceneStore'

afterEach(cleanup)

beforeEach(() => {
  useSceneStore.setState({
    transformMode: 'translate',
  })
})

describe('TransformToolbar', () => {
  it('renders three mode buttons', () => {
    render(<TransformToolbar />)
    const buttons = screen.getAllByRole('button')
    expect(buttons).toHaveLength(3)
    expect(buttons[0]).toHaveAttribute('title', 'Move')
    expect(buttons[1]).toHaveAttribute('title', 'Rotate')
    expect(buttons[2]).toHaveAttribute('title', 'Scale')
  })

  it('highlights the active mode', () => {
    render(<TransformToolbar />)
    const buttons = screen.getAllByRole('button')
    expect(buttons[0].className).toContain('bg-blue-600')
    expect(buttons[1].className).not.toContain('bg-blue-600')
    expect(buttons[2].className).not.toContain('bg-blue-600')
  })

  it('switches mode on click', () => {
    render(<TransformToolbar />)
    const rotateButton = screen.getByTitle('Rotate')
    fireEvent.click(rotateButton)
    expect(useSceneStore.getState().transformMode).toBe('rotate')
  })

  it('updates highlight when mode changes externally', () => {
    useSceneStore.setState({ transformMode: 'scale' })
    render(<TransformToolbar />)
    const buttons = screen.getAllByRole('button')
    expect(buttons[0].className).not.toContain('bg-blue-600')
    expect(buttons[1].className).not.toContain('bg-blue-600')
    expect(buttons[2].className).toContain('bg-blue-600')
  })
})
