import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 120000,
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error("API Error:", error.response?.data || error.message);
    return Promise.reject(error);
  }
);

export const checkHealth = async () => {
  const { data } = await api.get("/");
  return data;
};

export const uploadImage = async (file: File): Promise<{ file: string; size: number }> => {
  const formData = new FormData();
  formData.append("file", file);

  const { data } = await api.post("/api/upload", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  return data;
};

export const getStyles = async () => {
  const { data } = await api.get("/api/styles");
  return data;
};

export const applyStyleTransfer = async (payload: {
  image_path: string;
  style_name: string;
  strength?: number;
  guidance_scale?: number;
  steps?: number;
}): Promise<{
  output: string;
  processing_time: number;
  style_name: string;
  original_image: string;
}> => {
  const { data } = await api.post("/api/transfer", payload);
  return data;
};

export const getOutputImageUrl = (filename: string) => {
  return `${API_BASE_URL}/outputs/${filename}`;
};

export const cropImage = async (payload: {
  filename: string;
  x: number;
  y: number;
  width: number;
  height: number;
}): Promise<{
  message: string;
  result_filename: string;
  result_path: string;
  original_filename: string;
  processing_time: number;
}> => {
  const { data } = await api.post("/api/edit/crop", payload);
  return data;
};

export const rotateImage = async (payload: {
  filename: string;
  angle: number;
  direction?: "clockwise" | "counterclockwise";
}): Promise<{
  message: string;
  result_filename: string;
  result_path: string;
  original_filename: string;
  processing_time: number;
}> => {
  const { data } = await api.post("/api/edit/rotate", payload);
  return data;
};

export const flipImage = async (payload: {
  filename: string;
  axis?: "horizontal" | "vertical";
}): Promise<{
  message: string;
  result_filename: string;
  result_path: string;
  original_filename: string;
  processing_time: number;
}> => {
  const { data } = await api.post("/api/edit/flip", payload);
  return data;
};

export const adjustImage = async (payload: {
  filename: string;
  brightness: number;
  contrast: number;
  saturation: number;
}): Promise<{
  message: string;
  result_filename: string;
  result_path: string;
  original_filename: string;
  processing_time: number;
}> => {
  const { data } = await api.post("/api/edit/adjust", payload);
  return data;
};

export const resizeImage = async (payload: {
  filename: string;
  width: number;
  height: number;
  maintain_aspect_ratio: boolean;
}): Promise<{
  message: string;
  result_filename: string;
  result_path: string;
  original_filename: string;
  processing_time: number;
}> => {
  const { data } = await api.post("/api/edit/resize", payload);
  return data;
};

export const scaleImage = async (payload: {
  filename: string;
  scale: number;
}): Promise<{
  message: string;
  result_filename: string;
  result_path: string;
  original_filename: string;
  processing_time: number;
}> => {
  const { data } = await api.post("/api/edit/scale", payload);
  return data;
};

export const sharpenImage = async (payload: {
  filename: string;
  sharpness: number;
}): Promise<{
  message: string;
  result_filename: string;
  result_path: string;
  original_filename: string;
  processing_time: number;
}> => {
  const { data } = await api.post("/api/edit/sharpen", payload);
  return data;
};

export const blurImage = async (payload: {
  filename: string;
  blur_amount: number;
}): Promise<{
  message: string;
  result_filename: string;
  result_path: string;
  original_filename: string;
  processing_time: number;
}> => {
  const { data } = await api.post("/api/edit/blur", payload);
  return data;
};

export const denoiseImage = async (payload: {
  filename: string;
  intensity: number;
}): Promise<{
  message: string;
  result_filename: string;
  result_path: string;
  original_filename: string;
  processing_time: number;
}> => {
  const { data } = await api.post("/api/edit/denoise", payload);
  return data;
};

export const autoEnhanceImage = async (payload: {
  filename: string;
  contrast_boost: boolean;
  color_enhance: boolean;
  sharpness_enhance: boolean;
}): Promise<{
  message: string;
  result_filename: string;
  result_path: string;
  original_filename: string;
  processing_time: number;
}> => {
  const { data } = await api.post("/api/edit/auto-enhance", payload);
  return data;
};

export const applyFilter = async (payload: {
  filename: string;
  filter_type: string;
  intensity: number;
}): Promise<{
  message: string;
  result_filename: string;
  result_path: string;
  original_filename: string;
  processing_time: number;
}> => {
  const { data } = await api.post("/api/edit/filter", payload);
  return data;
};

export const getEditedImageUrl = (filename: string) => {
  return `${API_BASE_URL}/api/edit/${filename}`;
};

export const getStats = async () => {
  const { data } = await api.get("/stats");
  return data;
};

export const batchUploadImages = async (
  files: File[]
): Promise<{
  success: boolean;
  message: string;
  uploaded_files: string[];
  total_count: number;
}> => {
  const formData = new FormData();
  files.forEach((file) => {
    formData.append("files", file);
  });

  const { data } = await api.post("/api/batch/upload", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  return data;
};

export const batchStyleTransfer = async (payload: {
  image_ids: string[];
  style_id: string;
  strength?: number;
  guidance_scale?: number;
  steps?: number;
}): Promise<{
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
}> => {
  const { data } = await api.post("/api/batch/transfer", payload);
  return data;
};

export const batchEditImages = async (payload: {
  image_ids: string[];
  operation: string;
  params: Record<string, unknown>;
}): Promise<{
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
}> => {
  const { data } = await api.post("/api/batch/edit", payload);
  return data;
};

export const batchDownload = async (payload: { file_paths: string[] }): Promise<Blob> => {
  const { data } = await api.post("/api/batch/download", payload, {
    responseType: "blob",
  });
  return data;
};

export const getPresets = async (params?: {
  is_public?: boolean;
  style_id?: string;
  search?: string;
  page?: number;
  page_size?: number;
}): Promise<{
  presets: Array<{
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
  }>;
  total: number;
  page: number;
  page_size: number;
}> => {
  const { data } = await api.get("/api/presets", { params });
  return data;
};

export const createPreset = async (payload: {
  name: string;
  description?: string;
  style_id: string;
  style_name: string;
  parameters?: Record<string, unknown>;
  is_public?: boolean;
}): Promise<{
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
}> => {
  const { data } = await api.post("/api/presets", payload);
  return data;
};

export const getPreset = async (
  id: string
): Promise<{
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
}> => {
  const { data } = await api.get(`/api/presets/${id}`);
  return data;
};

export const updatePreset = async (
  id: string,
  payload: {
    name?: string;
    description?: string;
    parameters?: Record<string, unknown>;
    is_public?: boolean;
  }
): Promise<{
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
}> => {
  const { data } = await api.put(`/api/presets/${id}`, payload);
  return data;
};

export const deletePreset = async (id: string): Promise<{ message: string }> => {
  const { data } = await api.delete(`/api/presets/${id}`);
  return data;
};

export const getPresetStats = async (): Promise<{
  total: number;
  public: number;
  private: number;
  by_style: Record<string, number>;
}> => {
  const { data } = await api.get("/api/presets/stats");
  return data;
};
