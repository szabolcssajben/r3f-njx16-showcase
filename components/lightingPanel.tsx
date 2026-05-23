/**
 * Lighting control panel for environment HDR and scene lights.
 *
 * Provides preset environment selection, custom HDR upload, and per-light
 * controls (color, intensity, position, shadow toggle) for the directional
 * and point lights.
 */

'use client'

import { useCallback, useRef } from 'react'
import FloatingPanel from './floatingPanel'
import { useSceneStore } from '@/store/useSceneStore'
import { useHdrStore } from '@/hooks/useHdrStore'
import type { EnvironmentPreset, LightConfig } from '@/types/scene'

const PRESETS: EnvironmentPreset[] = [
  'apartment',
  'city',
  'dawn',
  'forest',
  'lobby',
  'night',
  'park',
  'studio',
  'sunset',
  'warehouse',
]

interface LightControlsProps {
  label: string
  light: LightConfig
  onChange: (partial: Partial<LightConfig>) => void
}

function LightControls({ label, light, onChange }: LightControlsProps) {
  const handlePositionChange = useCallback(
    (axis: number, raw: string) => {
      const v = parseFloat(raw)
      if (isNaN(v)) return
      const next: [number, number, number] = [...light.position]
      next[axis] = v
      onChange({ position: next })
    },
    [light.position, onChange],
  )

  return (
    <div className="mb-3">
      <div className="mb-1.5 flex items-center justify-between">
        <span className="text-[10px] font-medium tracking-wide text-zinc-500 uppercase dark:text-zinc-400">
          {label}
        </span>
        <label className="flex cursor-pointer items-center gap-1">
          <span className="text-[10px] text-zinc-500">Shadow</span>
          <input
            type="checkbox"
            checked={light.castShadow}
            onChange={(e) => onChange({ castShadow: e.target.checked })}
            className="size-3 accent-blue-500"
          />
        </label>
      </div>
      <div className="mb-1.5 flex items-center gap-2">
        <label className="flex items-center gap-1">
          <span className="text-[10px] text-zinc-500">Color</span>
          <input
            type="color"
            value={light.color}
            onChange={(e) => onChange({ color: e.target.value })}
            className="h-6 w-8 cursor-pointer rounded border border-zinc-200 bg-transparent dark:border-white/10"
          />
        </label>
        <label className="flex flex-1 items-center gap-1">
          <span className="text-[10px] text-zinc-500">Int</span>
          <input
            type="range"
            min={0}
            max={5}
            step={0.1}
            value={light.intensity}
            onChange={(e) =>
              onChange({ intensity: parseFloat(e.target.value) })
            }
            className="h-1 flex-1 cursor-pointer appearance-none rounded-full bg-zinc-200 accent-blue-500 dark:bg-zinc-700"
          />
          <span className="w-6 text-right text-[10px] text-zinc-500 dark:text-zinc-400">
            {light.intensity.toFixed(1)}
          </span>
        </label>
      </div>
      <div className="flex gap-1">
        {(['X', 'Y', 'Z'] as const).map((axis, i) => (
          <div key={axis} className="flex flex-1 items-center gap-0.5">
            <span className="w-3 text-[10px] text-zinc-400 dark:text-zinc-500">
              {axis}
            </span>
            <input
              type="number"
              step={0.5}
              value={parseFloat(light.position[i].toFixed(1))}
              onChange={(e) => handlePositionChange(i, e.target.value)}
              className="w-full rounded border border-zinc-200 bg-zinc-50 px-1.5 py-0.5 text-xs text-zinc-800 outline-none focus:border-blue-500 dark:border-white/10 dark:bg-zinc-800 dark:text-zinc-200"
            />
          </div>
        ))}
      </div>
    </div>
  )
}

