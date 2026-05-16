/**
 * Drag & drop and file picker wrapper for uploading .glb files.
 *
 * - Wraps children (the canvas area) and intercepts drag events to show
 *   a visual drop zone overlay with feedback.
 * - Exposes an imperative handle (`triggerFilePicker`) so the header button
 *   can programmatically open the hidden file input.
 * - Validates that dropped/selected files are .glb before forwarding them
 *   via the `onFileSelected` callback.
 */

'use client'

import {
  useState,
  useCallback,
  useRef,
  forwardRef,
  useImperativeHandle,
} from 'react'

export interface ModelUploaderHandle {
  triggerFilePicker: () => void
}

interface ModelUploaderProps {
  onFileSelected: (file: File) => void
  children: React.ReactNode
}

const ACCEPTED_EXTENSIONS = ['.glb']
const ACCEPTED_MIME = 'model/gltf-binary'

const ModelUploader = forwardRef<ModelUploaderHandle, ModelUploaderProps>(
  function ModelUploader({ onFileSelected, children }, ref) {
    const [isDragging, setIsDragging] = useState(false)
    const inputRef = useRef<HTMLInputElement>(null)
    const dragCounter = useRef(0)

    useImperativeHandle(ref, () => ({
      triggerFilePicker: () => inputRef.current?.click(),
    }))

    const handleFile = useCallback(
      (file: File) => {
        const ext = file.name.slice(file.name.lastIndexOf('.')).toLowerCase()
        if (!ACCEPTED_EXTENSIONS.includes(ext) && file.type !== ACCEPTED_MIME) {
          return
        }
        onFileSelected(file)
      },
      [onFileSelected],
    )

    const handleDragEnter = useCallback((e: React.DragEvent) => {
      e.preventDefault()
      e.stopPropagation()
      dragCounter.current++
      if (e.dataTransfer.items.length > 0) {
        setIsDragging(true)
      }
    }, [])

    const handleDragLeave = useCallback((e: React.DragEvent) => {
      e.preventDefault()
      e.stopPropagation()
      dragCounter.current--
      if (dragCounter.current === 0) {
        setIsDragging(false)
      }
    }, [])

    const handleDragOver = useCallback((e: React.DragEvent) => {
      e.preventDefault()
      e.stopPropagation()
    }, [])

    const handleDrop = useCallback(
      (e: React.DragEvent) => {
        e.preventDefault()
        e.stopPropagation()
        dragCounter.current = 0
        setIsDragging(false)

        const file = e.dataTransfer.files[0]
        if (file) handleFile(file)
      },
      [handleFile],
    )

    const handleInputChange = useCallback(
      (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (file) handleFile(file)
        if (inputRef.current) inputRef.current.value = ''
      },
      [handleFile],
    )

    return (
      <div
        className="relative h-full"
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".glb"
          className="hidden"
          onChange={handleInputChange}
        />
        {children}
        {isDragging && (
          <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center border-2 border-dashed border-blue-400 bg-blue-500/10 backdrop-blur-sm">
            <p className="text-lg font-medium text-blue-300">
              Drop .glb file here
            </p>
          </div>
        )}
      </div>
    )
  },
)

ModelUploader.displayName = 'ModelUploader'

export default ModelUploader
