export interface UploadResponse {
  file: string
  size: number
}

export interface Style {
  id: string
  name: string
  prompt: string
  description?: string
}

export interface StylesResponse {
  styles: Style[]
  count: number
}

export interface StyleTransferRequest {
  image_path: string
  style_name: string
  strength?: number
  guidance_scale?: number
  steps?: number
}

export interface StyleTransferResponse {
  output: string
  processing_time: number
  style_name: string
  original_image: string
}

export interface StatsResponse {
  uploads: {
    files: number
    total_size_mb: number
  }
  outputs: {
    files: number
    total_size_mb: number
  }
}

export interface HealthResponse {
  status: string
  message: string
}
