/**
 * Home page — the main application layout.
 *
 * Composes the header toolbar (model name, remove/upload buttons),
 * the ModelUploader drag & drop wrapper, and the Canvas3d scene.
 * Uses the useModelStore hook to manage model state with IndexedDB
 * persistence across sessions.
 */

'use client'

import { useRef } from 'react'
import Canvas3d from '@/components/canvas3d'
import ModelUploader, {
  type ModelUploaderHandle,
} from '@/components/modelUploader'
import { useModelStore } from '@/hooks/useModelStore'

export default function Home() {
  const { currentModel, isLoading, upload, remove } = useModelStore()
  const uploaderRef = useRef<ModelUploaderHandle>(null)

  return (
    <div className="flex h-dvh flex-col">
      <header className="flex h-12 shrink-0 items-center justify-between border-b border-white/10 bg-zinc-900 px-4">
        <h1 className="text-sm font-semibold tracking-tight text-zinc-100">
          R3F Showcase
        </h1>
        <div className="flex items-center gap-2">
          {currentModel && (
            <span className="max-w-[120px] truncate text-xs text-zinc-400 sm:max-w-xs">
              {currentModel.name}
            </span>
          )}
          {currentModel && (
            <button
              onClick={remove}
              className="rounded-md px-2 py-1 text-xs text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-zinc-200"
            >
              Remove
            </button>
          )}
          <button
            onClick={() => uploaderRef.current?.triggerFilePicker()}
            className="rounded-md bg-blue-600 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-blue-500"
          >
            Upload .glb
          </button>
        </div>
      </header>
      <div className="relative min-h-0 flex-1">
        <ModelUploader ref={uploaderRef} onFileSelected={upload}>
          {isLoading ? (
            <div className="flex h-full items-center justify-center bg-zinc-950">
              <p className="text-sm text-zinc-500">Loading...</p>
            </div>
          ) : (
            <Canvas3d modelUrl={currentModel?.blobUrl} />
          )}
        </ModelUploader>
      </div>
    </div>
  )
}
