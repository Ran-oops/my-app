export interface UploadResponse {
  file: string;
  size: number;
}

export interface Style {
  id: string;
  name: string;
  prompt: string;
  description?: string;
}

export interface StylesResponse {
  styles: Style[];
  count: number;
}

export interface StyleTransferRequest {
  image_path: string;
  style_name: string;
  strength?: number;
  guidance_scale?: number;
  steps?: number;
}

export interface StyleTransferResponse {
  output: string;
  processing_time: number;
  style_name: string;
  original_image: string;
}

export interface StatsResponse {
  uploads: {
    files: number;
    total_size_mb: number;
  };
  outputs: {
    files: number;
    total_size_mb: number;
  };
}

export interface HealthResponse {
  status: string;
  message: string;
}

export interface ImageEditResponse {
  message: string;
  result_filename: string;
  result_path: string;
  original_filename: string;
  processing_time: number;
}

export interface AdjustRequest {
  filename: string;
  brightness: number;
  contrast: number;
  saturation: number;
}

export interface CropRequest {
  filename: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface RotateRequest {
  filename: string;
  angle: number;
  direction: "clockwise" | "counterclockwise";
}

export interface FlipRequest {
  filename: string;
  axis: "horizontal" | "vertical";
}

export interface ResizeRequest {
  filename: string;
  width: number;
  height: number;
  maintain_aspect_ratio: boolean;
}

export interface ScaleRequest {
  filename: string;
  scale: number;
}

export interface SharpenRequest {
  filename: string;
  sharpness: number;
}

export interface BlurRequest {
  filename: string;
  blur_amount: number;
}

export interface DenoiseRequest {
  filename: string;
  intensity: number;
}

export interface AutoEnhanceRequest {
  filename: string;
  contrast_boost: boolean;
  color_enhance: boolean;
  sharpness_enhance: boolean;
}

export type FilterType =
  | "grayscale"
  | "sepia"
  | "vintage"
  | "polaroid"
  | "warm"
  | "cool"
  | "dramatic"
  | "bw_film"
  | "kodachrome";

export interface FilterRequest {
  filename: string;
  filter_type: FilterType;
  intensity: number;
}

export interface BatchUploadResponse {
  success: boolean;
  message: string;
  uploaded_files: string[];
  total_count: number;
}

export interface BatchTransferRequest {
  image_ids: string[];
  style_id: string;
  strength?: number;
  guidance_scale?: number;
  steps?: number;
}

export interface BatchTransferResponse {
  success: boolean;
  message: string;
  results: Array<{
    success: boolean;
    file: string;
    output?: string;
    error?: string;
    processing_time?: number;
  }>;
  total: number;
  count: number;
  processing_time: number;
}

export interface BatchEditRequest {
  image_ids: string[];
  operation: string;
  params: Record<string, unknown>;
}

export interface BatchEditResponse {
  success: boolean;
  message: string;
  results: Array<{
    success: boolean;
    file: string;
    output?: string;
    error?: string;
    processing_time?: number;
  }>;
  total: number;
  count: number;
  processing_time: number;
}

export interface BatchDownloadRequest {
  file_paths: string[];
}

export type BatchOperationType = "upload" | "style_transfer" | "edit";

export interface BatchOperation {
  id: string;
  type: BatchOperationType;
  timestamp: number;
  status: "pending" | "processing" | "completed" | "failed";
  total: number;
  count: number;
  results?: Array<{
    success: boolean;
    file: string;
    output?: string;
    error?: string;
    processing_time?: number;
  }>;
  error?: string;
  processing_time?: number;
  downloadable?: boolean;
}

export interface BatchOperationResult {
  success: boolean;
  file: string;
  output?: string;
  error?: string;
  processing_time?: number;
}

export interface StylePreset {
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
  created_at: string;
  updated_at: string;
  is_public: boolean;
}

export interface PresetCreateRequest {
  name: string;
  description?: string;
  style_id: string;
  style_name: string;
  parameters?: {
    strength?: number;
    guidance_scale?: number;
    steps?: number;
  };
  is_public?: boolean;
}

export interface PresetUpdateRequest {
  name?: string;
  description?: string;
  parameters?: {
    strength?: number;
    guidance_scale?: number;
    steps?: number;
  };
  is_public?: boolean;
}

export interface PresetListResponse {
  presets: StylePreset[];
  total: number;
  page: number;
  page_size: number;
}

export interface PresetStats {
  total: number;
  public: number;
  private: number;
  by_style: Record<string, number>;
}
