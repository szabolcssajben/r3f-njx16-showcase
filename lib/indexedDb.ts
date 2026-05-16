/**
 * IndexedDB persistence layer for storing uploaded GLB models.
 * Uses the `idb` library for a clean async API over raw IndexedDB.
 * Each model is stored as an ArrayBuffer alongside its metadata.
 */

import { openDB, type IDBPDatabase } from 'idb'

const DB_NAME = 'r3f-showcase'
const STORE_NAME = 'models'
const DB_VERSION = 1

export interface StoredModel {
  id: string
  name: string
  data: ArrayBuffer
  dateAdded: number
}

/** Opens (or creates) the IndexedDB database with a "models" object store. */
async function getDb(): Promise<IDBPDatabase> {
  return openDB(DB_NAME, DB_VERSION, {
    upgrade(db) {
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' })
      }
    },
  })
}

/** Persists a model's binary data and metadata to IndexedDB. */
export async function saveModel(
  id: string,
  name: string,
  data: ArrayBuffer,
): Promise<void> {
  const db = await getDb()
  await db.put(STORE_NAME, { id, name, data, dateAdded: Date.now() })
}

/** Retrieves a stored model by its ID. Returns undefined if not found. */
export async function loadModel(id: string): Promise<StoredModel | undefined> {
  const db = await getDb()
  return db.get(STORE_NAME, id)
}

/** Deletes a stored model from IndexedDB by its ID. */
export async function deleteModel(id: string): Promise<void> {
  const db = await getDb()
  await db.delete(STORE_NAME, id)
}

/** Returns all stored models from IndexedDB. */
export async function listModels(): Promise<StoredModel[]> {
  const db = await getDb()
  return db.getAll(STORE_NAME)
}
