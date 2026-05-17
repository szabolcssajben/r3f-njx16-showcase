/**
 * Global Zustand store for scene editing state.
 *
 * Tracks discovered meshes from the loaded GLB, the currently selected
 * object, the active transform gizmo mode, and floating panel visibility.
 */

'use client'

import { create } from 'zustand'
import type { TransformMode, Transform3d, SceneObject } from '@/types/scene'

interface SceneState {
  sceneObjects: SceneObject[]
  selectedObjectId: string | null
  transformMode: TransformMode
  panelOpen: boolean

  setSceneObjects: (objects: SceneObject[]) => void
  selectObject: (id: string | null) => void
  updateTransform: (id: string, transform: Partial<Transform3d>) => void
  setTransformMode: (mode: TransformMode) => void
  togglePanel: () => void
  setPanelOpen: (open: boolean) => void
  resetTransform: (id: string) => void
  clearScene: () => void
}

export const useSceneStore = create<SceneState>((set, get) => ({
  sceneObjects: [],
  selectedObjectId: null,
  transformMode: 'translate',
  panelOpen: false,

  setSceneObjects: (objects) => set({ sceneObjects: objects }),

  selectObject: (id) =>
    set({
      selectedObjectId: id,
      panelOpen: id !== null ? true : get().panelOpen,
    }),

  updateTransform: (id, partial) =>
    set((state) => ({
      sceneObjects: state.sceneObjects.map((obj) =>
        obj.id === id
          ? {
              ...obj,
              transform: { ...obj.transform, ...partial },
            }
          : obj,
      ),
    })),

  setTransformMode: (mode) => set({ transformMode: mode }),

  togglePanel: () => set((state) => ({ panelOpen: !state.panelOpen })),

  setPanelOpen: (open) => set({ panelOpen: open }),

  resetTransform: (id) => {
    const obj = get().sceneObjects.find((o) => o.id === id)
    if (!obj) return
    set((state) => ({
      sceneObjects: state.sceneObjects.map((o) =>
        o.id === id ? { ...o, transform: { ...o.originalTransform } } : o,
      ),
    }))
  },

  clearScene: () =>
    set({
      sceneObjects: [],
      selectedObjectId: null,
      panelOpen: false,
    }),
}))
