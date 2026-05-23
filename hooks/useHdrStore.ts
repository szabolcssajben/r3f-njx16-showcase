/**
 * State hook for HDR environment file upload, storage, and lifecycle.
 *
 * Mirrors the useModelStore pattern: hydrates the last-uploaded HDR from
 * IndexedDB on mount, provides upload/remove actions, and manages blob URL
 * cleanup to prevent memory leaks.
 */

'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { saveHdr, loadHdr, deleteHdr } from '@/lib/indexedDb'

export interface HdrEntry {
  id: string
  name: string
  blobUrl: string
}

const HDR_STORAGE_KEY = 'r3f-current-hdr-id'

export function useHdrStore() {
  const [currentHdr, setCurrentHdr] = useState<HdrEntry | null>(null)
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
      const storedId = localStorage.getItem(HDR_STORAGE_KEY)
      if (!storedId) {
        if (!cancelled) setIsLoading(false)
        return
      }

      try {
        const stored = await loadHdr(storedId)
        if (!stored) {
          localStorage.removeItem(HDR_STORAGE_KEY)
          if (!cancelled) setIsLoading(false)
          return
        }

        const blob = new Blob([stored.data])
        const blobUrl = URL.createObjectURL(blob)
        if (!cancelled) {
          setCurrentHdr({ id: stored.id, name: stored.name, blobUrl })
        }
      } catch {
        localStorage.removeItem(HDR_STORAGE_KEY)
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

      await saveHdr(id, file.name, arrayBuffer)

      const blob = new Blob([arrayBuffer])
      const blobUrl = URL.createObjectURL(blob)

      if (currentHdr) {
        revokeUrl(currentHdr.blobUrl)
        await deleteHdr(currentHdr.id)
      }

      localStorage.setItem(HDR_STORAGE_KEY, id)
      setCurrentHdr({ id, name: file.name, blobUrl })
    },
    [currentHdr, revokeUrl],
  )

  const remove = useCallback(async () => {
    if (!currentHdr) return

    revokeUrl(currentHdr.blobUrl)
    await deleteHdr(currentHdr.id)
    localStorage.removeItem(HDR_STORAGE_KEY)
    setCurrentHdr(null)
  }, [currentHdr, revokeUrl])

  return { currentHdr, isLoading, upload, remove }
}
