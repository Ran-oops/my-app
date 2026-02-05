# Category C: Style Presets Management Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Implement a comprehensive style preset system allowing users to save, manage, and share style transfer configurations.

**Architecture:**
- Backend: Style preset CRUD API, preset storage (filesystem/database), preset sharing/export
- Frontend: Preset manager UI, preset library, apply presets to images, preset import/export
- Pattern: Extend existing edit preset pattern to style transfer presets

**Tech Stack:**
- Backend: FastAPI, JSON/YAML storage, pydantic models
- Frontend: React 19, TypeScript, MUI 7, localStorage

---

## Task 9: Style Preset Data Models

**Files:**
- Create: `backend/app/models/style_preset.py`
- Modify: `backend/app/models/__init__.py` - Export StylePreset

**Implementation:**
1. Create `StylePreset` dataclass/pydantic model with:
   - id: str (unique identifier)
   - name: str
   - description: str
   - style_id: str (style library reference)
   - parameters: dict (strength, guidance_scale, steps)
   - created_at: datetime
   - updated_at: datetime
   - is_public: bool (for sharing)
2. Create `PresetCreateRequest` model
3. Create `PresetUpdateRequest` model
4. Add validation for parameter ranges

---

## Task 10: Style Preset Storage Service

**Files:**
- Create: `backend/app/models/style_preset_manager.py`
- Modify: `backend/app/models/__init__.py` - Export StylePresetManager

**Implementation:**
1. Create `StylePresetManager` class with CRUD operations:
   - `create_preset()` - Create new preset
   - `get_preset(id)` - Get preset by ID
   - `list_presets(is_public?)` - List all presets
   - `update_preset(id, updates)` - Update preset
   - `delete_preset(id)` - Delete preset
   - `apply_preset(preset, image)` - Apply preset to image
2. Use JSON file storage in `backend/data/presets/`
3. Implement automatic ID generation
4. Add timestamp management
5. Handle duplicates (name conflict)

---

## Task 11: Style Preset API Routes

**Files:**
- Create: `backend/app/api/routes/style_presets.py`
- Modify: `backend/app/main.py` - Register router

**Implementation:**
1. Create `/api/presets` endpoints:
   - `GET /api/presets` - List all presets (with optional `public` filter)
   - `POST /api/presets` - Create new preset
   - `GET /api/presets/{id}` - Get preset details
   - `PUT /api/presets/{id}` - Update preset
   - `DELETE /api/presets/{id}` - Delete preset
2. Create `/api/presets/{id}/apply` endpoint:
   - Accept `image_path` in request body
   - Apply preset parameters to style transfer
   - Return styled image
3. Add error handling for non-existent presets
4. Add user/session tracking (basic, no auth yet)

---

## Task 12: Frontend Style Preset Types

**Files:**
- Modify: `frontend/src/types/index.ts` - Add preset types

**Implementation:**
1. Add `StylePreset` interface:
   ```typescript
   interface StylePreset {
     id: string;
     name: string;
     description?: string;
     style_id: string;
     style_name: string;
     parameters: {
       strength: number;
       guidance_scale: number;
       steps: number;
     };
     created_at: number;
     updated_at: number;
     is_public: boolean;
   }
   ```

2. Add `PresetCreateRequest` interface
3. Add `PresetUpdateRequest` interface
4. Add `PresetListResponse` interface

---

## Task 13: Style Preset API Client

**Files:**
- Modify: `frontend/src/api/client.ts` - Add preset API functions

**Implementation:**
1. Add `getPresets()` - Fetch all presets
2. Add `createPreset()` - Create new preset
3. Add `getPreset(id)` - Fetch single preset
4. Add `updatePreset(id)` - Update preset
5. Add `deletePreset(id)` - Delete preset
6. Add `applyPreset(id, image_path)` - Apply preset to image

---

## Task 14: Style Preset Hook

**Files:**
- Create: `frontend/src/hooks/useStylePresets.ts`

**Implementation:**
1. Create `useStylePresets` hook with:
   - Query for fetching presets list
   - Mutation for creating presets
   - Mutation for updating presets
   - Mutation for deleting presets
   - Local cache management
2. Use React Query for data fetching
3. Implement optimistic updates for create/delete
4. Add loading and error states

---

## Task 15: Preset Manager Component

