import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent, cleanup } from '@testing-library/react'
import ModelUploader, { type ModelUploaderHandle } from './modelUploader'
import { createRef } from 'react'

afterEach(cleanup)

describe('ModelUploader', () => {
  const onFileSelected = vi.fn()

  beforeEach(() => {
    onFileSelected.mockClear()
  })

  it('renders children', () => {
    render(
      <ModelUploader onFileSelected={onFileSelected}>
        <div>child content</div>
      </ModelUploader>,
    )

    expect(screen.getByText('child content')).toBeInTheDocument()
  })

  it('does not show the drop overlay by default', () => {
    render(
      <ModelUploader onFileSelected={onFileSelected}>
        <div data-testid="child">content</div>
      </ModelUploader>,
    )

    expect(screen.queryByText('Drop .glb file here')).not.toBeInTheDocument()
  })

  it('shows the drop overlay when a file is dragged over', () => {
    render(
      <ModelUploader onFileSelected={onFileSelected}>
        <div data-testid="child">content</div>
      </ModelUploader>,
    )

    const container = screen
      .getByTestId('child')
      .closest('[class*="relative"]')!
    fireEvent.dragEnter(container, {
      dataTransfer: { items: [{}] },
    })

    expect(screen.getByText('Drop .glb file here')).toBeInTheDocument()
  })

  it('hides the drop overlay when the drag leaves', () => {
    render(
      <ModelUploader onFileSelected={onFileSelected}>
        <div data-testid="child">content</div>
      </ModelUploader>,
    )

    const container = screen
      .getByTestId('child')
      .closest('[class*="relative"]')!
    fireEvent.dragEnter(container, {
      dataTransfer: { items: [{}] },
    })
    expect(screen.getByText('Drop .glb file here')).toBeInTheDocument()

    fireEvent.dragLeave(container)
    expect(screen.queryByText('Drop .glb file here')).not.toBeInTheDocument()
  })

  it('calls onFileSelected when a .glb file is dropped', () => {
    render(
      <ModelUploader onFileSelected={onFileSelected}>
        <div data-testid="child">content</div>
      </ModelUploader>,
    )

    const container = screen
      .getByTestId('child')
      .closest('[class*="relative"]')!
    const file = new File([new ArrayBuffer(8)], 'model.glb', {
      type: 'model/gltf-binary',
    })

    fireEvent.drop(container, {
      dataTransfer: { files: [file] },
    })

    expect(onFileSelected).toHaveBeenCalledWith(file)
  })

  it('ignores non-glb files on drop', () => {
    render(
      <ModelUploader onFileSelected={onFileSelected}>
        <div data-testid="child">content</div>
      </ModelUploader>,
    )

    const container = screen
      .getByTestId('child')
      .closest('[class*="relative"]')!
    const file = new File([new ArrayBuffer(8)], 'image.png', {
      type: 'image/png',
    })

    fireEvent.drop(container, {
      dataTransfer: { files: [file] },
    })

    expect(onFileSelected).not.toHaveBeenCalled()
  })

  it('exposes triggerFilePicker via ref that clicks the hidden input', () => {
    const ref = createRef<ModelUploaderHandle>()
    render(
      <ModelUploader ref={ref} onFileSelected={onFileSelected}>
        <div>content</div>
      </ModelUploader>,
    )

    const input = document.querySelector(
      'input[type="file"]',
    ) as HTMLInputElement
    const clickSpy = vi.spyOn(input, 'click')

    ref.current!.triggerFilePicker()

    expect(clickSpy).toHaveBeenCalled()
  })

  it('calls onFileSelected when a valid file is selected via the file input', () => {
    render(
      <ModelUploader onFileSelected={onFileSelected}>
        <div>content</div>
      </ModelUploader>,
    )

    const input = document.querySelector(
      'input[type="file"]',
    ) as HTMLInputElement
    const file = new File([new ArrayBuffer(8)], 'picked.glb', {
      type: 'model/gltf-binary',
    })

    fireEvent.change(input, { target: { files: [file] } })

    expect(onFileSelected).toHaveBeenCalledWith(file)
  })

  it('ignores non-glb files selected via the file input', () => {
    render(
      <ModelUploader onFileSelected={onFileSelected}>
        <div>content</div>
      </ModelUploader>,
    )

    const input = document.querySelector(
      'input[type="file"]',
    ) as HTMLInputElement
    const file = new File([new ArrayBuffer(8)], 'doc.pdf', {
      type: 'application/pdf',
    })

    fireEvent.change(input, { target: { files: [file] } })

    expect(onFileSelected).not.toHaveBeenCalled()
  })
})
