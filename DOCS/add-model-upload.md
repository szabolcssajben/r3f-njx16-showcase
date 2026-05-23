# Model Upload Feature Plan

## Install

- `idb` — lightweight IndexedDB wrapper (~1KB)

## New Files

### `lib/indexedDb.ts` — IndexedDB persistence layer

- DB: `r3f-showcase`, store: `models`
- Methods: `saveModel(id, name, arrayBuffer)`, `loadModel(id) → ArrayBuffer`, `deleteModel(id)`, `listModels()`
- Stores GLB as `ArrayBuffer` with metadata (id, name, dateAdded)

### `hooks/useModelStore.ts` — React state management

- State: `currentModel: { id, name, blobUrl } | null` (single model for now)
- Actions: `upload(file: File)`, `remove()`, `hydrateFromDb()`
- On upload: save to IndexedDB → create `URL.createObjectURL()` → set state
- On mount: hydrate from IndexedDB
- Cleanup: revoke blob URLs on remove/unmount

### `components/modelRenderer.tsx` — Scene model component

- Props: `url: string`
- Uses `useGLTF(url)` to parse the GLB
- Renders the GLTF scene graph
- Wrapped in `<Bounds fit clip observe>` from drei — auto-frames camera when model loads and on viewport resize

### `components/modelUploader.tsx` — Drag & drop + file picker

- Invisible drag overlay covering the canvas area
- Visual feedback: border highlight + "Drop .glb file here" text when dragging
- Accepts `.glb` only
- Exposes a `triggerFilePicker()` ref callback for the header button
- Returns `(file: File) => void` via `onFileSelected` prop

## Modified Files

### `components/canvas3d.tsx` — Add model rendering

- New prop: `modelUrl?: string`
- Conditionally render `<ModelRenderer>` inside the scene when URL exists
- `<Bounds fit clip observe>` wraps the model for auto-framing

### `app/page.tsx` — Wire everything together

- Instantiate `useModelStore` hook
- Pass `onFileSelected` to `<ModelUploader>`
- Header gets an "Upload .glb" button that triggers file picker
- Pass `modelUrl` to `<Canvas3d>`

## Layout Flow

```
┌──────────────────────────┐
│ Header  [Upload .glb]    │  ← button triggers hidden file input
├──────────────────────────┤
│                          │
│  Canvas3d                │  ← drag & drop overlay covers this
│  ├─ Environment (studio) │
│  ├─ Grid                 │
│  ├─ Bounds               │
│  │  └─ ModelRenderer     │  ← only when model loaded
│  └─ OrbitControls        │
│                          │
└──────────────────────────┘
```

## Test Plan

### Test Files

#### `lib/indexedDb.test.ts` — Unit tests for IndexedDB wrapper

- Mock `idb`'s `openDB` to return a fake database object
- Test `saveModel` — calls `db.put` with correct store name, id, name, data, and a dateAdded timestamp
- Test `loadModel` — calls `db.get` and returns the stored model or `undefined`
- Test `deleteModel` — calls `db.delete` with correct store name and id
- Test `listModels` — calls `db.getAll` and returns the array
- Test `getDb` — calls `openDB` with the right DB name, version, and creates the object store on upgrade

#### `hooks/useModelStore.test.ts` — Hook tests using `renderHook`

- Mock `@/lib/indexedDb` module (saveModel, loadModel, deleteModel)
- Mock `URL.createObjectURL` / `URL.revokeObjectURL` (jsdom doesn't implement these)
- Mock `crypto.randomUUID` (jsdom may not have it)
- **Hydration from IndexedDB on mount:**
  - When localStorage has a stored ID → loads model from DB → sets `currentModel` with blob URL → `isLoading` becomes `false`
  - When localStorage is empty → `currentModel` stays `null`, `isLoading` becomes `false`
  - When stored ID doesn't exist in IndexedDB → clears localStorage, `currentModel` stays `null`
  - When loadModel throws → clears localStorage, gracefully handles error
- **`upload`:**
  - Saves file to IndexedDB, creates blob URL, sets currentModel, stores ID in localStorage
  - If a model already exists, revokes old URL and deletes old model from IndexedDB
- **`remove`:**
  - Revokes blob URL, deletes from IndexedDB, clears localStorage, sets `currentModel` to `null`
  - No-op when no model is loaded
- **Cleanup:**
  - On unmount, all tracked blob URLs are revoked

#### `components/modelUploader.test.tsx` — Component tests

- Renders children normally
- Shows "Drop .glb file here" overlay when dragging
- Calls `onFileSelected` when a valid `.glb` file is dropped
- Ignores non-.glb files
- `triggerFilePicker()` opens the hidden file input
- Calls `onFileSelected` when a valid file is selected via input

### What NOT to test

- **`components/modelRenderer.tsx`** — Pure R3F/Three.js rendering; needs WebGL context not available in jsdom
- **`components/canvas3d.tsx`** — Canvas requires WebGL which jsdom doesn't provide

### Approach

- Use `vi.mock()` for module mocking (Vitest built-in)
- Use `vi.fn()` for fake DB methods
- Use `renderHook` from `@testing-library/react` for `useModelStore`
- Use `render` + `fireEvent` / `screen` from `@testing-library/react` for `ModelUploader`
- Mock `URL.createObjectURL` / `revokeObjectURL` globally per-test
- No `fake-indexeddb` needed — mock `idb` entirely
