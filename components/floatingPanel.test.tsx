/**
 * Tests for the FloatingPanel component.
 */

import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, fireEvent, cleanup } from '@testing-library/react'
import FloatingPanel from './floatingPanel'

afterEach(cleanup)

describe('FloatingPanel', () => {
  const onClose = vi.fn()

  afterEach(() => {
    onClose.mockClear()
  })

  it('renders nothing when open is false', () => {
    const { container } = render(
      <FloatingPanel title="Test" open={false} onClose={onClose}>
        <p>Child</p>
      </FloatingPanel>,
    )
    expect(container.innerHTML).toBe('')
  })

  it('renders title and children when open', () => {
    render(
      <FloatingPanel title="My Panel" open={true} onClose={onClose}>
        <p>Child content</p>
      </FloatingPanel>,
    )
    expect(screen.getByText('My Panel')).toBeInTheDocument()
    expect(screen.getByText('Child content')).toBeInTheDocument()
  })

  it('calls onClose when close button clicked', () => {
    render(
      <FloatingPanel title="Test" open={true} onClose={onClose}>
        <p>Child</p>
      </FloatingPanel>,
    )
    fireEvent.click(screen.getByText('✕'))
    expect(onClose).toHaveBeenCalledOnce()
  })

  it('positions at defaultPosition', () => {
    render(
      <FloatingPanel
        title="Test"
        open={true}
        onClose={onClose}
        defaultPosition={{ x: 50, y: 100 }}
      >
        <p>Child</p>
      </FloatingPanel>,
    )
    const panel = screen.getByText('Test').closest('div.fixed')! as HTMLElement
    expect(panel.style.left).toBe('50px')
    expect(panel.style.top).toBe('100px')
  })

  it('defaults to top-left when no anchor or defaultPosition', () => {
    render(
      <FloatingPanel title="Test" open={true} onClose={onClose}>
        <p>Child</p>
      </FloatingPanel>,
    )
    const panel = screen.getByText('Test').closest('div.fixed')! as HTMLElement
    expect(panel.style.left).toBe('16px')
    expect(panel.style.top).toBe('16px')
  })

  it('computes position from anchor on first open', () => {
    render(
      <FloatingPanel
        title="Test"
        open={true}
        onClose={onClose}
        anchor="bottom-left"
      >
        <p>Child</p>
      </FloatingPanel>,
    )
    const panel = screen.getByText('Test').closest('div.fixed')! as HTMLElement
    expect(parseInt(panel.style.left)).toBe(16)
    expect(parseInt(panel.style.top)).toBeGreaterThan(0)
  })

  it('repositions on pointer drag', () => {
    render(
      <FloatingPanel
        title="Test"
        open={true}
        onClose={onClose}
        defaultPosition={{ x: 100, y: 100 }}
      >
        <p>Child</p>
      </FloatingPanel>,
    )

    const header = screen.getByText('Test').closest('div')!
    const panel = header.closest('div.fixed')! as HTMLElement
    const setPointerCapture = vi.fn()
    header.setPointerCapture = setPointerCapture

    fireEvent.pointerDown(header, {
      clientX: 120,
      clientY: 110,
      pointerId: 1,
      target: header,
    })
    fireEvent.pointerMove(header, {
      clientX: 170,
      clientY: 160,
      pointerId: 1,
    })
    fireEvent.pointerUp(header)

    expect(panel.style.left).toBe('150px')
    expect(panel.style.top).toBe('150px')
  })

  it('does not start drag from a button inside the header', () => {
    render(
      <FloatingPanel
        title="Test"
        open={true}
        onClose={onClose}
        defaultPosition={{ x: 100, y: 100 }}
      >
        <p>Child</p>
      </FloatingPanel>,
    )

    const closeBtn = screen.getByText('✕')
    const panel = closeBtn.closest('div.fixed')! as HTMLElement

    fireEvent.pointerDown(closeBtn, {
      clientX: 120,
      clientY: 110,
      pointerId: 1,
    })
    fireEvent.pointerMove(closeBtn, {
      clientX: 200,
      clientY: 200,
      pointerId: 1,
    })
    fireEvent.pointerUp(closeBtn)

    expect(panel.style.left).toBe('100px')
    expect(panel.style.top).toBe('100px')
  })

  it('constrains position to non-negative values', () => {
    render(
      <FloatingPanel
        title="Test"
        open={true}
        onClose={onClose}
        defaultPosition={{ x: 50, y: 50 }}
      >
        <p>Child</p>
      </FloatingPanel>,
    )

    const header = screen.getByText('Test').closest('div')!
    const panel = header.closest('div.fixed')! as HTMLElement
    header.setPointerCapture = vi.fn()

    fireEvent.pointerDown(header, {
      clientX: 60,
      clientY: 60,
      pointerId: 1,
      target: header,
    })
    fireEvent.pointerMove(header, {
      clientX: 0,
      clientY: 0,
      pointerId: 1,
    })
    fireEvent.pointerUp(header)

    expect(parseInt(panel.style.left)).toBeGreaterThanOrEqual(0)
    expect(parseInt(panel.style.top)).toBeGreaterThanOrEqual(0)
  })
})
