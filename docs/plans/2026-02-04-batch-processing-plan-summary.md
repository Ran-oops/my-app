# Batch Processing Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Implement batch functionality for uploading multiple images, applying style transfer or edits in batch, and downloading results as ZIP.

**Architecture:** 
- Backend: Add batch endpoints, use `asyncio.gather()` for concurrent operations, `zipfile` generation
- Frontend: Multi-file component with progress tracking, batch queue, ZIP download
- Pattern: Extend existing single-file patterns with batch state and progress

**Tech Stack:** 
- Backend: FastAPI, Python 3.11, Pillow, asyncio, zipfile
- Frontend: React 19, TypeScript, MUI 7, react-dropzone, JSZip

---

## Task 1: Multi-File Upload Component

**Files:**
- Create: `frontend/src/components/BatchImageUpload.tsx`
- Modify: `frontend/src/types/index.ts` - Add batch upload types

**Implementation:**
1. Create BatchImageUpload component extending ImageUpload pattern
2. Use react-dropzone with `multiple: true` and `maxFiles` prop
3. Track selected files list with useState<File[]>
4. Add LinearProgress for upload progress
5. Show file count and individual file names
6. Add "Clear All" button to reset state

**Integration:** Update ImageUpload to use BatchImageUpload when in batch mode

---

## Task 2: Batch Upload API Endpoint

**Files:**
- Create: `backend/app/api/routes/batch_upload.py`
- Modify: `backend/app/main.py` - Register router

**Implementation:**
1. Create `/api/batch/upload` POST endpoint accepting `List[UploadFile]`
2. Validate max 10 files, each with existing format/size checks
3. Use `ImageProcessor.save_uploaded_image` for each file
4. Return `BatchUploadResponse` with uploaded file paths list
5. Handle errors per-file or fail-fast on first error

**Response Model:**
```python
class BatchUploadResponse(BaseModel):
    success: bool
    message: str
    uploaded_files: List[str]
    total_count: int
```

---

## Task 3: Batch Style Transfer Endpoint

**Files:**
- Create: `backend/app/api/routes/batch_transfer.py`
- Modify: `backend/app/main.py` - Register router

**Implementation:**
1. Create `/api/batch/transfer` POST endpoint
2. Accept `image_ids: List[str]`, `style_id`, and style parameters
3. Use `asyncio.gather()` to process images concurrently
4. Reuse `NIMStyleTransferEngine.apply_style` per image
5. Return results list with per-image success/error status

**Key Pattern:**
```python
async def process_single_image(image_path): ...
tasks = [process_single_image(img) for img in image_ids]
results = await asyncio.gather(*tasks)
```

---

## Task 4: Batch Edit Operations Endpoint

**Files:**
- Create: `backend/app/api/routes/batch_edit.py`
- Modify: `backend/app/main.py` - Register router

**Implementation:**
1. Create `/api/batch/edit` POST endpoint
2. Accept `image_ids: List[str]`, `operation: str`, `params: dict`
3. Support operations: crop, rotate, flip, adjust, resize, sharpen, blur, denoise
4. Export internal edit functions from image_edit.py
5. Process concurrently with asyncio.gather

**Internal Function Pattern:**
```python
# from image_edit.py, export internal processing functions
async def crop_image_internal(...) -> str: ...
async def rotate_image_internal(...) -> str: ...
```

---

## Task 5: Batch Operations Hook

**Files:**
- Create: `frontend/src/hooks/useBatchOperations.ts`
- Modify: `frontend/src/api/client.ts` - Add batch API functions

**Implementation:**
1. Create useBatchOperations hook with state for operations list
2. Track current batch operation with progress
3. Implement uploadFiles, applyStyleTransfer, applyBatchEdit functions
4. Add API client functions: batchUploadImages, batchStyleTransfer, batchEditImages
5. Track operation history with BatchOperation[] state

**State Schema:**
```typescript
interface BatchOperation {
  id: string;
  type: 'style_transfer' | 'edit';
  imageIds: string[];
  params: Record<string, unknown>;
  status: 'completed' | 'failed';
  results: Array<{ imageId: string; result?: string; error?: string }>;
}
```

---

## Task 6: Batch Operations UI Panel

**Files:**
- Create: `frontend/src/components/BatchOperationsPanel.tsx`

**Implementation:**
1. Create accordion-style panel showing operation history
2. Display operation type, image count, and status
3. Expand panel to show per-image results
4. Add download button for completed batches
5. Show success/failure status for each image
6. Add clear history button

**Design:** Follow existing MUI accordion pattern from AdjustmentsPanel/ResizePanel

---

## Task 7: ZIP Download Backend Endpoint

**Files:**
- Create: `backend/app/api/routes/batch_download.py`
- Modify: `backend/app/main.py` - Register router

**Implementation:**
1. Create `/api/batch/download` POST endpoint
2. Accept `file_paths: List[str]` in request body
3. Validate all files exist
4. Use Python `zipfile` module to create in-memory ZIP
5. Return FileResponse with correct MIME type and filename
6. Limit to 50 max files

**Implementation:**
```python
from zipfile import ZipFile
import io

zip_buffer = io.BytesIO()
with ZipFile(zip_buffer, 'w', zipfile.ZIP_DEFLATED) as zip_file:
    for file_path in file_paths:
        zip_file.write(file_path, Path(file_path).name)
```

---

## Task 8: Frontend Batch Processing Main UI

**Files:**
- Create: `frontend/src/components/BatchProcessor.tsx`
- Modify: `frontend/src/App.tsx` - Add batch processing entry point

**Implementation:**
1. Create BatchProcessor component with Tabs for style/edit modes
2. Integrate BatchImageUpload for file selection
3. For style mode: Integrate StyleSelector for batch style transfer
4. For edit mode: Add edit parameter controls (similar to panels)
5. Display current batch status and progress
6. Add BatchOperationsPanel for history
7. Add download results functionality (use JSZip or native download)

**Layout:** Paper container with header, tabs, content area, and history panel

---

## Tests Required

For each task, write corresponding tests:
- Task 1: Frontend component test
- Task 2,3,4,7: Backend pytest tests
- Task 5: React hook test
- Task 6,8: Frontend component tests

---

## Final Verification

```bash
cd backend && uv run pytest -v
cd frontend && pnpm test && pnpm run build
git add . && git commit -m "feat: complete batch processing feature"
```

---

## Execution Handoff

**Plan complete and saved to `docs/plans/2026-02-04-batch-processing-plan-summary.md`. Two execution options:**

**1. Subagent-Driven (this session)** - I dispatch fresh subagent per task, review between tasks, fast iteration

**2. Parallel Session (separate)** - Open new session with executing-plans, batch execution with checkpoints

**Which approach?**
