import { describe, it, expect, vi, beforeEach } from 'vitest'
import type { IDBPDatabase } from 'idb'
import { openDB } from 'idb'
import { saveModel, loadModel, deleteModel, listModels } from './indexedDb'

vi.mock('idb', () => ({
  openDB: vi.fn(),
}))

const mockPut = vi.fn()
const mockGet = vi.fn()
const mockDelete = vi.fn()
const mockGetAll = vi.fn()
const mockCreateObjectStore = vi.fn()

const mockDb = {
  put: mockPut,
  get: mockGet,
  delete: mockDelete,
  getAll: mockGetAll,
  objectStoreNames: { contains: () => false },
  createObjectStore: mockCreateObjectStore,
} as unknown as IDatabase

interface IDatabase {
  put: typeof mockPut
  get: typeof mockGet
  delete: typeof mockDelete
  getAll: typeof mockGetAll
  objectStoreNames: { contains: () => boolean }
  createObjectStore: typeof mockCreateObjectStore
}

beforeEach(() => {
  vi.mocked(openDB).mockResolvedValue(mockDb as unknown as IDBPDatabase)
  mockPut.mockResolvedValue(undefined)
  mockGet.mockResolvedValue(undefined)
  mockDelete.mockResolvedValue(undefined)
  mockGetAll.mockResolvedValue([])
})

describe('saveModel', () => {
  it('persists model data with metadata to the models store', async () => {
    const id = 'test-id'
    const name = 'model.glb'
    const data = new ArrayBuffer(8)

    await saveModel(id, name, data)

    expect(openDB).toHaveBeenCalledWith('r3f-showcase', 2, expect.any(Object))
    expect(mockPut).toHaveBeenCalledWith(
      'models',
      expect.objectContaining({ id, name, data }),
    )
  })

  it('includes a dateAdded timestamp', async () => {
    await saveModel('id', 'test.glb', new ArrayBuffer(0))

    const saved = mockPut.mock.calls[0][1] as { dateAdded: number }
    expect(typeof saved.dateAdded).toBe('number')
    expect(saved.dateAdded).toBeGreaterThan(0)
  })
})

describe('loadModel', () => {
  it('returns the stored model when found', async () => {
    const stored = {
      id: 'abc',
      name: 'test.glb',
      data: new ArrayBuffer(4),
      dateAdded: 1000,
    }
    mockGet.mockResolvedValue(stored)

    const result = await loadModel('abc')

    expect(mockGet).toHaveBeenCalledWith('models', 'abc')
    expect(result).toEqual(stored)
  })

  it('returns undefined when model is not found', async () => {
    mockGet.mockResolvedValue(undefined)

    const result = await loadModel('nonexistent')

    expect(result).toBeUndefined()
  })
})

describe('deleteModel', () => {
  it('deletes the model from the store by id', async () => {
    await deleteModel('to-delete')

    expect(mockDelete).toHaveBeenCalledWith('models', 'to-delete')
  })
})

describe('listModels', () => {
  it('returns all stored models', async () => {
    const models = [
      { id: 'a', name: 'a.glb', data: new ArrayBuffer(0), dateAdded: 1 },
      { id: 'b', name: 'b.glb', data: new ArrayBuffer(0), dateAdded: 2 },
    ]
    mockGetAll.mockResolvedValue(models)

    const result = await listModels()

    expect(mockGetAll).toHaveBeenCalledWith('models')
    expect(result).toEqual(models)
  })

  it('returns an empty array when no models exist', async () => {
    mockGetAll.mockResolvedValue([])

    const result = await listModels()

    expect(result).toEqual([])
  })
})
