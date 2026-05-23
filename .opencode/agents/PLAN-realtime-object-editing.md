# Plan: Real-time Object Editing (Core Editing Scope)

## Overview

Implement real-time object editing for the R3F Showcase, covering **object selection (per-mesh), transform gizmos (translate/rotate/scale), and a property inspector panel** displayed as a floating panel.

**Scope decision**: Core editing only — no material editor, no primitive spawning, no scene hierarchy in this phase.

---

## Current State

- Basic GLB upload + IndexedDB persistence ✅
- Single-model viewer with orbit controls ✅
- No object selection, no gizmos, no property panel ❌
- State management is a single local hook (`useModelStore`) — no global store ❌
- No shared types directory ❌

---

## Architecture Decisions

| Decision           | Choice                                                        |
| ------------------ | ------------------------------------------------------------- |
| State management   | **Zustand** — lightweight, works great with R3F, simple API   |
| UI layout          | **Floating panel** — draggable overlay on the canvas          |
| Selection model    | **Per-mesh** — click individual meshes within a GLB           |
| Transform controls | drei `<TransformControls>` — translate / rotate / scale modes |

---

## File Structure (New & Modified)

```
types/
  scene.ts                        # Shared type definitions

store/
  useSceneStore.ts                # Zustand store (scene objects, selection, transform mode)
  useSceneStore.test.ts           # Store tests

components/
  canvas3d.tsx                    # MODIFY: integrate selection + gizmos
  modelRenderer.tsx               # MODIFY: per-mesh click handling, highlight selected
  floatingPanel.tsx               # NEW: draggable floating panel wrapper
  propertyInspector.tsx           # NEW: displays position/rotation/scale of selected mesh
  transformToolbar.tsx            # NEW: toolbar to switch translate/rotate/scale modes
  selectionHighlight.tsx          # NEW: visual outline/highlight on selected mesh

app/
  page.tsx                        # MODIFY: compose new components

hooks/
  useModelStore.ts                # KEEP (unchanged — still manages upload lifecycle)
```

---

## Phase Breakdown

### Phase 1: Foundation — Types & Store

**Goal**: Establish the data layer that all editing features depend on.

#### 1.1 Create `types/scene.ts`

```typescript
export type TransformMode = 'translate' | 'rotate' | 'scale'

export interface Transform3d {
  position: [number, number, number]
  rotation: [number, number, number]
  scale: [number, number, number]
}

export interface SceneObject {
  id: string
  name: string
  meshPath: string // Object3D path within the GLB scene graph
  transform: Transform3d
  originalTransform: Transform3d // for reset
}
```

#### 1.2 Install Zustand

```bash
npm install zustand
```

#### 1.3 Create `store/useSceneStore.ts`

Zustand store managing:

- `sceneObjects: SceneObject[]` — all discovered meshes from the loaded GLB
- `selectedObjectId: string | null` — currently selected mesh
- `transformMode: TransformMode` — current gizmo mode
- `panelOpen: boolean` — floating panel visibility
- Actions:
  - `setSceneObjects(objects)` — populate after model loads
  - `selectObject(id)` / `deselectObject()`
  - `updateTransform(id, transform)` — update position/rotation/scale
  - `setTransformMode(mode)`
  - `togglePanel()`
  - `resetTransform(id)` — revert to originalTransform
  - `clearScene()` — reset all on model remove

---

### Phase 2: Object Selection

**Goal**: Click on any mesh within a GLB to select it. Visual highlight on selection.

#### 2.1 Create `components/selectionHighlight.tsx`

- Renders a visible outline/wireframe overlay on the selected mesh.
- Approach: Use drei's `<Outlines>` component (built into `@react-three/drei`) on the selected mesh, or a custom wireframe overlay.
- Must update reactively when `selectedObjectId` changes.

#### 2.2 Modify `components/modelRenderer.tsx`

- After loading GLB via `useGLTF`, traverse the scene graph and register all `Mesh` objects.
- Call `setSceneObjects()` with discovered meshes on first load.
- Wrap each mesh with click handling (`onClick` → `selectObject(meshId)`).
- Use `React.cloneElement` or direct Three.js traversal to inject click handlers and highlight state.
- Each mesh gets a unique ID based on its `Object3D.path` (e.g., `"root/Armature/Body"`).

#### 2.3 Selection behavior

- Click a mesh → selects it, shows highlight, opens property panel.
- Click empty space (canvas background) → deselects.
- Only one object selected at a time.

---

### Phase 3: Transform Gizmos

**Goal**: Show a transform gizmo on the selected object. Allow switching between translate/rotate/scale.

#### 3.1 Create `components/transformToolbar.tsx`

- Small floating toolbar (bottom-center or top-center of canvas).
- Three icon buttons: Move, Rotate, Scale.
- Active state indication.
- Reads/writes `transformMode` from Zustand store.
- Uses Tailwind for styling, icons from simple SVG or Unicode characters.

