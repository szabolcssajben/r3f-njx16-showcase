import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useModelStore } from './useModelStore'

vi.mock('@/lib/indexedDb', () => ({
  saveModel: vi.fn(),
  loadModel: vi.fn(),
  deleteModel: vi.fn(),
}))

import { saveModel, loadModel, deleteModel } from '@/lib/indexedDb'

const mockCreateObjectURL = vi.fn(() => 'blob:http://localhost/fake-url')
const mockRevokeObjectURL = vi.fn()

beforeEach(() => {
  vi.stubGlobal('URL', {
    createObjectURL: mockCreateObjectURL,
    revokeObjectURL: mockRevokeObjectURL,
  })
  vi.stubGlobal(
    'crypto',
    Object.assign(crypto, { randomUUID: vi.fn(() => 'test-uuid') }),
  )
  localStorage.clear()
  vi.mocked(saveModel).mockReset()
  vi.mocked(loadModel).mockReset()
  vi.mocked(deleteModel).mockReset()
  vi.mocked(saveModel).mockResolvedValue(undefined)
  vi.mocked(loadModel).mockResolvedValue(undefined)
  vi.mocked(deleteModel).mockResolvedValue(undefined)
  mockCreateObjectURL.mockReturnValue('blob:http://localhost/fake-url')
  mockCreateObjectURL.mockClear()
  mockRevokeObjectURL.mockClear()
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('useModelStore', () => {
  describe('initial state', () => {
    it('finishes loading with no model when localStorage is empty', async () => {
      const { result } = renderHook(() => useModelStore())

      await vi.waitFor(() => {
        expect(result.current.isLoading).toBe(false)
      })

      expect(result.current.currentModel).toBeNull()
    })

    it('hydrates model from IndexedDB when localStorage has a stored ID', async () => {
      localStorage.setItem('r3f-current-model-id', 'stored-id')
      vi.mocked(loadModel).mockResolvedValue({
        id: 'stored-id',
        name: 'stored.glb',
        data: new ArrayBuffer(8),
        dateAdded: 1000,
      })
      mockCreateObjectURL.mockReturnValue('blob:hydrated-url')

      const { result } = renderHook(() => useModelStore())

      await vi.waitFor(() => {
        expect(result.current.isLoading).toBe(false)
      })

      expect(loadModel).toHaveBeenCalledWith('stored-id')
      expect(result.current.currentModel).toEqual({
        id: 'stored-id',
        name: 'stored.glb',
        blobUrl: 'blob:hydrated-url',
      })
    })

    it('clears localStorage when stored ID has no matching model in IndexedDB', async () => {
      localStorage.setItem('r3f-current-model-id', 'gone-id')
      vi.mocked(loadModel).mockResolvedValue(undefined)

      const { result } = renderHook(() => useModelStore())

      await vi.waitFor(() => {
        expect(result.current.isLoading).toBe(false)
      })

      expect(localStorage.getItem('r3f-current-model-id')).toBeNull()
      expect(result.current.currentModel).toBeNull()
    })

    it('handles loadModel rejection gracefully', async () => {
      localStorage.setItem('r3f-current-model-id', 'bad-id')
      vi.mocked(loadModel).mockRejectedValue(new Error('db error'))

      const { result } = renderHook(() => useModelStore())

      await vi.waitFor(() => {
        expect(result.current.isLoading).toBe(false)
      })

      expect(localStorage.getItem('r3f-current-model-id')).toBeNull()
      expect(result.current.currentModel).toBeNull()
    })
  })

  describe('upload', () => {
    it('saves file to IndexedDB and sets currentModel with a blob URL', async () => {
      const { result } = renderHook(() => useModelStore())

      await vi.waitFor(() => {
        expect(result.current.isLoading).toBe(false)
      })

      const file = new File([new ArrayBuffer(8)], 'test.glb', {
        type: 'model/gltf-binary',
      })
      mockCreateObjectURL.mockReturnValue('blob:upload-url')

      await act(async () => {
        await result.current.upload(file)
      })

      expect(saveModel).toHaveBeenCalledWith(
        'test-uuid',
        'test.glb',
        expect.any(ArrayBuffer),
      )
      expect(localStorage.getItem('r3f-current-model-id')).toBe('test-uuid')
      expect(result.current.currentModel).toEqual({
        id: 'test-uuid',
        name: 'test.glb',
        blobUrl: 'blob:upload-url',
      })
    })

    it('replaces existing model — deletes old from IndexedDB and revokes old blob URL', async () => {
      const { result } = renderHook(() => useModelStore())

      await vi.waitFor(() => {
        expect(result.current.isLoading).toBe(false)
      })

      const firstFile = new File([new ArrayBuffer(4)], 'first.glb')
      mockCreateObjectURL.mockReturnValue('blob:first-url')
      await act(async () => {
        await result.current.upload(firstFile)
      })

      vi.mocked(saveModel).mockClear()
      const secondFile = new File([new ArrayBuffer(8)], 'second.glb')
      mockCreateObjectURL.mockReturnValue('blob:second-url')
      vi.mocked(crypto.randomUUID).mockReturnValue('uuid-2')

      await act(async () => {
        await result.current.upload(secondFile)
      })

      expect(mockRevokeObjectURL).toHaveBeenCalledWith('blob:first-url')
      expect(deleteModel).toHaveBeenCalledWith('test-uuid')
      expect(saveModel).toHaveBeenCalledWith(
        'uuid-2',
        'second.glb',
        expect.any(ArrayBuffer),
      )
      expect(result.current.currentModel).toEqual({
        id: 'uuid-2',
        name: 'second.glb',
        blobUrl: 'blob:second-url',
      })
    })
  })

  describe('remove', () => {
    it('removes the current model and clears state', async () => {
      const { result } = renderHook(() => useModelStore())

      await vi.waitFor(() => {
        expect(result.current.isLoading).toBe(false)
      })

      const file = new File([new ArrayBuffer(4)], 'remove-me.glb')
      mockCreateObjectURL.mockReturnValue('blob:remove-url')
      await act(async () => {
        await result.current.upload(file)
      })

      await act(async () => {
        await result.current.remove()
      })

      expect(mockRevokeObjectURL).toHaveBeenCalledWith('blob:remove-url')
      expect(deleteModel).toHaveBeenCalledWith('test-uuid')
      expect(localStorage.getItem('r3f-current-model-id')).toBeNull()
      expect(result.current.currentModel).toBeNull()
    })

    it('is a no-op when no model is loaded', async () => {
      const { result } = renderHook(() => useModelStore())

      await vi.waitFor(() => {
        expect(result.current.isLoading).toBe(false)
      })

      await act(async () => {
        await result.current.remove()
      })

      expect(deleteModel).not.toHaveBeenCalled()
    })
  })
})
