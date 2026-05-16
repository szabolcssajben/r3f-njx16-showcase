/**
 * Central state hook for model upload, storage, and lifecycle management.
 *
 * - Hydrates the last-uploaded model from IndexedDB on mount (using localStorage
 *   to remember the current model ID across sessions).
 * - Upload: saves the file to IndexedDB, creates a blob URL for the R3F canvas,
 *   and replaces any previously loaded model.
 * - Remove: revokes the blob URL, deletes from IndexedDB, and clears state.
 * - Cleans up all blob URLs on unmount to prevent memory leaks.
 */

'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { saveModel, loadModel, deleteModel } from '@/lib/indexedDb'

/** Represents a model loaded in memory with a blob URL ready for rendering. */
export interface ModelEntry {
  id: string
  name: string
  blobUrl: string
}

const MODEL_STORAGE_KEY = 'r3f-current-model-id'

/** Manages the currently loaded 3D model with IndexedDB persistence. */
export function useModelStore() {
  const [currentModel, setCurrentModel] = useState<ModelEntry | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const revokedUrls = useRef<Set<string>>(new Set())
  const initialised = useRef(false)

  const revokeUrl = useCallback((url: string) => {
    if (!revokedUrls.current.has(url)) {
      URL.revokeObjectURL(url)
      revokedUrls.current.add(url)
    }
  }, [])

  useEffect(() => {
    if (initialised.current) return
    initialised.current = true

    let cancelled = false

    async function hydrate() {
      const storedId = localStorage.getItem(MODEL_STORAGE_KEY)
      if (!storedId) {
        if (!cancelled) setIsLoading(false)
        return
      }

      try {
        const stored = await loadModel(storedId)
        if (!stored) {
          localStorage.removeItem(MODEL_STORAGE_KEY)
          if (!cancelled) setIsLoading(false)
          return
        }

        const blob = new Blob([stored.data])
        const blobUrl = URL.createObjectURL(blob)
        if (!cancelled) {
          setCurrentModel({ id: stored.id, name: stored.name, blobUrl })
        }
      } catch {
        localStorage.removeItem(MODEL_STORAGE_KEY)
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }

    hydrate()
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    const urls = revokedUrls.current
    return () => {
      for (const url of urls) {
        URL.revokeObjectURL(url)
      }
    }
  }, [])

  const upload = useCallback(
    async (file: File) => {
      const id = crypto.randomUUID()
      const arrayBuffer = await file.arrayBuffer()

      await saveModel(id, file.name, arrayBuffer)

      const blob = new Blob([arrayBuffer])
      const blobUrl = URL.createObjectURL(blob)

      if (currentModel) {
        revokeUrl(currentModel.blobUrl)
        await deleteModel(currentModel.id)
      }

      localStorage.setItem(MODEL_STORAGE_KEY, id)
      setCurrentModel({ id, name: file.name, blobUrl })
    },
    [currentModel, revokeUrl],
  )

  const remove = useCallback(async () => {
    if (!currentModel) return

    revokeUrl(currentModel.blobUrl)
    await deleteModel(currentModel.id)
    localStorage.removeItem(MODEL_STORAGE_KEY)
    setCurrentModel(null)
  }, [currentModel, revokeUrl])

  return { currentModel, isLoading, upload, remove }
}