**Files:**
- Create: `frontend/src/components/StylePresetManager.tsx`

**Implementation:**
1. Create preset manager UI component:
   - List all presets in grid/card layout
   - Show preset name, description, style, parameters
   - Add "Save as Preset" button from current style selection
   - Edit/Delete buttons for each preset
   - Search/Filter presets
2. Integrate with `useStylePresets` hook
3. Add confirmation dialogs for delete
4. Use MUI Card component for preset cards
5. Add loading skeleton while fetching

---

## Task 16: Apply Preset Integration

**Files:**
- Modify: `frontend/src/components/ImageStyleTransfer.tsx` - Add preset apply button
- Modify: `frontend/src/components/BatchProcessor.tsx` - Add preset apply for batch

**Implementation:**
1. In `ImageStyleTransfer`:
   - Add preset selector dropdown/button
   - When preset selected, fill style and parameters
   - Add "Apply Preset to Image" action button
   - Show preview of preset configuration

2. In `BatchProcessor`:
   - Add preset selector for batch style transfer
   - Allow selecting preset instead of manual style selection
   - Show preset preview in the UI

---

## Task 17: Preset Import/Export

**Files:**
- Create: `backend/app/api/routes/preset_export.py`
- Modify: `frontend/src/components/StylePresetManager.tsx` - Add import/export UI

**Implementation:**
1. Backend: Export `/api/presets/export/{id}` endpoint
   - Return preset as JSON file download
2. Backend: Import `/api/presets/import` endpoint
   - Accept JSON file upload
   - Validate preset structure
   - Create new preset with generated ID
3. Frontend: Add "Export Preset" button for each preset
4. Frontend: Add "Import Preset" button with file picker
5. Handle import errors gracefully

---

## Task 18: Public Preset Library

**Files:**
- Modify: `backend/app/models/style_preset_manager.py` - Add public preset filtering
- Modify: `frontend/src/components/StylePresetManager.tsx` - Show public presets

**Implementation:**
1. Add `is_public` toggle in preset creation
2. Show public presets from "Community" or "Built-in" tab
3. Add "Mark as Public" switch for user presets
4. Pre-populate with 5-10 built-in presets
   - "Vivid Art" (high strength)
   - "Subtle Enhancement" (low strength)
   - "Painterly Style" (medium steps, high guidance)
   - "Quick Transform" (low steps)
   - "Detail Preserved" (high guidance_scale)

---

## Task 19: Preset Preview Thumbnail

**Files:**
- Create: `backend/app/api/routes/preset_preview.py`
- Modify: `frontend/src/components/StylePresetManager.tsx` - Show preset previews

**Implementation:**
1. Backend: Add `/api/presets/{id}/preview` endpoint
   - Generate sample image with preset applied
   - Cache generated previews
   - Return image URL
2. Frontend: Display preview thumbnail in preset card
3. Use lazy loading for previews
4. Show placeholder while preview generating

---

## Task 20: Preset Statistics & Management

**Files:**
- Create: `frontend/src/components/PresetStats.tsx`
- Modify: `backend/app/api/routes/style_presets.py` - Add stats endpoint

**Implementation:**
1. Backend: Add `/api/presets/stats` endpoint
   - Return preset count,最受欢迎 presets, usage stats
2. Frontend: Create PresetStats component:
   - Show total presets count
   - Show presets by style type distribution
   - Show most used presets
   - Show storage usage
3. Add preset cleanup (delete old unused)
4. Add preset search/filters (by style, date, name)

---

## Tests Required

For each task, write corresponding tests:
- Task 9, 10: Backend model tests
- Task 11: Backend API route tests
- Task 14: Frontend hook tests
- Task 15, 16: Frontend component tests
- Task 17: Import/export tests
- Task 18: Public preset tests
- Task 19: Preview generation tests
- Task 20: Stats calculation tests

---

## Final Verification

```bash
cd backend && uv run pytest -v
cd frontend && pnpm test && pnpm run build
git add . && git commit -m "feat: complete style presets management feature (Category C)"
```

---

## Execution Handoff

**Plan complete. Execute tasks 9-20 sequentially.**

Each task should:
1. Implement the feature as specified
2. Write tests (backend: pytest, frontend: component tests)
3. Verify build passes
4. Commit after each task or group of related tasks