export default function LightingPanel() {
  const environment = useSceneStore((s) => s.environment)
  const directionalLight = useSceneStore((s) => s.directionalLight)
  const pointLight = useSceneStore((s) => s.pointLight)
  const lightingPanelOpen = useSceneStore((s) => s.lightingPanelOpen)
  const setLightingPanelOpen = useSceneStore((s) => s.setLightingPanelOpen)
  const setEnvironmentPreset = useSceneStore((s) => s.setEnvironmentPreset)
  const setCustomHdr = useSceneStore((s) => s.setCustomHdr)
  const updateDirectionalLight = useSceneStore((s) => s.updateDirectionalLight)
  const updatePointLight = useSceneStore((s) => s.updatePointLight)
  const resetLighting = useSceneStore((s) => s.resetLighting)

  const { upload: uploadHdr, remove: removeHdr, currentHdr } = useHdrStore()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleHdrUpload = useCallback(
    async (file: File) => {
      await uploadHdr(file)
    },
    [uploadHdr],
  )

  const handleHdrRemove = useCallback(async () => {
    await removeHdr()
    setCustomHdr(null, null)
  }, [removeHdr, setCustomHdr])

  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0]
      if (!file) return
      handleHdrUpload(file)
      e.target.value = ''
    },
    [handleHdrUpload],
  )

  const handleUseCustomHdr = useCallback(() => {
    if (currentHdr) {
      setCustomHdr(currentHdr.id, currentHdr.blobUrl)
    }
  }, [currentHdr, setCustomHdr])

  return (
    <FloatingPanel
      title="Lighting"
      open={lightingPanelOpen}
      onClose={() => setLightingPanelOpen(false)}
      anchor="top-left"
    >
      <div className="mb-3">
        <span className="mb-1.5 block text-[10px] font-medium tracking-wide text-zinc-500 uppercase dark:text-zinc-400">
          Environment
        </span>
        <div className="flex flex-wrap gap-1">
          {PRESETS.map((preset) => (
            <button
              key={preset}
              onClick={() => setEnvironmentPreset(preset)}
              className={`rounded px-1.5 py-0.5 text-[10px] capitalize transition-colors ${
                !environment.customHdrUrl && environment.preset === preset
                  ? 'bg-blue-600 text-white'
                  : 'bg-zinc-100 text-zinc-500 hover:bg-zinc-200 hover:text-zinc-700 dark:bg-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-700 dark:hover:text-zinc-200'
              }`}
            >
              {preset}
            </button>
          ))}
        </div>
        <div className="mt-2 flex items-center gap-1.5">
          <input
            ref={fileInputRef}
            type="file"
            accept=".hdr,.exr"
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="rounded bg-zinc-100 px-2 py-0.5 text-[10px] text-zinc-500 transition-colors hover:bg-zinc-200 hover:text-zinc-700 dark:bg-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-700 dark:hover:text-zinc-200"
          >
            Upload HDR
          </button>
          {currentHdr && !environment.customHdrUrl && (
            <button
              onClick={handleUseCustomHdr}
              className="rounded bg-zinc-100 px-2 py-0.5 text-[10px] text-blue-500 transition-colors hover:bg-zinc-200 hover:text-blue-600 dark:bg-zinc-800 dark:text-blue-400 dark:hover:bg-zinc-700 dark:hover:text-blue-300"
            >
              Use: {currentHdr.name}
            </button>
          )}
          {environment.customHdrUrl && (
            <div className="flex items-center gap-1">
              <span className="max-w-[80px] truncate text-[10px] text-green-600 dark:text-green-400">
                Custom HDR active
              </span>
              <button
                onClick={handleHdrRemove}
                className="rounded px-1.5 py-0.5 text-[10px] text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-red-500 dark:hover:bg-zinc-800 dark:hover:text-red-400"
              >
                Remove
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="mb-3 border-t border-zinc-100 pt-2 dark:border-white/5">
        <LightControls
          label="Directional Light"
          light={directionalLight}
          onChange={updateDirectionalLight}
        />
      </div>

      <div className="mb-2 border-t border-zinc-100 pt-2 dark:border-white/5">
        <LightControls
          label="Point Light"
          light={pointLight}
          onChange={updatePointLight}
        />
      </div>

      <button
        onClick={resetLighting}
        className="w-full rounded-md border border-zinc-200 py-1 text-xs text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-700 dark:border-white/10 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
      >
        Reset Lighting
      </button>
    </FloatingPanel>
  )
}
