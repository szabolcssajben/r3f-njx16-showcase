/**
 * Property inspector panel for the currently selected scene object.
 *
 * Displays editable position, rotation (in degrees), and scale values.
 * Changes are bidirectional — editing inputs updates the gizmo and vice versa.
 */

'use client'

import { useCallback, useMemo } from 'react'
import { useSceneStore } from '@/store/useSceneStore'
import FloatingPanel from './floatingPanel'

function radToDeg(rad: number): number {
  return parseFloat((rad * (180 / Math.PI)).toFixed(1))
}

function degToRad(deg: number): number {
  return deg * (Math.PI / 180)
}

interface Vec3InputProps {
  label: string
  value: [number, number, number]
  onChange: (value: [number, number, number]) => void
  step?: number
}

function Vec3Input({ label, value, onChange, step = 0.1 }: Vec3InputProps) {
  const handleChange = useCallback(
    (axis: number, raw: string) => {
      const v = parseFloat(raw)
      if (isNaN(v)) return
      const next: [number, number, number] = [...value]
      next[axis] = v
      onChange(next)
    },
    [value, onChange],
  )

  return (
    <div className="mb-2">
      <label className="mb-1 block text-[10px] font-medium tracking-wide text-zinc-500 uppercase dark:text-zinc-500">
        {label}
      </label>
      <div className="flex gap-1">
        {(['X', 'Y', 'Z'] as const).map((axis, i) => (
          <div key={axis} className="flex-1">
            <div className="flex items-center gap-0.5">
              <span className="w-3 text-[10px] text-zinc-400 dark:text-zinc-500">
                {axis}
              </span>
              <input
                type="number"
                step={step}
                value={parseFloat(value[i].toFixed(3))}
                onChange={(e) => handleChange(i, e.target.value)}
                className="w-full rounded border border-zinc-200 bg-zinc-50 px-1.5 py-1 text-xs text-zinc-800 outline-none focus:border-blue-500 dark:border-white/10 dark:bg-zinc-800 dark:text-zinc-200"
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function PropertyInspector() {
  const selectedObjectId = useSceneStore((s) => s.selectedObjectId)
  const sceneObjects = useSceneStore((s) => s.sceneObjects)
  const inspectorOpen = useSceneStore((s) => s.inspectorOpen)
  const updateTransform = useSceneStore((s) => s.updateTransform)
  const resetTransform = useSceneStore((s) => s.resetTransform)
  const setInspectorOpen = useSceneStore((s) => s.setInspectorOpen)

  const selectedObject = useMemo(
    () => sceneObjects.find((o) => o.id === selectedObjectId),
    [sceneObjects, selectedObjectId],
  )

  const rotation = selectedObject?.transform.rotation
  const displayRotation = useMemo(
    (): [number, number, number] => [
      radToDeg(rotation?.[0] ?? 0),
      radToDeg(rotation?.[1] ?? 0),
      radToDeg(rotation?.[2] ?? 0),
    ],
    [rotation],
  )

  const handlePositionChange = useCallback(
    (position: [number, number, number]) => {
      if (!selectedObjectId) return
      updateTransform(selectedObjectId, { position })
    },
    [selectedObjectId, updateTransform],
  )

  const handleRotationChange = useCallback(
    (degRotation: [number, number, number]) => {
      if (!selectedObjectId) return
      const rotation: [number, number, number] = [
        degToRad(degRotation[0]),
        degToRad(degRotation[1]),
        degToRad(degRotation[2]),
      ]
      updateTransform(selectedObjectId, { rotation })
    },
    [selectedObjectId, updateTransform],
  )

  const handleScaleChange = useCallback(
    (scale: [number, number, number]) => {
      if (!selectedObjectId) return
      updateTransform(selectedObjectId, { scale })
    },
    [selectedObjectId, updateTransform],
  )

  const handleReset = useCallback(() => {
    if (!selectedObjectId) return
    resetTransform(selectedObjectId)
  }, [selectedObjectId, resetTransform])

  if (!selectedObject) {
    return (
      <FloatingPanel
        title="Properties"
        open={inspectorOpen}
        onClose={() => setInspectorOpen(false)}
        anchor="top-right"
      >
        <p className="py-2 text-center text-xs text-zinc-400 dark:text-zinc-500">
          Select an object in the scene
        </p>
      </FloatingPanel>
    )
  }

  return (
    <FloatingPanel
      title={selectedObject.name}
      open={inspectorOpen}
      onClose={() => setInspectorOpen(false)}
      anchor="top-right"
    >
      <Vec3Input
        label="Position"
        value={selectedObject.transform.position}
        onChange={handlePositionChange}
      />
      <Vec3Input
        label="Rotation (°)"
        value={displayRotation}
        onChange={handleRotationChange}
        step={1}
      />
      <Vec3Input
        label="Scale"
        value={selectedObject.transform.scale}
        onChange={handleScaleChange}
        step={0.01}
      />
      <button
        onClick={handleReset}
        className="mt-1 w-full rounded-md border border-zinc-200 py-1 text-xs text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-700 dark:border-white/10 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
      >
        Reset Transform
      </button>
    </FloatingPanel>
  )
}
