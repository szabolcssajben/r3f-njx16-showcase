/**
 * Global Zustand store for scene editing state.
 *
 * Tracks discovered meshes from the loaded GLB, spawned primitives,
 * the currently selected object, the active transform gizmo mode,
 * floating panel visibility, and lighting/environment configuration.
 */

'use client'

import { create } from 'zustand'
import type {
  TransformMode,
  Transform3d,
  SceneObject,
  LightConfig,
  EnvironmentConfig,
  EnvironmentPreset,
} from '@/types/scene'
import {
  DEFAULT_DIRECTIONAL_LIGHT,
  DEFAULT_POINT_LIGHT,
  DEFAULT_ENVIRONMENT,
} from '@/types/scene'

let primitiveCounter = 0

interface SceneState {
  sceneObjects: SceneObject[]
  selectedObjectId: string | null
  transformMode: TransformMode
  assetPanelOpen: boolean
  inspectorOpen: boolean
  lightingPanelOpen: boolean
  environment: EnvironmentConfig
  directionalLight: LightConfig
  pointLight: LightConfig

  setSceneObjects: (objects: SceneObject[]) => void
  addSceneObject: (obj: Omit<SceneObject, 'id'>) => string
  removeSceneObject: (id: string) => void
  selectObject: (id: string | null) => void
  updateTransform: (id: string, partial: Partial<Transform3d>) => void
  setTransformMode: (mode: TransformMode) => void
  setAssetPanelOpen: (open: boolean) => void
  setInspectorOpen: (open: boolean) => void
  setLightingPanelOpen: (open: boolean) => void
  setEnvironmentPreset: (preset: EnvironmentPreset) => void
  setCustomHdr: (id: string | null, url: string | null) => void
  updateDirectionalLight: (partial: Partial<LightConfig>) => void
  updatePointLight: (partial: Partial<LightConfig>) => void
  resetLighting: () => void
  resetTransform: (id: string) => void
  clearScene: () => void
}

export const useSceneStore = create<SceneState>((set, get) => ({
  sceneObjects: [],
  selectedObjectId: null,
  transformMode: 'translate',
  assetPanelOpen: false,
  inspectorOpen: false,
  lightingPanelOpen: false,
  environment: { ...DEFAULT_ENVIRONMENT },
  directionalLight: { ...DEFAULT_DIRECTIONAL_LIGHT },
  pointLight: { ...DEFAULT_POINT_LIGHT },

  setSceneObjects: (objects) => set({ sceneObjects: objects }),

  addSceneObject: (obj) => {
    const id = `primitive-${obj.primitiveType ?? 'object'}-${++primitiveCounter}`
    const full: SceneObject = { ...obj, id }
    set((state) => ({ sceneObjects: [...state.sceneObjects, full] }))
    return id
  },

  removeSceneObject: (id) =>
    set((state) => ({
      sceneObjects: state.sceneObjects.filter((o) => o.id !== id),
      selectedObjectId:
        state.selectedObjectId === id ? null : state.selectedObjectId,
    })),

  selectObject: (id) =>
    set({
      selectedObjectId: id,
      inspectorOpen: id !== null ? true : get().inspectorOpen,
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

  setAssetPanelOpen: (open) => set({ assetPanelOpen: open }),

  setInspectorOpen: (open) => set({ inspectorOpen: open }),

  setLightingPanelOpen: (open) => set({ lightingPanelOpen: open }),

  setEnvironmentPreset: (preset) =>
    set({
      environment: { preset, customHdrId: null, customHdrUrl: null },
    }),

  setCustomHdr: (id, url) =>
    set((state) => ({
      environment: { ...state.environment, customHdrId: id, customHdrUrl: url },
    })),

  updateDirectionalLight: (partial) =>
    set((state) => ({
      directionalLight: { ...state.directionalLight, ...partial },
    })),

  updatePointLight: (partial) =>
    set((state) => ({
      pointLight: { ...state.pointLight, ...partial },
    })),

  resetLighting: () =>
    set({
      environment: { ...DEFAULT_ENVIRONMENT },
      directionalLight: { ...DEFAULT_DIRECTIONAL_LIGHT },
      pointLight: { ...DEFAULT_POINT_LIGHT },
    }),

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
      assetPanelOpen: false,
      inspectorOpen: false,
    }),
}))
