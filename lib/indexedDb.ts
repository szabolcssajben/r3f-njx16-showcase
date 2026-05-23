/**
 * IndexedDB persistence layer for storing uploaded GLB models and HDR files.
 * Uses the `idb` library for a clean async API over raw IndexedDB.
 * Each model is stored as an ArrayBuffer alongside its metadata.
 */

import { openDB, type IDBPDatabase } from 'idb'

const DB_NAME = 'r3f-showcase'
const MODEL_STORE = 'models'
const HDR_STORE = 'hdrs'
const DB_VERSION = 2

export interface StoredModel {
  id: string
  name: string
  data: ArrayBuffer
  dateAdded: number
}

export interface StoredHdr {
  id: string
  name: string
  data: ArrayBuffer
  dateAdded: number
}

async function getDb(): Promise<IDBPDatabase> {
  return openDB(DB_NAME, DB_VERSION, {
    upgrade(db, oldVersion) {
      if (!db.objectStoreNames.contains(MODEL_STORE)) {
        db.createObjectStore(MODEL_STORE, { keyPath: 'id' })
      }
      if (oldVersion < 2 && !db.objectStoreNames.contains(HDR_STORE)) {
        db.createObjectStore(HDR_STORE, { keyPath: 'id' })
      }
    },
  })
}

export async function saveModel(
  id: string,
  name: string,
  data: ArrayBuffer,
): Promise<void> {
  const db = await getDb()
  await db.put(MODEL_STORE, { id, name, data, dateAdded: Date.now() })
}

export async function loadModel(id: string): Promise<StoredModel | undefined> {
  const db = await getDb()
  return db.get(MODEL_STORE, id)
}

export async function deleteModel(id: string): Promise<void> {
  const db = await getDb()
  await db.delete(MODEL_STORE, id)
}

export async function listModels(): Promise<StoredModel[]> {
  const db = await getDb()
  return db.getAll(MODEL_STORE)
}

export async function saveHdr(
  id: string,
  name: string,
  data: ArrayBuffer,
): Promise<void> {
  const db = await getDb()
  await db.put(HDR_STORE, { id, name, data, dateAdded: Date.now() })
}

export async function loadHdr(id: string): Promise<StoredHdr | undefined> {
  const db = await getDb()
  return db.get(HDR_STORE, id)
}

export async function deleteHdr(id: string): Promise<void> {
  const db = await getDb()
  await db.delete(HDR_STORE, id)
}

export async function listHdrs(): Promise<StoredHdr[]> {
  const db = await getDb()
  return db.getAll(HDR_STORE)
}
