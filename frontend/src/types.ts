export interface Style {
  id: string;
  name: string;
  prompt: string;
  description: string;
  emoji?: string;
}

export interface StyleTransferRequest {
  image: File;
  style: string;
  strength: number;
  guidance_scale: number;
  steps: number;
}

export interface StyleTransferResponse {
  output: string;
  processing_time: number;
  style_name: string;
  original_image: string;
}

export interface UploadResponse {
  file: string;
  size: number;
}

export interface StylesResponse {
  styles: Style[];
  count: number;
}
