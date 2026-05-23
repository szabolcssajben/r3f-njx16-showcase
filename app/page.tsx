/**
 * Home page — the main application layout.
 *
 * Composes the header toolbar, ModelUploader, Canvas3d with editing features
 * (selection, gizmos), TransformToolbar overlay, PropertyInspector panel,
 * and AssetPanel for spawning primitives.
 */

'use client'

import { useRef } from 'react'
import Canvas3d from '@/components/canvas3d'
import ModelUploader, {
  type ModelUploaderHandle,
} from '@/components/modelUploader'
import TransformToolbar from '@/components/transformToolbar'
import PropertyInspector from '@/components/propertyInspector'
import AssetPanel from '@/components/assetPanel'
import LightingPanel from '@/components/lightingPanel'
import { useModelStore } from '@/hooks/useModelStore'
import { useSceneStore } from '@/store/useSceneStore'
import { useTheme } from '@/hooks/useTheme'

export default function Home() {
  const { currentModel, isLoading, upload, remove } = useModelStore()
  const { theme, toggleTheme } = useTheme()
  const clearScene = useSceneStore((s) => s.clearScene)
  const assetPanelOpen = useSceneStore((s) => s.assetPanelOpen)
  const setAssetPanelOpen = useSceneStore((s) => s.setAssetPanelOpen)
  const lightingPanelOpen = useSceneStore((s) => s.lightingPanelOpen)
  const setLightingPanelOpen = useSceneStore((s) => s.setLightingPanelOpen)
  const hasObjects = useSceneStore((s) => s.sceneObjects.length > 0)
  const uploaderRef = useRef<ModelUploaderHandle>(null)

  const handleUpload = async (file: File) => {
    clearScene()
    await upload(file)
  }

  const handleRemove = async () => {
    clearScene()
    await remove()
  }

  return (
    <div className="flex h-dvh flex-col">
      <header className="flex h-12 shrink-0 items-center justify-between border-b border-zinc-200 bg-white px-4 dark:border-white/10 dark:bg-zinc-900">
        <h1 className="text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
          R3F Showcase
        </h1>
        <div className="flex items-center gap-2">
          {currentModel && (
            <span className="max-w-[120px] truncate text-xs text-zinc-500 sm:max-w-xs dark:text-zinc-400">
              {currentModel.name}
            </span>
          )}
          {currentModel && (
            <button
              onClick={handleRemove}
              className="rounded-md px-2 py-1 text-xs text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
            >
              Remove
            </button>
          )}
          <button
            onClick={() => {
              if (!assetPanelOpen) {
                setAssetPanelOpen(true)
              }
            }}
            className="rounded-md bg-zinc-100 px-3 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
          >
            + Add Asset
          </button>
          <button
            onClick={() => {
              if (!lightingPanelOpen) {
                setLightingPanelOpen(true)
              }
            }}
            className="rounded-md bg-zinc-100 px-3 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
          >
            Lighting
          </button>
          <button
            onClick={toggleTheme}
            className="rounded-md bg-zinc-100 px-2 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
            title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          >
            {theme === 'dark' ? '☀' : '☾'}
          </button>
          <button
            onClick={() => uploaderRef.current?.triggerFilePicker()}
            className="rounded-md bg-blue-600 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-blue-500"
          >
            Upload .glb
          </button>
        </div>
      </header>
      <div className="relative min-h-0 flex-1">
        <ModelUploader ref={uploaderRef} onFileSelected={handleUpload}>
          {isLoading ? (
            <div className="flex h-full items-center justify-center bg-white dark:bg-zinc-950">
              <p className="text-sm text-zinc-500">Loading...</p>
            </div>
          ) : (
            <Canvas3d modelUrl={currentModel?.blobUrl} />
          )}
        </ModelUploader>
        {hasObjects && (
          <>
            <div className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2">
              <div className="pointer-events-auto">
                <TransformToolbar />
              </div>
            </div>
            <PropertyInspector />
          </>
        )}
        <AssetPanel />
        <LightingPanel />
      </div>
    </div>
  )
}
