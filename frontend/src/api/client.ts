import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 120000, // 2 minutes for large image processing
})

// Add a response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
)

// Health check
export const checkHealth = async () => {
  const { data } = await api.get('/')
  return data
}

// Upload image
export const uploadImage = async (file: File): Promise<{ file: string; size: number }> => {
  const formData = new FormData()
  formData.append('file', file)

  const { data } = await api.post('/api/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  })
  return data
}

// Get available styles
export const getStyles = async () => {
  const { data } = await api.get('/api/styles')
  return data
}

// Apply style transfer
export const applyStyleTransfer = async (payload: {
  image_path: string
  style_name: string
  strength?: number
  guidance_scale?: number
  steps?: number
}): Promise<{ output: string; processing_time: number; style_name: string; original_image: string }> => {
  const { data } = await api.post('/api/transfer', payload)
  return data
}

// Get output image URL
export const getOutputImageUrl = (filename: string) => {
  return `${API_BASE_URL}/outputs/${filename}`
}

// Get stats
export const getStats = async () => {
  const { data } = await api.get('/stats')
  return data
}