#### 3.2 Modify `components/canvas3d.tsx`

- When an object is selected, render drei's `<TransformControls>` attached to the selected mesh's Three.js object ref.
- Bind to `transformMode` from store.
- Listen to `onChange` events from `<TransformControls>` to update the store's `Transform3d` in real-time.
- Handle `mouseDown`/`mouseUp` on the gizmo to disable orbit controls during dragging (prevent camera movement while transforming).

#### 3.3 Transform sync

- `TransformControls.onChange` → read object's new `position`, `rotation`, `scale` → `updateTransform(id, ...)`
- This ensures the floating panel always reflects the live gizmo state.

---

### Phase 4: Property Inspector (Floating Panel)

**Goal**: Draggable floating panel showing the selected object's name and transform values.

#### 4.1 Create `components/floatingPanel.tsx`

- Draggable container component (pointer events for drag).
- Props: title, children, default position, onClose.
- Closes with an X button.
- Styled with Tailwind (dark theme, glass/translucent background).
- Position persists during session (in local state, not persisted to DB).

#### 4.2 Create `components/propertyInspector.tsx`

- Rendered inside `FloatingPanel`.
- Shows:
  - **Object name** (mesh path, truncated)
  - **Position**: X, Y, Z number inputs
  - **Rotation**: X, Y, Z number inputs (in degrees, converted to/from radians)
  - **Scale**: X, Y, Z number inputs
  - **Reset button** — reverts to original transform
- Inputs are bidirectional:
  - Gizmo drag → updates input values (via Zustand store subscription)
  - Input change → updates store → updates gizmo position
- Use `<input type="number" step="0.1">` for precision.
- Group position/rotation/scale with labels.

---

### Phase 5: Integration & Polish

**Goal**: Wire everything together in the main page.

#### 5.1 Modify `app/page.tsx`

- Add `<TransformToolbar>` overlaid on the canvas area.
- Add `<PropertyInspector>` (inside `<FloatingPanel>`) overlaid on the canvas area.
- Ensure the floating panel renders above the canvas (z-index).

#### 5.2 Modify `components/canvas3d.tsx`

- Accept `onCanvasClick` callback for deselection (click on empty space).
- Render `<SelectionHighlight>` for the selected mesh.
- Render `<TransformControls>` attached to selected mesh.

#### 5.3 Edge cases to handle

- **Model removal**: Clear all scene objects, selection, and transforms from Zustand store.
- **Model upload**: Reset store, then re-populate with new model's meshes.
- **No selection**: Transform toolbar visible but inactive. Property panel hidden or showing "Select an object".
- **Mobile**: Ensure floating panel is usable on small screens (constrained to viewport, collapsible).

#### 5.4 Performance considerations

- Zustand's selector-based subscriptions prevent unnecessary re-renders.
- Only the selected mesh gets highlight/gizmo rendering.
- Transform updates use `requestAnimationFrame`-friendly batching.

---

## Implementation Order

```
Phase 1 (Types + Store)
  ├─ 1.1 types/scene.ts
  ├─ 1.2 npm install zustand
  └─ 1.3 store/useSceneStore.ts + tests

Phase 2 (Selection)
  ├─ 2.1 components/selectionHighlight.tsx
  ├─ 2.2 Modify components/modelRenderer.tsx
  └─ 2.3 Selection behavior in canvas3d.tsx

Phase 3 (Gizmos)
  ├─ 3.1 components/transformToolbar.tsx
  └─ 3.2 Modify components/canvas3d.tsx (TransformControls)

Phase 4 (Panel)
  ├─ 4.1 components/floatingPanel.tsx
  └─ 4.2 components/propertyInspector.tsx

Phase 5 (Integration)
  ├─ 5.1 Modify app/page.tsx
  ├─ 5.2 Wire up model lifecycle (upload/remove clears store)
  ├─ 5.3 Tests for new components
  └─ 5.4 Run verification (format → lint → build → test)
```

---

## Dependencies to Install

| Package   | Version | Purpose                 |
| --------- | ------- | ----------------------- |
| `zustand` | latest  | Global state management |

No other new dependencies needed — `@react-three/drei` already includes `TransformControls`, `Outlines`, etc.

---

## Testing Strategy

| What                | How                                                                        |
| ------------------- | -------------------------------------------------------------------------- |
| `useSceneStore`     | Unit tests — actions, state transitions                                    |
| `floatingPanel`     | Render test — drag behavior, close                                         |
| `propertyInspector` | Render test — input changes fire store actions                             |
| `transformToolbar`  | Render test — mode switching                                               |
| Integration         | Manual testing — upload GLB, select mesh, drag gizmo, verify panel updates |

---

## Out of Scope (Future Phases)

These are intentionally deferred:

- Material editor (color picker, metalness, roughness)
- Primitive shape spawning (cube, sphere, etc.)
- Scene hierarchy tree view
- Undo/redo history
- Environment/lighting controls
- Scene export (GLB export)
- Multi-select
