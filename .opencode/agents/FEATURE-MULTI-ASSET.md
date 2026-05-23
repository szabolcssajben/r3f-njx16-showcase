# Feature: Multiple Editable Assets

Support spawning basic primitives (Box, Sphere, Cylinder, Cone, Torus) alongside a loaded GLB model, with a floating asset panel for adding objects.

## Status: In Progress

## Design Decisions

| Decision             | Choice                                                |
| -------------------- | ----------------------------------------------------- |
| Primitives           | Box, Sphere, Cylinder, Cone, Torus,                   |
| Default color        | Random pastel color per spawn                         |
| Deletion             | Any object (primitive or GLB mesh) can be deleted     |
| Asset panel position | Bottom-left corner (draggable FloatingPanel)          |
| Primitive transforms | Declarative React props (no useFrame)                 |
| GLB mesh deletion    | Removed from store, mesh hidden via `visible = false` |
| Bounds behavior      | Wraps GLB model only; primitives are independent      |

## Implementation Steps

### Step 1 — Extend types (`types/scene.ts`)

- Add `PrimitiveType = 'box' | 'sphere' | 'cylinder' | 'cone' | 'torus'`
- Add fields to `SceneObject`: `source: 'glb' | 'primitive'`, optional `primitiveType?: PrimitiveType`, optional `color?: string`
- All existing GLB-discovered objects get `source: 'glb'`

### Step 2 — Utility: random pastel colors (`lib/colors.ts`)

- New `randomPastelColor(): string` function returning a random pastel hex color

### Step 3 — Store updates (`store/useSceneStore.ts`)

- **`addSceneObject(obj): string`** — generates unique ID (`primitive-${type}-${counter}`), appends to array, returns ID
- **`removeSceneObject(id): void`** — removes from array (works for both primitives and GLB meshes)
- Module-level incrementing counter for primitive IDs

### Step 4 — Primitive object registry (`components/primitiveObjectRegistry.ts`)

- Module-level `Map<string, Object3D>` so the gizmo can find primitive Three.js objects by store ID
- Exports: `registerPrimitive(id, obj)`, `unregisterPrimitive(id)`, `getPrimitiveObject(id)`

### Step 5 — Primitive renderer (`components/primitiveRenderer.tsx`)

- Reads primitive objects from store (`source === 'primitive'`)
- Renders each as a declarative `<mesh>` with the appropriate geometry and `<meshStandardMaterial color={obj.color} />`
- Registers/unregisters with the primitive object registry
- Handles click selection (same pattern as `ModelRenderer`)
- Declarative transforms — position/rotation/scale set via React props from store

### Step 6 — Update model renderer (`components/modelRenderer.tsx`)

- Track all initially discovered mesh IDs in a `Set<string>`
- In `useFrame`: for every discovered mesh, check if its ID still exists in `sceneObjects` — if missing, set `visible = false`; if present, sync transform and set `visible = true`

### Step 7 — Update scene gizmo (`components/sceneGizmo.tsx`)

- Look up the selected `SceneObject` from the store to determine `source`
- If `source === 'glb'`: use existing `findObjectByPath(rootObject, meshPath)`
- If `source === 'primitive'`: use `getPrimitiveObject(id)` from the registry

### Step 8 — Update canvas (`components/canvas3d.tsx`)

- Add `<PrimitiveRenderer />` inside `<Canvas>` (alongside existing content)
- Keep `<Bounds>` wrapping only the GLB model

### Step 9 — Asset panel (`components/assetPanel.tsx`)

- New component using `FloatingPanel` with `defaultPosition` at bottom-left
- Grid of 6 clickable buttons: Box, Sphere, Cylinder, Cone, Torus
- Each button shows a small inline SVG icon + label
- Clicking calls `addSceneObject` with the primitive type, transform at `(0,0,0)`, scale `(1,1,1)`, and a random pastel color

### Step 10 — Update page (`app/page.tsx`)

- Show `AssetPanel` always (even without a loaded GLB model)
- Show `TransformToolbar` + `PropertyInspector` when `sceneObjects.length > 0`
- Keep "Upload .glb" button in header, "Remove" button for GLB model

### Step 11 — Testing

- Update `store/useSceneStore.test.ts` — test `addSceneObject`, `removeSceneObject`
- Add `assetPanel.test.tsx`

### Step 12 — Verify

- `npm run format:check` → `npm run lint` → `npm run build` → `npm run test`

### Step 13 — Fix infinite re-render bugs

Two runtime issues discovered after initial implementation:

1. **"The result of getSnapshot should be cached"** — `primitiveRenderer.tsx` used `.filter()` in a Zustand selector, creating a new array reference every call. Wrapped with `useShallow` from `zustand/react/shallow` for shallow array comparison.
2. **"Maximum update depth exceeded"** — cascading from issue 1. Also fixed defensively in `propertyInspector.tsx` by memoizing `displayRotation` tuple, and in `page.tsx` by using a boolean selector (`s.sceneObjects.length > 0`) instead of subscribing to the full array.
