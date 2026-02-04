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
